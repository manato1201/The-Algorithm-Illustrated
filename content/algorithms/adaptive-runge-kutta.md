---
name: 刻み幅を自動で変えるルンゲ・クッタ法
category: 数値計算
subcategory: 数値積分・微分方程式
complexity: 変化の激しさによる
summary: 正確さの違う 2 つの答えの差から誤差を見積もり、歩幅を伸び縮みさせる。
---

## 概要

変化がゆるやかな所では大きく、激しい所では小さく歩きたい。同じ傾きの計算を使い回して、低い次数と高い次数の答えを両方出せば、その差が誤差の目安になる。1969 年にフェールベルクが広め、いまの計算ソフトの標準になった考え方。

## 仕組み

1. 2 次と 3 次の答えを、同じ傾きから作る
2. 2 つの差が許せるより大きければ、歩幅を縮めてやり直す
3. 小さければ進み、次の歩幅を誤差に合わせて広げる

## 特性・トレードオフ

- **ここでの組**: ボガツキー・シャンピンの 2 次と 3 次
- **長所**: 正確さを決めるだけで、歩幅は任せられる

## 実装例

`adaptiveRk(1.2,0.01)` の結果は `[[0,-1.4711],[0.9065,-1.3911],[1.2402,-1.3148],[1.4849,-1.2023],[1.6893,-1.0014],[1.8792,-0.5464],[2.0008,0.0033],[2.1332,0.5838],[2.2821,0.9503],[2.4…`(図と同じ入力)。

```python
import math

def adaptive_rk(first: float, eps: float) -> list[list[float]]:
    # y' = 5 ÷ (1 + 25(t − 2)²)。t = 2 の近くだけ急に変わる
    out = [[0.0, math.atan(-10)]]
    h = first
    while out[len(out) - 1][0] < 4 - 1e-9:
        t = out[len(out) - 1][0]
        y = out[len(out) - 1][1]
        h = min(h, 4 - t)
        k1 = 5 / (1 + 25 * (t - 2) * (t - 2))
        k2 = 5 / (1 + 25 * (t + h / 2 - 2) * (t + h / 2 - 2))
        k3 = 5 / (1 + 25 * (t + 0.75 * h - 2) * (t + 0.75 * h - 2))
        k4 = 5 / (1 + 25 * (t + h - 2) * (t + h - 2))
        high = y + h * (2 * k1 + 3 * k2 + 4 * k3) / 9
        low = y + h * (7 * k1 / 24 + k2 / 4 + k3 / 3 + k4 / 8)
        err = abs(high - low)
        ok = err <= eps
        if ok:
            out.append([t + h, high])
        h *= min(2.5, max(0.3, 0.9 * math.cbrt(eps / (err + 1e-12))))
    return out
```

```typescript
function adaptiveRk(first: number, eps: number): number[][] {
  // y' = 5 ÷ (1 + 25(t − 2)²)。t = 2 の近くだけ急に変わる
  const out: number[][] = [[0.0, Math.atan(-10)]];
  let h = first;
  while (out[out.length - 1][0] < 4 - 1e-9) {
    const t = out[out.length - 1][0];
    const y = out[out.length - 1][1];
    h = Math.min(h, 4 - t);
    const k1 = 5 / (1 + 25 * (t - 2) * (t - 2));
    const k2 = 5 / (1 + 25 * (t + h / 2 - 2) * (t + h / 2 - 2));
    const k3 = 5 / (1 + 25 * (t + 0.75 * h - 2) * (t + 0.75 * h - 2));
    const k4 = 5 / (1 + 25 * (t + h - 2) * (t + h - 2));
    const high = y + h * (2 * k1 + 3 * k2 + 4 * k3) / 9;
    const low = y + h * (7 * k1 / 24 + k2 / 4 + k3 / 3 + k4 / 8);
    const err = Math.abs(high - low);
    const ok = err <= eps;
    if (ok) {
      out.push([t + h, high]);
    }
    h *= Math.min(2.5, Math.max(0.3, 0.9 * Math.cbrt(eps / (err + 1e-12))));
  }
  return out;
}
```

