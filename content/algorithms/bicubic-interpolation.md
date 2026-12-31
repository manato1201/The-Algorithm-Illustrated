---
name: 双三次補間
category: コンピュータビジョン
subcategory: 画像変換
complexity: O(出力の画素数)
summary: 近い 16 画素を 3 次の曲線で混ぜ、ぼやけの少ない拡大をする。
---

## 概要

双線形補間は折れ線でつなぐので、輪郭がぼやけ、折れ目も見える。前後 2 つずつの点を使った曲線なら、折れ目がなくなり、輪郭も少し引き立つ。写真を拡大するときの「高品質」設定の多くは、この方法かその仲間。

## 仕組み

1. 新しい場所の前後 2 つずつ、4 つの値を取る
2. 距離から、3 次式で 4 つの重みを決める
3. 画像では、横に 4 回、縦に 1 回行う

## 特性・トレードオフ

- **重み**: 離れた 2 つはマイナスになり、輪郭を引き立てる
- **弱点**: 急な輪郭のそばで、もとの値を少し超える

## 実装例

`cubic([2,3,2,8,9,5,6],6)` の結果は `[2,2.1319,2.3333,2.5625,2.7778,2.9375,3,2.8681,2.5556,2.1875,1.8889,1.7847,2,2.6528,3.6667,4.875,6.1111,7.2083,8,8.5139,8.8889,9.125,9.2222,9.1806,9,8…`(図と同じ入力)。

```python
def cubic(a: list[int], times: int) -> list[float]:
    n = len(a)
    out: list[float] = []
    for k in range((n - 1) * times + 1):
        i = min(n - 2, k // times)
        t = k / times - i
        p = a[max(0, i - 1)]
        q = a[i]
        r = a[i + 1]
        s = a[min(n - 1, i + 2)]
        v = q + 0.5 * t * (r - p + t * (2 * p - 5 * q + 4 * r - s + t * (3 * (q - r) + s - p)))
        out.append(v)
    return out
```

```typescript
function cubic(a: number[], times: number): number[] {
  const n = a.length;
  const out: number[] = [];
  for (let k = 0; k <= (n - 1) * times; k++) {
    const i = Math.min(n - 2, Math.floor(k / times));
    const t = k / times - i;
    const p = a[Math.max(0, i - 1)];
    const q = a[i];
    const r = a[i + 1];
    const s = a[Math.min(n - 1, i + 2)];
    const v = q + 0.5 * t * (r - p + t * (2 * p - 5 * q + 4 * r - s + t * (3 * (q - r) + s - p)));
    out.push(v);
  }
  return out;
}
```

```cpp
#include <algorithm>
#include <vector>

std::vector<double> cubic(const std::vector<int>& a, int times) {
    int n = (int)a.size();
    std::vector<double> out;
    for (int k = 0; k <= (n - 1) * times; k++) {
        int i = std::min(n - 2, k / times);
        double t = (double)k / times - i;
        int p = a[std::max(0, i - 1)];
        int q = a[i];
        int r = a[i + 1];
        int s = a[std::min(n - 1, i + 2)];
        double v = q + 0.5 * t * (r - p + t * (2 * p - 5 * q + 4 * r - s + t * (3 * (q - r) + s - p)));
        out.push_back(v);
    }
    return out;
}
```

```rust
fn cubic(a: &[i32], times: i32) -> Vec<f64> {
    let n = a.len() as i32;
    let mut out: Vec<f64> = vec![];
    for k in 0..=(n - 1) * times {
        let i = (n - 2).min(k / times);
        let t = k as f64 / times as f64 - i as f64;
        let p = a[0_i32.max(i - 1) as usize];
        let q = a[i as usize];
        let r = a[(i + 1) as usize];
        let s = a[(n - 1).min(i + 2) as usize];
        let v = q as f64 + 0.5 * t * ((r - p) as f64 + t * ((2 * p - 5 * q + 4 * r - s) as f64 + t * (3 * (q - r) + s - p) as f64));
        out.push(v);
    }
    out
}
```

```csharp
static List<double> Cubic(List<int> a, int times)
{
    int n = a.Count;
    var @out = new List<double>();
    for (int k = 0; k <= (n - 1) * times; k++)
    {
        int i = Math.Min(n - 2, k / times);
        double t = (double)k / times - i;
        int p = a[Math.Max(0, i - 1)];
        int q = a[i];
        int r = a[i + 1];
        int s = a[Math.Min(n - 1, i + 2)];
        double v = q + 0.5 * t * (r - p + t * (2 * p - 5 * q + 4 * r - s + t * (3 * (q - r) + s - p)));
        @out.Add(v);
    }
    return @out;
}
```
