---
name: 確率の目盛りを合わせる(プラットスケーリング)
category: 機械学習
subcategory: 教師あり学習
complexity: O(データ × 回数)
summary: 予想の点数を S 字の曲線に通して、「70% と言ったときは本当に 7 割が当たる」ように直す。
---

## 概要

サポートベクターマシンの出す点数は、大きいほど自信がある、というだけで確率ではない。1999 年、プラットは、点数に傾きと切片の 2 つだけを学んだ S 字の曲線をかぶせれば、確率として使えることを示した。いまの深い神経回路も自信を持ちすぎることが多く、同じ考えの温度の調整が使われている。

## 仕組み

1. 取り置いたデータの、点数と正解を集める
2. p = 1 ÷ (1 + e^(−(a × 点数 + b))) とおく
3. 正解の起こりやすさが最大になる a と b を、傾きで求める
4. 確率の区切りごとに、当たった割合と比べて確かめる

## 特性・トレードオフ

- **変わらない物**: 点数の順番。だから、並べ替えの良さは同じ

## 実装例

`platt([-4,-3,-2.4,-1.8,-1,-0.6,0.2,0.8,1.2,2,2.6,3.4],[0,0,1,0,0,1,0,1,1,0,1,1],60,0.5)` の結果は `[0.5035,0.1048]`(図と同じ入力)。

```python
import math

def platt(xs: list[float], ys: list[int], steps: int, rate: float) -> list[float]:
    a = 2.0
    b = 0.0
    n = len(xs)
    for t in range(steps + 1):
        ga = 0.0
        gb = 0.0
        loss = 0.0
        for i in range(n):
            p = 1 / (1 + math.exp(-(a * xs[i] + b)))
            ga += (p - ys[i]) * xs[i] / n
            gb += (p - ys[i]) / n
            if ys[i] == 1:
                loss -= math.log(p) / n
            else:
                loss -= math.log(1 - p) / n
        a -= rate * ga
        b -= rate * gb
    return [a, b]
```

```typescript
function platt(xs: number[], ys: number[], steps: number, rate: number): number[] {
  let a = 2.0;
  let b = 0.0;
  const n = xs.length;
  for (let t = 0; t <= steps; t++) {
    let ga = 0.0;
    let gb = 0.0;
    let loss = 0.0;
    for (let i = 0; i < n; i++) {
      const p = 1 / (1 + Math.exp(-(a * xs[i] + b)));
      ga += (p - ys[i]) * xs[i] / n;
      gb += (p - ys[i]) / n;
      if (ys[i] === 1) {
        loss -= Math.log(p) / n;
      } else {
        loss -= Math.log(1 - p) / n;
      }
    }
    a -= rate * ga;
    b -= rate * gb;
  }
  return [a, b];
}
```

```cpp
#include <cmath>
#include <vector>

std::vector<double> platt(const std::vector<double>& xs, const std::vector<int>& ys, int steps, double rate) {
    double a = 2.0;
    double b = 0.0;
    int n = (int)xs.size();
    for (int t = 0; t <= steps; t++) {
        double ga = 0.0;
        double gb = 0.0;
        double loss = 0.0;
        for (int i = 0; i < n; i++) {
            double p = 1 / (1 + std::exp(-(a * xs[i] + b)));
            ga += (p - ys[i]) * xs[i] / n;
            gb += (p - ys[i]) / n;
            if (ys[i] == 1) {
                loss -= std::log(p) / n;
            } else {
                loss -= std::log(1 - p) / n;
            }
        }
        a -= rate * ga;
        b -= rate * gb;
    }
    return std::vector<double>{a, b};
}
```

```rust
fn platt(xs: &[f64], ys: &[i32], steps: i32, rate: f64) -> Vec<f64> {
    let mut a: f64 = 2.0;
    let mut b: f64 = 0.0;
    let n = xs.len() as i32;
    for t in 0..=steps {
        let mut ga: f64 = 0.0;
        let mut gb: f64 = 0.0;
        let mut loss: f64 = 0.0;
        for i in 0..n {
            let p = 1.0 / (1.0 + (-(a * xs[i as usize] + b)).exp());
            ga += (p - ys[i as usize] as f64) * xs[i as usize] / n as f64;
            gb += (p - ys[i as usize] as f64) / n as f64;
            if ys[i as usize] == 1 {
                loss -= p.ln() / n as f64;
            } else {
                loss -= (1.0 - p).ln() / n as f64;
            }
        }
        a -= rate * ga;
        b -= rate * gb;
    }
    vec![a, b]
}
```

```csharp
static List<double> Platt(List<double> xs, List<int> ys, int steps, double rate)
{
    double a = 2.0;
    double b = 0.0;
    int n = xs.Count;
    for (int t = 0; t <= steps; t++)
    {
        double ga = 0.0;
        double gb = 0.0;
        double loss = 0.0;
        for (int i = 0; i < n; i++)
        {
            double p = 1 / (1 + Math.Exp(-(a * xs[i] + b)));
            ga += (p - ys[i]) * xs[i] / n;
            gb += (p - ys[i]) / n;
            if (ys[i] == 1)
            {
                loss -= Math.Log(p) / n;
            }
            else
            {
                loss -= Math.Log(1 - p) / n;
            }
        }
        a -= rate * ga;
        b -= rate * gb;
    }
    return new List<double> { a, b };
}
```
