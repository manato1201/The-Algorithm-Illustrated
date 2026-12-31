---
name: ガイド付きのふるい
category: コンピュータビジョン
subcategory: 画像変換
complexity: O(画素数)
summary: 小さな窓ごとに「お手本 × a + b」の直線で当てはめ、その a と b を平均して使う。境目を残したまま、ざらつきだけを消せる。
---

## 概要

境目を残してならすバイラテラルフィルタは、窓が大きいほど遅く、境目の横に変な縁が出ることがあった。2010 年、何愷明たちは、窓の中を直線の式で表すと、足し算だけで窓の大きさに関係なく速く計算でき、縁も出ないことを示した。髪の毛の切り抜きや、霧を消す処理の仕上げに使われている。

## 仕組み

1. 窓の中の、平均と散らばりを求める
2. a = 散らばり ÷ (散らばり + ε)、b = 平均 × (1 − a)
3. 画素ごとに、その画素を含む窓の a と b を平均する
4. 答えは a × もとの値 + b

## 特性・トレードオフ

- **読み方**: 境目の窓は a ≒ 1 でそのまま、平らな窓は a ≒ 0 で平均になる

## 実装例

`guided([2,2.6,1.7,2.3,1.8,2.5,8.2,7.6,8.4,7.8,8.3,7.7,8.1],1,0.6)` の結果は `[2.171,2.2698,2.013,2.1342,2.0101,2.5513,8.0124,7.7816,8.1066,7.9868,8.07,7.9329,7.976]`(図と同じ入力)。

```python
def guided(x: list[float], r: int, eps: float) -> list[float]:
    n = len(x)
    a = [0.0] * n
    b = [0.0] * n
    out = [0.0] * n
    for i in range(n):
        m = 0.0
        v = 0.0
        k = 0
        for j in range(max(0, i - r), min(n - 1, i + r) + 1):
            m += x[j]
            v += x[j] * x[j]
            k += 1
        m /= k
        v = v / k - m * m
        a[i] = v / (v + eps)
        b[i] = m * (1 - a[i])
    for i in range(n):
        sa = 0.0
        sb = 0.0
        k = 0
        for j in range(max(0, i - r), min(n - 1, i + r) + 1):
            sa += a[j]
            sb += b[j]
            k += 1
        out[i] = sa / k * x[i] + sb / k
    return out
```

```typescript
function guided(x: number[], r: number, eps: number): number[] {
  const n = x.length;
  const a = Array<number>(n).fill(0.0);
  const b = Array<number>(n).fill(0.0);
  const out = Array<number>(n).fill(0.0);
  for (let i = 0; i < n; i++) {
    let m = 0.0;
    let v = 0.0;
    let k = 0;
    for (let j = Math.max(0, i - r); j <= Math.min(n - 1, i + r); j++) {
      m += x[j];
      v += x[j] * x[j];
      k++;
    }
    m /= k;
    v = v / k - m * m;
    a[i] = v / (v + eps);
    b[i] = m * (1 - a[i]);
  }
  for (let i = 0; i < n; i++) {
    let sa = 0.0;
    let sb = 0.0;
    let k = 0;
    for (let j = Math.max(0, i - r); j <= Math.min(n - 1, i + r); j++) {
      sa += a[j];
      sb += b[j];
      k++;
    }
    out[i] = sa / k * x[i] + sb / k;
  }
  return out;
}
```

```cpp
#include <algorithm>
#include <vector>

std::vector<double> guided(const std::vector<double>& x, int r, double eps) {
    int n = (int)x.size();
    std::vector<double> a(n, 0.0);
    std::vector<double> b(n, 0.0);
    std::vector<double> out(n, 0.0);
    for (int i = 0; i < n; i++) {
        double m = 0.0;
        double v = 0.0;
        int k = 0;
        for (int j = std::max(0, i - r); j <= std::min(n - 1, i + r); j++) {
            m += x[j];
            v += x[j] * x[j];
            k++;
        }
        m /= k;
        v = v / k - m * m;
        a[i] = v / (v + eps);
        b[i] = m * (1 - a[i]);
    }
    for (int i = 0; i < n; i++) {
        double sa = 0.0;
        double sb = 0.0;
        int k = 0;
        for (int j = std::max(0, i - r); j <= std::min(n - 1, i + r); j++) {
            sa += a[j];
            sb += b[j];
            k++;
        }
        out[i] = sa / k * x[i] + sb / k;
    }
    return out;
}
```

```rust
fn guided(x: &[f64], r: i32, eps: f64) -> Vec<f64> {
    let n = x.len() as i32;
    let mut a = vec![0.0_f64; n as usize];
    let mut b = vec![0.0_f64; n as usize];
    let mut out = vec![0.0_f64; n as usize];
    for i in 0..n {
        let mut m: f64 = 0.0;
        let mut v: f64 = 0.0;
        let mut k: i32 = 0;
        for j in 0_i32.max(i - r)..=(n - 1).min(i + r) {
            m += x[j as usize];
            v += x[j as usize] * x[j as usize];
            k += 1;
        }
        m /= k as f64;
        v = v / k as f64 - m * m;
        a[i as usize] = v / (v + eps);
        b[i as usize] = m * (1.0 - a[i as usize]);
    }
    for i in 0..n {
        let mut sa: f64 = 0.0;
        let mut sb: f64 = 0.0;
        let mut k: i32 = 0;
        for j in 0_i32.max(i - r)..=(n - 1).min(i + r) {
            sa += a[j as usize];
            sb += b[j as usize];
            k += 1;
        }
        out[i as usize] = sa / k as f64 * x[i as usize] + sb / k as f64;
    }
    out
}
```

```csharp
static List<double> Guided(List<double> x, int r, double eps)
{
    int n = x.Count;
    List<double> a = Enumerable.Repeat(0.0, n).ToList();
    List<double> b = Enumerable.Repeat(0.0, n).ToList();
    List<double> @out = Enumerable.Repeat(0.0, n).ToList();
    for (int i = 0; i < n; i++)
    {
        double m = 0.0;
        double v = 0.0;
        int k = 0;
        for (int j = Math.Max(0, i - r); j <= Math.Min(n - 1, i + r); j++)
        {
            m += x[j];
            v += x[j] * x[j];
            k++;
        }
        m /= k;
        v = v / k - m * m;
        a[i] = v / (v + eps);
        b[i] = m * (1 - a[i]);
    }
    for (int i = 0; i < n; i++)
    {
        double sa = 0.0;
        double sb = 0.0;
        int k = 0;
        for (int j = Math.Max(0, i - r); j <= Math.Min(n - 1, i + r); j++)
        {
            sa += a[j];
            sb += b[j];
            k++;
        }
        @out[i] = sa / k * x[i] + sb / k;
    }
    return @out;
}
```
