---
name: ギブスサンプリング
category: 最適化・確率的手法
subcategory: 進化的・確率的手法
complexity: "1 歩が O(変数の数)"
summary: たくさんの数が関係し合う分布から、「ほかを止めて 1 つだけ引き直す」をくり返すだけで、標本を集める。
---

## 概要

2 つ以上の数が関係し合うと、まとめてくじを引くのは難しい。だが「ほかが決まっているなら、この 1 つの分布は簡単」ということは多い。1984 年、ジェマン兄弟が、傷んだ写真を直すためにこの方法を使った。名前は、100 年前に同じ考えの土台を作った物理学者ギブスにちなむ。

## 仕組み

1. x を止めて、y を引き直す
2. y を止めて、x を引き直す
3. くり返すと、本当の分布から引いたのと同じ散らばりになる
4. 初めの方の点は、出発点の影響があるので捨てる

## 特性・トレードオフ

- **長所**: 受け入れるかどうかの判断がなく、全部使える
- **弱点**: 関係が強いと、少しずつしか動けない

## 実装例

`gibbs(0.8,400,3)` の結果は `0.7828`(図と同じ入力)。

```python
import math

def gibbs(rho: float, steps: int, seed: int) -> float:
    x = -3.0
    y = 3.0
    s = seed
    sxy = 0.0
    sxx = 0.0
    syy = 0.0
    wide = math.sqrt(1 - rho * rho)
    for t in range(1, steps + 1):
        for k in range(2):
            s = s * 16807 % 2147483647
            u = s / 2147483647
            s = s * 16807 % 2147483647
            z = math.sqrt(-2 * math.log(u)) * math.cos(2 * math.pi * s / 2147483647)
            if k == 0:
                y = rho * x + wide * z
            else:
                x = rho * y + wide * z
        sxy += x * y
        sxx += x * x
        syy += y * y
    return sxy / math.sqrt(sxx * syy)
```

```typescript
function gibbs(rho: number, steps: number, seed: number): number {
  let x = -3.0;
  let y = 3.0;
  let s = seed;
  let sxy = 0.0;
  let sxx = 0.0;
  let syy = 0.0;
  const wide = Math.sqrt(1 - rho * rho);
  for (let t = 1; t <= steps; t++) {
    for (let k = 0; k < 2; k++) {
      s = (s * 16807) % 2147483647;
      const u = s / 2147483647;
      s = (s * 16807) % 2147483647;
      const z = Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * s / 2147483647);
      if (k === 0) {
        y = rho * x + wide * z;
      } else {
        x = rho * y + wide * z;
      }
    }
    sxy += x * y;
    sxx += x * x;
    syy += y * y;
  }
  return sxy / Math.sqrt(sxx * syy);
}
```

```cpp
#include <cmath>
#include <numbers>

double gibbs(double rho, long long steps, long long seed) {
    double x = -3.0;
    double y = 3.0;
    long long s = seed;
    double sxy = 0.0;
    double sxx = 0.0;
    double syy = 0.0;
    double wide = std::sqrt(1 - rho * rho);
    for (long long t = 1; t <= steps; t++) {
        for (long long k = 0; k < 2; k++) {
            s = s * 16807 % 2147483647;
            double u = s / 2147483647.0;
            s = s * 16807 % 2147483647;
            double z = std::sqrt(-2 * std::log(u)) * std::cos(2 * std::numbers::pi * s / 2147483647);
            if (k == 0) {
                y = rho * x + wide * z;
            } else {
                x = rho * y + wide * z;
            }
        }
        sxy += x * y;
        sxx += x * x;
        syy += y * y;
    }
    return sxy / std::sqrt(sxx * syy);
}
```

```rust
fn gibbs(rho: f64, steps: i64, seed: i64) -> f64 {
    let mut x: f64 = -3.0;
    let mut y: f64 = 3.0;
    let mut s = seed;
    let mut sxy: f64 = 0.0;
    let mut sxx: f64 = 0.0;
    let mut syy: f64 = 0.0;
    let wide = (1.0 - rho * rho).sqrt();
    for t in 1..=steps {
        for k in 0..2 {
            s = s * 16807 % 2147483647;
            let u = s as f64 / 2147483647.0;
            s = s * 16807 % 2147483647;
            let z = (-2.0 * u.ln()).sqrt() * (2.0 * std::f64::consts::PI * s as f64 / 2147483647.0).cos();
            if k == 0 {
                y = rho * x + wide * z;
            } else {
                x = rho * y + wide * z;
            }
        }
        sxy += x * y;
        sxx += x * x;
        syy += y * y;
    }
    sxy / (sxx * syy).sqrt()
}
```

```csharp
static double Gibbs(double rho, long steps, long seed)
{
    double x = -3.0;
    double y = 3.0;
    long s = seed;
    double sxy = 0.0;
    double sxx = 0.0;
    double syy = 0.0;
    double wide = Math.Sqrt(1 - rho * rho);
    for (long t = 1; t <= steps; t++)
    {
        for (long k = 0; k < 2; k++)
        {
            s = s * 16807 % 2147483647;
            double u = s / 2147483647.0;
            s = s * 16807 % 2147483647;
            double z = Math.Sqrt(-2 * Math.Log(u)) * Math.Cos(2 * Math.PI * s / 2147483647);
            if (k == 0)
            {
                y = rho * x + wide * z;
            }
            else
            {
                x = rho * y + wide * z;
            }
        }
        sxy += x * y;
        sxx += x * x;
        syy += y * y;
    }
    return sxy / Math.Sqrt(sxx * syy);
}
```
