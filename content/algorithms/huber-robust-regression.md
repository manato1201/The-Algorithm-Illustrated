---
name: フーバー損失(頑健な回帰)
category: 機械学習
subcategory: 教師あり学習
complexity: "1 回が O(点の数)"
summary: 小さなずれは 2 乗、大きなずれは絶対値で数え、外れ値に引っぱられない線を当てはめる。
---

## 概要

最小二乗は、ずれを 2 乗するので、1 つの外れ値が線を大きく曲げてしまう。絶対値にすると強くなるが、ぶれが増える。1964 年、フーバーは、近い所は 2 乗、遠い所は絶対値とつなぎ合わせ、両方のよい所を取った。外れ値に強い統計の研究は、ここから本格的に始まった。

## 仕組み

1. いまの線とのずれを出す
2. ずれが δ 以下なら重み 1、超えたら δ ÷ |ずれ| に下げる
3. 重み付きの最小二乗で、線を引き直す
4. 動かなくなるまでくり返す

## 特性・トレードオフ

- **δ の目安**: ふつうの揺れの 1.345 倍
- **弱点**: 横の値が外れている点には弱い

## 実装例

`huber([1,2.1,2.9,4.2,5,5.8,7.1,8,1,10.1],0.5,12)` の結果は `[0.9744,1.0721]`(図と同じ入力)。

```python
def huber(y: list[float], delta: float, rounds: int) -> list[float]:
    n = len(y)
    a = 0.0
    b = 0.0
    w = [1.0] * n
    for t in range(rounds):
        sw = 0.0
        sx = 0.0
        sy = 0.0
        sxx = 0.0
        sxy = 0.0
        for i in range(n):
            sw += w[i]
            sx += w[i] * i
            sy += w[i] * y[i]
            sxx += w[i] * i * i
            sxy += w[i] * i * y[i]
        a = (sw * sxy - sx * sy) / (sw * sxx - sx * sx)
        b = (sy - a * sx) / sw
        for i in range(n):
            r = abs(y[i] - a * i - b)
            w[i] = 1.0 if r <= delta else delta / r
    return [a, b]
```

```typescript
function huber(y: number[], delta: number, rounds: number): number[] {
  const n = y.length;
  let a = 0.0;
  let b = 0.0;
  const w = Array<number>(n).fill(1.0);
  for (let t = 0; t < rounds; t++) {
    let sw = 0.0;
    let sx = 0.0;
    let sy = 0.0;
    let sxx = 0.0;
    let sxy = 0.0;
    for (let i = 0; i < n; i++) {
      sw += w[i];
      sx += w[i] * i;
      sy += w[i] * y[i];
      sxx += w[i] * i * i;
      sxy += w[i] * i * y[i];
    }
    a = (sw * sxy - sx * sy) / (sw * sxx - sx * sx);
    b = (sy - a * sx) / sw;
    for (let i = 0; i < n; i++) {
      const r = Math.abs(y[i] - a * i - b);
      w[i] = r <= delta ? 1.0 : delta / r;
    }
  }
  return [a, b];
}
```

```cpp
#include <cmath>
#include <vector>

std::vector<double> huber(const std::vector<double>& y, double delta, int rounds) {
    int n = (int)y.size();
    double a = 0.0;
    double b = 0.0;
    std::vector<double> w(n, 1.0);
    for (int t = 0; t < rounds; t++) {
        double sw = 0.0;
        double sx = 0.0;
        double sy = 0.0;
        double sxx = 0.0;
        double sxy = 0.0;
        for (int i = 0; i < n; i++) {
            sw += w[i];
            sx += w[i] * i;
            sy += w[i] * y[i];
            sxx += w[i] * i * i;
            sxy += w[i] * i * y[i];
        }
        a = (sw * sxy - sx * sy) / (sw * sxx - sx * sx);
        b = (sy - a * sx) / sw;
        for (int i = 0; i < n; i++) {
            double r = std::abs(y[i] - a * i - b);
            w[i] = r <= delta ? 1.0 : delta / r;
        }
    }
    return std::vector<double>{a, b};
}
```

```rust
fn huber(y: &[f64], delta: f64, rounds: i32) -> Vec<f64> {
    let n = y.len() as i32;
    let mut a: f64 = 0.0;
    let mut b: f64 = 0.0;
    let mut w = vec![1.0_f64; n as usize];
    for t in 0..rounds {
        let mut sw: f64 = 0.0;
        let mut sx: f64 = 0.0;
        let mut sy: f64 = 0.0;
        let mut sxx: f64 = 0.0;
        let mut sxy: f64 = 0.0;
        for i in 0..n {
            sw += w[i as usize];
            sx += w[i as usize] * i as f64;
            sy += w[i as usize] * y[i as usize];
            sxx += w[i as usize] * i as f64 * i as f64;
            sxy += w[i as usize] * i as f64 * y[i as usize];
        }
        a = (sw * sxy - sx * sy) / (sw * sxx - sx * sx);
        b = (sy - a * sx) / sw;
        for i in 0..n {
            let r = (y[i as usize] - a * i as f64 - b).abs();
            w[i as usize] = if r <= delta { 1.0 } else { delta / r };
        }
    }
    vec![a, b]
}
```

```csharp
static List<double> Huber(List<double> y, double delta, int rounds)
{
    int n = y.Count;
    double a = 0.0;
    double b = 0.0;
    List<double> w = Enumerable.Repeat(1.0, n).ToList();
    for (int t = 0; t < rounds; t++)
    {
        double sw = 0.0;
        double sx = 0.0;
        double sy = 0.0;
        double sxx = 0.0;
        double sxy = 0.0;
        for (int i = 0; i < n; i++)
        {
            sw += w[i];
            sx += w[i] * i;
            sy += w[i] * y[i];
            sxx += w[i] * i * i;
            sxy += w[i] * i * y[i];
        }
        a = (sw * sxy - sx * sy) / (sw * sxx - sx * sx);
        b = (sy - a * sx) / sw;
        for (int i = 0; i < n; i++)
        {
            double r = Math.Abs(y[i] - a * i - b);
            w[i] = r <= delta ? 1.0 : delta / r;
        }
    }
    return new List<double> { a, b };
}
```
