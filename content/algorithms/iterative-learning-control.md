---
name: 反復学習制御
category: 制御・ロボティクス
subcategory: フィードバック制御
complexity: "1 回の動作が O(時間の長さ)"
summary: 同じ動きを何度もくり返しながら、前回のずれを次の動きに足し、回を重ねるほど正確にする。
---

## 概要

工場のロボットは、毎日同じ動きを何万回もくり返す。ふつうの制御では、同じ所で同じずれを毎回起こす。1984 年、有本卓たちは「前回のずれを覚えておき、次の回に先回りで足す」方法を示し、相手の細かい性質を知らなくても正確になることを証明した。

## 仕組み

1. 動きを 1 回行い、時刻ごとのずれを記録する
2. ずれを、次の回の同じ時刻(少し前)の力に足す
3. ずれが十分小さくなるまでくり返す

## 特性・トレードオフ

- **条件**: 毎回同じ所から始め、同じ動きをすること
- **長所**: 相手の性質を正確に知らなくてよい

## 実装例

`learning(30,8)` の結果は `[0.7164,0.1732,0.0499,0.0216,0.0097,0.0045,0.002,0.0009]`(図と同じ入力)。

```python
import math

def learning(steps: int, times: int) -> list[float]:
    goal: list[float] = []
    out: list[float] = []
    for t in range(steps):
        goal.append(math.sin(t * math.pi * 2 / steps) + 0.4 * math.sin(t * math.pi * 6 / steps))
    u = [0.0] * steps
    for k in range(times):
        x = 0.0
        bad = 0.0
        err: list[float] = []
        for t in range(steps):
            x += 0.5 * (u[t] - x)
            err.append(goal[t] - x)
            bad += abs(goal[t] - x) / steps
        for t in range(steps):
            u[t] += 1.2 * err[t]
        out.append(bad)
    return out
```

```typescript
function learning(steps: number, times: number): number[] {
  const goal: number[] = [];
  const out: number[] = [];
  for (let t = 0; t < steps; t++) {
    goal.push(Math.sin(t * Math.PI * 2 / steps) + 0.4 * Math.sin(t * Math.PI * 6 / steps));
  }
  const u = Array<number>(steps).fill(0.0);
  for (let k = 0; k < times; k++) {
    let x = 0.0;
    let bad = 0.0;
    const err: number[] = [];
    for (let t = 0; t < steps; t++) {
      x += 0.5 * (u[t] - x);
      err.push(goal[t] - x);
      bad += Math.abs(goal[t] - x) / steps;
    }
    for (let t = 0; t < steps; t++) {
      u[t] += 1.2 * err[t];
    }
    out.push(bad);
  }
  return out;
}
```

```cpp
#include <cmath>
#include <numbers>
#include <vector>

std::vector<double> learning(int steps, int times) {
    std::vector<double> goal;
    std::vector<double> out;
    for (int t = 0; t < steps; t++) {
        goal.push_back(std::sin(t * std::numbers::pi * 2 / steps) + 0.4 * std::sin(t * std::numbers::pi * 6 / steps));
    }
    std::vector<double> u(steps, 0.0);
    for (int k = 0; k < times; k++) {
        double x = 0.0;
        double bad = 0.0;
        std::vector<double> err;
        for (int t = 0; t < steps; t++) {
            x += 0.5 * (u[t] - x);
            err.push_back(goal[t] - x);
            bad += std::abs(goal[t] - x) / steps;
        }
        for (int t = 0; t < steps; t++) {
            u[t] += 1.2 * err[t];
        }
        out.push_back(bad);
    }
    return out;
}
```

```rust
fn learning(steps: i32, times: i32) -> Vec<f64> {
    let mut goal: Vec<f64> = vec![];
    let mut out: Vec<f64> = vec![];
    for t in 0..steps {
        goal.push((t as f64 * std::f64::consts::PI * 2.0 / steps as f64).sin() + 0.4 * (t as f64 * std::f64::consts::PI * 6.0 / steps as f64).sin());
    }
    let mut u = vec![0.0_f64; steps as usize];
    for k in 0..times {
        let mut x: f64 = 0.0;
        let mut bad: f64 = 0.0;
        let mut err: Vec<f64> = vec![];
        for t in 0..steps {
            x += 0.5 * (u[t as usize] - x);
            err.push(goal[t as usize] - x);
            bad += (goal[t as usize] - x).abs() / steps as f64;
        }
        for t in 0..steps {
            u[t as usize] += 1.2 * err[t as usize];
        }
        out.push(bad);
    }
    out
}
```

```csharp
static List<double> Learning(int steps, int times)
{
    var goal = new List<double>();
    var @out = new List<double>();
    for (int t = 0; t < steps; t++)
    {
        goal.Add(Math.Sin(t * Math.PI * 2 / steps) + 0.4 * Math.Sin(t * Math.PI * 6 / steps));
    }
    List<double> u = Enumerable.Repeat(0.0, steps).ToList();
    for (int k = 0; k < times; k++)
    {
        double x = 0.0;
        double bad = 0.0;
        var err = new List<double>();
        for (int t = 0; t < steps; t++)
        {
            x += 0.5 * (u[t] - x);
            err.Add(goal[t] - x);
            bad += Math.Abs(goal[t] - x) / steps;
        }
        for (int t = 0; t < steps; t++)
        {
            u[t] += 1.2 * err[t];
        }
        @out.Add(bad);
    }
    return @out;
}
```
