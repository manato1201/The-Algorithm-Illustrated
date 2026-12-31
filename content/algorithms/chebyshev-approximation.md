---
name: チェビシェフ近似
category: 数値計算
subcategory: 数値積分・微分方程式
complexity: O(次数²)
summary: 端に近いほど詰めた点で測り、波のような多項式を足し合わせて、どの場所でもまんべんなく小さな誤差で関数をまねる。
---

## 概要

1850 年代、蒸気機関のリンク装置に興味を持ったチェビシェフは、「いちばん大きい誤差を最も小さくする多項式」を考えた。等しい間隔の点では端で誤差が爆発するが、半円の上に等しく並べた点を下へ落とした場所を使えば、それが防げる。電卓や数学ライブラリの関数にも使われる考え。

## 仕組み

1. 半円の上の等しい間隔の点を、横軸に落とす
2. そこで関数を測り、cos を掛けて足して係数を出す
3. 係数と T0, T1, T2 … を掛けて足し合わせる

## 特性・トレードオフ

- **長所**: 項を増やすたび、誤差がすばやく小さくなる
- **計算**: 係数は、離散コサイン変換と同じ

## 実装例

`chebyshev(12,11)` の結果は `0.0312`(図と同じ入力)。

```python
import math

def chebyshev(n: int, terms: int) -> float:
    y: list[float] = []
    c: list[float] = []
    for k in range(n):
        x = math.cos(math.pi * (k + 0.5) / n)
        y.append(1 / (1 + 8 * x * x))
    worst = 0.0
    for j in range(terms):
        a = 0.0
        for k in range(n):
            a += y[k] * math.cos(math.pi * j * (k + 0.5) / n)
        c.append(a * (1.0 if j == 0 else 2.0) / n)
        worst = 0
        for i in range(61):
            x = -1 + i / 30
            q = math.acos(max(-1.0, min(1.0, x)))
            v = 0.0
            for m in range(j + 1):
                v += c[m] * math.cos(m * q)
            worst = max(worst, abs(v - 1 / (1 + 8 * x * x)))
    return worst
```

```typescript
function chebyshev(n: number, terms: number): number {
  const y: number[] = [];
  const c: number[] = [];
  for (let k = 0; k < n; k++) {
    const x = Math.cos(Math.PI * (k + 0.5) / n);
    y.push(1 / (1 + 8 * x * x));
  }
  let worst = 0.0;
  for (let j = 0; j < terms; j++) {
    let a = 0.0;
    for (let k = 0; k < n; k++) {
      a += y[k] * Math.cos(Math.PI * j * (k + 0.5) / n);
    }
    c.push(a * (j === 0 ? 1.0 : 2.0) / n);
    worst = 0;
    for (let i = 0; i <= 60; i++) {
      const x = -1 + i / 30;
      const q = Math.acos(Math.max(-1.0, Math.min(1.0, x)));
      let v = 0.0;
      for (let m = 0; m <= j; m++) {
        v += c[m] * Math.cos(m * q);
      }
      worst = Math.max(worst, Math.abs(v - 1 / (1 + 8 * x * x)));
    }
  }
  return worst;
}
```

```cpp
#include <algorithm>
#include <cmath>
#include <numbers>
#include <vector>

double chebyshev(int n, int terms) {
    std::vector<double> y;
    std::vector<double> c;
    for (int k = 0; k < n; k++) {
        double x = std::cos(std::numbers::pi * (k + 0.5) / n);
        y.push_back(1 / (1 + 8 * x * x));
    }
    double worst = 0.0;
    for (int j = 0; j < terms; j++) {
        double a = 0.0;
        for (int k = 0; k < n; k++) {
            a += y[k] * std::cos(std::numbers::pi * j * (k + 0.5) / n);
        }
        c.push_back(a * (j == 0 ? 1.0 : 2.0) / n);
        worst = 0.0;
        for (int i = 0; i <= 60; i++) {
            double x = -1 + i / 30.0;
            double q = std::acos(std::max(-1.0, std::min(1.0, x)));
            double v = 0.0;
            for (int m = 0; m <= j; m++) {
                v += c[m] * std::cos(m * q);
            }
            worst = std::max(worst, std::abs(v - 1 / (1 + 8 * x * x)));
        }
    }
    return worst;
}
```

```rust
fn chebyshev(n: i32, terms: i32) -> f64 {
    let mut y: Vec<f64> = vec![];
    let mut c: Vec<f64> = vec![];
    for k in 0..n {
        let x = (std::f64::consts::PI * (k as f64 + 0.5) / n as f64).cos();
        y.push(1.0 / (1.0 + 8.0 * x * x));
    }
    let mut worst: f64 = 0.0;
    for j in 0..terms {
        let mut a: f64 = 0.0;
        for k in 0..n {
            a += y[k as usize] * (std::f64::consts::PI * j as f64 * (k as f64 + 0.5) / n as f64).cos();
        }
        c.push(a * (if j == 0 { 1.0 } else { 2.0 }) / n as f64);
        worst = 0.0;
        for i in 0..=60 {
            let x = -1.0 + i as f64 / 30.0;
            let q = (-1.0_f64).max(1.0_f64.min(x)).acos();
            let mut v: f64 = 0.0;
            for m in 0..=j {
                v += c[m as usize] * (m as f64 * q).cos();
            }
            worst = worst.max((v - 1.0 / (1.0 + 8.0 * x * x)).abs());
        }
    }
    worst
}
```

```csharp
static double Chebyshev(int n, int terms)
{
    var y = new List<double>();
    var c = new List<double>();
    for (int k = 0; k < n; k++)
    {
        double x = Math.Cos(Math.PI * (k + 0.5) / n);
        y.Add(1 / (1 + 8 * x * x));
    }
    double worst = 0.0;
    for (int j = 0; j < terms; j++)
    {
        double a = 0.0;
        for (int k = 0; k < n; k++)
        {
            a += y[k] * Math.Cos(Math.PI * j * (k + 0.5) / n);
        }
        c.Add(a * (j == 0 ? 1.0 : 2.0) / n);
        worst = 0.0;
        for (int i = 0; i <= 60; i++)
        {
            double x = -1 + i / 30.0;
            double q = Math.Acos(Math.Max(-1.0, Math.Min(1.0, x)));
            double v = 0.0;
            for (int m = 0; m <= j; m++)
            {
                v += c[m] * Math.Cos(m * q);
            }
            worst = Math.Max(worst, Math.Abs(v - 1 / (1 + 8 * x * x)));
        }
    }
    return worst;
}
```
