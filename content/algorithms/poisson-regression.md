---
name: ポアソン回帰(回数を予想する)
category: 機械学習
subcategory: 教師あり学習
complexity: O(データ × 特徴² × 回数)
summary: 「1 日に何回起こるか」のような 0 以上の回数を、対数の世界でまっすぐな線を当てて予想する。
---

## 概要

回数にふつうの直線を当てると、予想がマイナスになったり、多い日ほど揺れが大きいことを無視したりする。1972 年、ネルダーとウェダーバーンは、直線の予想と、データの散らばり方とを、つなぎの関数で結び付ける「一般化線形モデル」にまとめ、回数も割合も同じ手順で解けるようにした。

## 仕組み

1. 見込みの回数 = e^(a + b × x) とおく
2. 見込みと実際の差から、傾きを出す
3. 見込みの回数を重みにした式を解いて、a と b を直す(ニュートン法)
4. 動かなくなったら終わり

## 特性・トレードオフ

- **係数の読み方**: x が 1 増えると、回数が e^b 倍になる

## 実装例

`poisson([0,1,2,3,4,5,6],[1,2,2,4,5,9,13],7)` の結果は `[0.0521,0.419]`(図と同じ入力)。

```python
import math

def poisson(xs: list[float], ys: list[float], steps: int) -> list[float]:
    a = 1.0
    b = 0.0
    for t in range(steps):
        ga = 0.0
        gb = 0.0
        haa = 0.0
        hab = 0.0
        hbb = 0.0
        for i in range(len(xs)):
            m = math.exp(a + b * xs[i])
            ga += ys[i] - m
            gb += (ys[i] - m) * xs[i]
            haa += m
            hab += m * xs[i]
            hbb += m * xs[i] * xs[i]
        det = haa * hbb - hab * hab
        a += (hbb * ga - hab * gb) / det
        b += (haa * gb - hab * ga) / det
    return [a, b]
```

```typescript
function poisson(xs: number[], ys: number[], steps: number): number[] {
  let a = 1.0;
  let b = 0.0;
  for (let t = 0; t < steps; t++) {
    let ga = 0.0;
    let gb = 0.0;
    let haa = 0.0;
    let hab = 0.0;
    let hbb = 0.0;
    for (let i = 0; i < xs.length; i++) {
      const m = Math.exp(a + b * xs[i]);
      ga += ys[i] - m;
      gb += (ys[i] - m) * xs[i];
      haa += m;
      hab += m * xs[i];
      hbb += m * xs[i] * xs[i];
    }
    const det = haa * hbb - hab * hab;
    a += (hbb * ga - hab * gb) / det;
    b += (haa * gb - hab * ga) / det;
  }
  return [a, b];
}
```

```cpp
#include <cmath>
#include <vector>

std::vector<double> poisson(const std::vector<double>& xs, const std::vector<double>& ys, int steps) {
    double a = 1.0;
    double b = 0.0;
    for (int t = 0; t < steps; t++) {
        double ga = 0.0;
        double gb = 0.0;
        double haa = 0.0;
        double hab = 0.0;
        double hbb = 0.0;
        for (int i = 0; i < (int)xs.size(); i++) {
            double m = std::exp(a + b * xs[i]);
            ga += ys[i] - m;
            gb += (ys[i] - m) * xs[i];
            haa += m;
            hab += m * xs[i];
            hbb += m * xs[i] * xs[i];
        }
        double det = haa * hbb - hab * hab;
        a += (hbb * ga - hab * gb) / det;
        b += (haa * gb - hab * ga) / det;
    }
    return std::vector<double>{a, b};
}
```

```rust
fn poisson(xs: &[f64], ys: &[f64], steps: i32) -> Vec<f64> {
    let mut a: f64 = 1.0;
    let mut b: f64 = 0.0;
    for t in 0..steps {
        let mut ga: f64 = 0.0;
        let mut gb: f64 = 0.0;
        let mut haa: f64 = 0.0;
        let mut hab: f64 = 0.0;
        let mut hbb: f64 = 0.0;
        for i in 0..xs.len() as i32 {
            let m = (a + b * xs[i as usize]).exp();
            ga += ys[i as usize] - m;
            gb += (ys[i as usize] - m) * xs[i as usize];
            haa += m;
            hab += m * xs[i as usize];
            hbb += m * xs[i as usize] * xs[i as usize];
        }
        let det = haa * hbb - hab * hab;
        a += (hbb * ga - hab * gb) / det;
        b += (haa * gb - hab * ga) / det;
    }
    vec![a, b]
}
```

```csharp
static List<double> Poisson(List<double> xs, List<double> ys, int steps)
{
    double a = 1.0;
    double b = 0.0;
    for (int t = 0; t < steps; t++)
    {
        double ga = 0.0;
        double gb = 0.0;
        double haa = 0.0;
        double hab = 0.0;
        double hbb = 0.0;
        for (int i = 0; i < xs.Count; i++)
        {
            double m = Math.Exp(a + b * xs[i]);
            ga += ys[i] - m;
            gb += (ys[i] - m) * xs[i];
            haa += m;
            hab += m * xs[i];
            hbb += m * xs[i] * xs[i];
        }
        double det = haa * hbb - hab * hab;
        a += (hbb * ga - hab * gb) / det;
        b += (haa * gb - hab * ga) / det;
    }
    return new List<double> { a, b };
}
```