```cpp
#include <algorithm>
#include <cmath>
#include <vector>

std::vector<std::vector<double>> adaptiveRk(double first, double eps) {
    // y' = 5 ÷ (1 + 25(t − 2)²)。t = 2 の近くだけ急に変わる
    std::vector<std::vector<double>> out = {std::vector<double>{0.0, std::atan(-10)}};
    double h = first;
    while (out[(int)out.size() - 1][0] < 4 - 1e-9) {
        double t = out[(int)out.size() - 1][0];
        double y = out[(int)out.size() - 1][1];
        h = std::min(h, 4 - t);
        double k1 = 5 / (1 + 25 * (t - 2) * (t - 2));
        double k2 = 5 / (1 + 25 * (t + h / 2 - 2) * (t + h / 2 - 2));
        double k3 = 5 / (1 + 25 * (t + 0.75 * h - 2) * (t + 0.75 * h - 2));
        double k4 = 5 / (1 + 25 * (t + h - 2) * (t + h - 2));
        double high = y + h * (2 * k1 + 3 * k2 + 4 * k3) / 9;
        double low = y + h * (7 * k1 / 24 + k2 / 4 + k3 / 3 + k4 / 8);
        double err = std::abs(high - low);
        bool ok = err <= eps;
        if (ok) {
            out.push_back(std::vector<double>{t + h, high});
        }
        h *= std::min(2.5, std::max(0.3, 0.9 * std::cbrt(eps / (err + 1e-12))));
    }
    return out;
}
```

```rust
fn adaptive_rk(first: f64, eps: f64) -> Vec<Vec<f64>> {
    // y' = 5 ÷ (1 + 25(t − 2)²)。t = 2 の近くだけ急に変わる
    let mut out: Vec<Vec<f64>> = vec![vec![0.0, (-10.0_f64).atan()]];
    let mut h = first;
    while out[(out.len() as i32 - 1) as usize][0] < 4.0 - 1e-9 {
        let t = out[(out.len() as i32 - 1) as usize][0];
        let y = out[(out.len() as i32 - 1) as usize][1];
        h = h.min(4.0 - t);
        let k1 = 5.0 / (1.0 + 25.0 * (t - 2.0) * (t - 2.0));
        let k2 = 5.0 / (1.0 + 25.0 * (t + h / 2.0 - 2.0) * (t + h / 2.0 - 2.0));
        let k3 = 5.0 / (1.0 + 25.0 * (t + 0.75 * h - 2.0) * (t + 0.75 * h - 2.0));
        let k4 = 5.0 / (1.0 + 25.0 * (t + h - 2.0) * (t + h - 2.0));
        let high = y + h * (2.0 * k1 + 3.0 * k2 + 4.0 * k3) / 9.0;
        let low = y + h * (7.0 * k1 / 24.0 + k2 / 4.0 + k3 / 3.0 + k4 / 8.0);
        let err = (high - low).abs();
        let ok = err <= eps;
        if ok {
            out.push(vec![t + h, high]);
        }
        h *= 2.5_f64.min(0.3_f64.max(0.9 * (eps / (err + 1e-12)).cbrt()));
    }
    out
}
```

```csharp
static List<List<double>> AdaptiveRk(double first, double eps)
{
    // y' = 5 ÷ (1 + 25(t − 2)²)。t = 2 の近くだけ急に変わる
    var @out = new List<List<double>> { new List<double> { 0.0, Math.Atan(-10) } };
    double h = first;
    while (@out[@out.Count - 1][0] < 4 - 1e-9)
    {
        double t = @out[@out.Count - 1][0];
        double y = @out[@out.Count - 1][1];
        h = Math.Min(h, 4 - t);
        double k1 = 5 / (1 + 25 * (t - 2) * (t - 2));
        double k2 = 5 / (1 + 25 * (t + h / 2 - 2) * (t + h / 2 - 2));
        double k3 = 5 / (1 + 25 * (t + 0.75 * h - 2) * (t + 0.75 * h - 2));
        double k4 = 5 / (1 + 25 * (t + h - 2) * (t + h - 2));
        double high = y + h * (2 * k1 + 3 * k2 + 4 * k3) / 9;
        double low = y + h * (7 * k1 / 24 + k2 / 4 + k3 / 3 + k4 / 8);
        double err = Math.Abs(high - low);
        bool ok = err <= eps;
        if (ok)
        {
            @out.Add(new List<double> { t + h, high });
        }
        h *= Math.Min(2.5, Math.Max(0.3, 0.9 * Math.Cbrt(eps / (err + 1e-12))));
    }
    return @out;
}
```
