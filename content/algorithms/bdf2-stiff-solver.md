---
name: 後退差分公式(硬い方程式向き)
category: 数値計算
subcategory: 数値積分・微分方程式
complexity: "1 歩に方程式 1 つ"
summary: 前の 2 点と「これから行く点の傾き」を使って進む。急に落ち着く動きが混ざっていても、大きな歩幅で壊れない。
---

## 概要

化学反応や電気の回路では、一瞬で終わる動きと、ゆっくりした動きが混ざる。ふつうの方法では、一瞬の動きがとっくに終わった後も、小さな歩幅を強いられる。1952 年、カーティスとハーシュフェルダーがこの難しさを「硬い」と名づけ、後ろ向きの差分で越えられることを示した。

## 仕組み

1. 初めの 1 歩は、後退オイラー法で進む
2. 次からは y₊ = (4y − y₋ + 2h f(t₊, y₊)) ÷ 3
3. 右辺にも y₊ があるので、式を解いて求める
4. くり返す

## 特性・トレードオフ

- **得意**: 速い動きが混ざった問題
- **代わりの手間**: 1 歩ごとに方程式を解く

## 実装例

`bdf2(50,0.1,30)` の結果は `[0,0.8292,1.009,0.9816,0.9329,0.8866,0.8359,0.7773,0.7108,0.6371,0.557,0.4713,0.3809,0.2867,0.1897,0.0907,-0.0091,-0.1089,-0.2076,-0.3042,-0.3977,-0.4…`(図と同じ入力)。

```python
import math

def bdf2(lam: float, h: float, steps: int) -> list[float]:
    out = [0.0]
    bad = 0.0
    for k in range(1, steps + 1):
        t = k * h
        c = lam * math.cos(t)
        if k == 1:
            out.append((out[0] + h * c) / (1 + h * lam))
        else:
            out.append((4 * out[k - 1] - out[k - 2] + 2 * h * c) / (3 + 2 * h * lam))
        bad += h * -lam * (bad - math.cos(t - h))
    return out
```

```typescript
function bdf2(lam: number, h: number, steps: number): number[] {
  const out = [0.0];
  let bad = 0.0;
  for (let k = 1; k <= steps; k++) {
    const t = k * h;
    const c = lam * Math.cos(t);
    if (k === 1) {
      out.push((out[0] + h * c) / (1 + h * lam));
    } else {
      out.push((4 * out[k - 1] - out[k - 2] + 2 * h * c) / (3 + 2 * h * lam));
    }
    bad += h * -lam * (bad - Math.cos(t - h));
  }
  return out;
}
```

```cpp
#include <cmath>
#include <vector>

std::vector<double> bdf2(double lam, double h, int steps) {
    std::vector<double> out = {0.0};
    double bad = 0.0;
    for (int k = 1; k <= steps; k++) {
        double t = k * h;
        double c = lam * std::cos(t);
        if (k == 1) {
            out.push_back((out[0] + h * c) / (1 + h * lam));
        } else {
            out.push_back((4 * out[k - 1] - out[k - 2] + 2 * h * c) / (3 + 2 * h * lam));
        }
        bad += h * -lam * (bad - std::cos(t - h));
    }
    return out;
}
```

```rust
fn bdf2(lam: f64, h: f64, steps: i32) -> Vec<f64> {
    let mut out = vec![0.0];
    let mut bad: f64 = 0.0;
    for k in 1..=steps {
        let t = k as f64 * h;
        let c = lam * t.cos();
        if k == 1 {
            out.push((out[0] + h * c) / (1.0 + h * lam));
        } else {
            out.push((4.0 * out[(k - 1) as usize] - out[(k - 2) as usize] + 2.0 * h * c) / (3.0 + 2.0 * h * lam));
        }
        bad += h * -lam * (bad - (t - h).cos());
    }
    out
}
```

```csharp
static List<double> Bdf2(double lam, double h, int steps)
{
    var @out = new List<double> { 0.0 };
    double bad = 0.0;
    for (int k = 1; k <= steps; k++)
    {
        double t = k * h;
        double c = lam * Math.Cos(t);
        if (k == 1)
        {
            @out.Add((@out[0] + h * c) / (1 + h * lam));
        }
        else
        {
            @out.Add((4 * @out[k - 1] - @out[k - 2] + 2 * h * c) / (3 + 2 * h * lam));
        }
        bad += h * -lam * (bad - Math.Cos(t - h));
    }
    return @out;
}
```
