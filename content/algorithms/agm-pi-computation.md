---
name: 算術幾何平均で円周率を求める
category: 数値計算
subcategory: 求根アルゴリズム
complexity: くり返しは O(log 桁数) 回
summary: "2 つの数の「足して 2 で割る」と「掛けて平方根」をくり返すと一瞬で同じ数に近づく。その途中の差から円周率が出る。"
---

## 概要

18 世紀の終わり、若いガウスはこの 2 つの平均がすばやく出会うことに気付き、楕円の長さの計算と結び付けた。1976 年、ブレントとサラミンが、これを円周率の計算に使えることをそれぞれ示した。1 回ごとに正しい桁数が約 2 倍になり、長い間、世界記録の計算に使われた。

## 仕組み

1. a = 1、b = 1/√2 から始める
2. a と b を、足して 2 で割った値と、掛けて平方根を取った値に替える
3. 差の 2 乗に 2ⁿ を掛けて、t から引いていく
4. (a + b)² ÷ 4t が円周率

## 特性・トレードオフ

- **速さ**: 3 回で 19 桁、4 回で 41 桁ほど正しくなる
- **いまの記録**: 別の級数の方法が使われることが多い

## 実装例

`agmPi(3)` の結果は `3.1416`(図と同じ入力)。

```python
import math

def agm_pi(n: int) -> float:
    a = 1.0
    b = 1 / math.sqrt(2)
    t = 0.25
    w = 1.0
    pi = 0.0
    for k in range(1, n + 1):
        m = (a + b) / 2
        b = math.sqrt(a * b)
        t -= w * (a - m) * (a - m)
        a = m
        w *= 2
        pi = (a + b) * (a + b) / (4 * t)
    return pi
```

```typescript
function agmPi(n: number): number {
  let a = 1.0;
  let b = 1 / Math.sqrt(2);
  let t = 0.25;
  let w = 1.0;
  let pi = 0.0;
  for (let k = 1; k <= n; k++) {
    const m = (a + b) / 2;
    b = Math.sqrt(a * b);
    t -= w * (a - m) * (a - m);
    a = m;
    w *= 2;
    pi = (a + b) * (a + b) / (4 * t);
  }
  return pi;
}
```

```cpp
#include <cmath>

double agmPi(int n) {
    double a = 1.0;
    double b = 1 / std::sqrt(2);
    double t = 0.25;
    double w = 1.0;
    double pi = 0.0;
    for (int k = 1; k <= n; k++) {
        double m = (a + b) / 2;
        b = std::sqrt(a * b);
        t -= w * (a - m) * (a - m);
        a = m;
        w *= 2.0;
        pi = (a + b) * (a + b) / (4 * t);
    }
    return pi;
}
```

```rust
fn agm_pi(n: i32) -> f64 {
    let mut a: f64 = 1.0;
    let mut b = 1.0 / 2.0_f64.sqrt();
    let mut t: f64 = 0.25;
    let mut w: f64 = 1.0;
    let mut pi: f64 = 0.0;
    for k in 1..=n {
        let m = (a + b) / 2.0;
        b = (a * b).sqrt();
        t -= w * (a - m) * (a - m);
        a = m;
        w *= 2.0;
        pi = (a + b) * (a + b) / (4.0 * t);
    }
    pi
}
```

```csharp
static double AgmPi(int n)
{
    double a = 1.0;
    double b = 1 / Math.Sqrt(2);
    double t = 0.25;
    double w = 1.0;
    double pi = 0.0;
    for (int k = 1; k <= n; k++)
    {
        double m = (a + b) / 2;
        b = Math.Sqrt(a * b);
        t -= w * (a - m) * (a - m);
        a = m;
        w *= 2.0;
        pi = (a + b) * (a + b) / (4 * t);
    }
    return pi;
}
```
