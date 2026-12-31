---
name: 円どうしの衝突予測とよけ方(TTC)
category: キャラクターAI・空間AI
subcategory: 群衆・マルチエージェント
complexity: O(人数²)
summary: 「このまま進むと何秒後にぶつかるか」を 2 次方程式で求め、早くぶつかる相手ほど強くよける。
---

## 概要

近づいてから押し合う方法だと、人混みで押し合いへし合いになる。人は、ぶつかりそうな相手を遠くから見つけて、少しだけ向きを変える。2014 年、カラムーザスたちは、本物の歩行の記録から「避ける強さは、距離ではなく衝突までの時間で決まる」ことを見つけた。

## 仕組み

1. 2 人の位置と速さの差から、ぶつかるまでの時間 t を求める
2. t が短いほど強い力を、ぶつかる点の反対向きに加える
3. 目的地への力と足して、少し進む

## 特性・トレードオフ

- **計算量**: 近くの人だけを格子で探すと速い
- **長所**: 遠くから、わずかによける自然な動きになる

## 実装例

`ttcAvoid(24,0.25)` の結果は `1.2923`(図と同じ入力)。

```python
import math

def ttc_avoid(steps: int, dt: float) -> float:
    p = [[0.0, 0.0], [8.0, 0.3]]
    v = [[1.3, 0.0], [-1.3, 0.0]]
    goal = [1.3, -1.3]
    closest = 1e9
    for k in range(steps):
        x = p[1][0] - p[0][0]
        y = p[1][1] - p[0][1]
        vx = v[1][0] - v[0][0]
        vy = v[1][1] - v[0][1]
        a = vx * vx + vy * vy
        b = x * vx + y * vy
        c = x * x + y * y - 1.0
        d = b * b - a * c
        t = 1e9
        if d > 0 and a > 0.001:
            hit = (-b - math.sqrt(d)) / a
            if hit > 0:
                t = hit
        for i in range(2):
            fx = (goal[i] - v[i][0]) * 1.0
            fy = -v[i][1] * 1.0
            if t < 6:
                s = -1.0 if i == 0 else 1.0
                nx = (x + vx * t) * s
                ny = (y + vy * t) * s
                power = min(3.0, 2.0 / (t * t + 0.1))
                fx += nx * power
                fy += ny * power
            v[i][0] += fx * dt
            v[i][1] += fy * dt
        for i in range(2):
            p[i][0] += v[i][0] * dt
            p[i][1] += v[i][1] * dt
        closest = min(closest, math.hypot(p[1][0] - p[0][0], p[1][1] - p[0][1]))
    return closest
```

```typescript
function ttcAvoid(steps: number, dt: number): number {
  const p = [[0.0, 0.0], [8.0, 0.3]];
  const v = [[1.3, 0.0], [-1.3, 0.0]];
  const goal = [1.3, -1.3];
  let closest = 1e9;
  for (let k = 0; k < steps; k++) {
    const x = p[1][0] - p[0][0];
    const y = p[1][1] - p[0][1];
    const vx = v[1][0] - v[0][0];
    const vy = v[1][1] - v[0][1];
    const a = vx * vx + vy * vy;
    const b = x * vx + y * vy;
    const c = x * x + y * y - 1.0;
    const d = b * b - a * c;
    let t = 1e9;
    if (d > 0 && a > 0.001) {
      const hit = (-b - Math.sqrt(d)) / a;
      if (hit > 0) {
        t = hit;
      }
    }
    for (let i = 0; i < 2; i++) {
      let fx = (goal[i] - v[i][0]) * 1.0;
      let fy = -v[i][1] * 1.0;
      if (t < 6) {
        const s = i === 0 ? -1.0 : 1.0;
        const nx = (x + vx * t) * s;
        const ny = (y + vy * t) * s;
        const power = Math.min(3.0, 2.0 / (t * t + 0.1));
        fx += nx * power;
        fy += ny * power;
      }
      v[i][0] += fx * dt;
      v[i][1] += fy * dt;
    }
    for (let i = 0; i < 2; i++) {
      p[i][0] += v[i][0] * dt;
      p[i][1] += v[i][1] * dt;
    }
    closest = Math.min(closest, Math.hypot(p[1][0] - p[0][0], p[1][1] - p[0][1]));
  }
  return closest;
}
```

```cpp
#include <algorithm>
#include <cmath>
#include <vector>

double ttcAvoid(int steps, double dt) {
    std::vector<std::vector<double>> p = {std::vector<double>{0.0, 0.0}, std::vector<double>{8.0, 0.3}};
    std::vector<std::vector<double>> v = {std::vector<double>{1.3, 0.0}, std::vector<double>{-1.3, 0.0}};
    std::vector<double> goal = {1.3, -1.3};
    double closest = 1e9;
    for (int k = 0; k < steps; k++) {
        double x = p[1][0] - p[0][0];
        double y = p[1][1] - p[0][1];
        double vx = v[1][0] - v[0][0];
        double vy = v[1][1] - v[0][1];
        double a = vx * vx + vy * vy;
        double b = x * vx + y * vy;
        double c = x * x + y * y - 1.0;
        double d = b * b - a * c;
        double t = 1e9;
        if (d > 0 && a > 0.001) {
            double hit = (-b - std::sqrt(d)) / a;
            if (hit > 0) {
                t = hit;
            }
        }
        for (int i = 0; i < 2; i++) {
            double fx = (goal[i] - v[i][0]) * 1.0;
            double fy = -v[i][1] * 1.0;
            if (t < 6) {
                double s = i == 0 ? -1.0 : 1.0;
                double nx = (x + vx * t) * s;
                double ny = (y + vy * t) * s;
                double power = std::min(3.0, 2.0 / (t * t + 0.1));
                fx += nx * power;
                fy += ny * power;
            }
            v[i][0] += fx * dt;
            v[i][1] += fy * dt;
        }
        for (int i = 0; i < 2; i++) {
            p[i][0] += v[i][0] * dt;
            p[i][1] += v[i][1] * dt;
        }
        closest = std::min(closest, std::hypot(p[1][0] - p[0][0], p[1][1] - p[0][1]));
    }
    return closest;
}
```

```rust
fn ttc_avoid(steps: i32, dt: f64) -> f64 {
    let mut p: Vec<Vec<f64>> = vec![vec![0.0, 0.0], vec![8.0, 0.3]];
    let mut v: Vec<Vec<f64>> = vec![vec![1.3, 0.0], vec![-1.3, 0.0]];
    let goal = vec![1.3, -1.3];
    let mut closest: f64 = 1e9;
    for k in 0..steps {
        let x = p[1][0] - p[0][0];
        let y = p[1][1] - p[0][1];
        let vx = v[1][0] - v[0][0];
        let vy = v[1][1] - v[0][1];
        let a = vx * vx + vy * vy;
        let b = x * vx + y * vy;
        let c = x * x + y * y - 1.0;
        let d = b * b - a * c;
        let mut t: f64 = 1e9;
        if d > 0.0 && a > 0.001 {
            let hit = (-b - d.sqrt()) / a;
            if hit > 0.0 {
                t = hit;
            }
        }
        for i in 0..2 {
            let mut fx = (goal[i as usize] - v[i as usize][0]) * 1.0;
            let mut fy = -v[i as usize][1] * 1.0;
            if t < 6.0 {
                let s = if i == 0 { -1.0 } else { 1.0 };
                let nx = (x + vx * t) * s;
                let ny = (y + vy * t) * s;
                let power = 3.0_f64.min(2.0 / (t * t + 0.1));
                fx += nx * power;
                fy += ny * power;
            }
            v[i as usize][0] += fx * dt;
            v[i as usize][1] += fy * dt;
        }
        for i in 0..2 {
            p[i as usize][0] += v[i as usize][0] * dt;
            p[i as usize][1] += v[i as usize][1] * dt;
        }
        closest = closest.min((p[1][0] - p[0][0]).hypot(p[1][1] - p[0][1]));
    }
    closest
}
```

```csharp
static double TtcAvoid(int steps, double dt)
{
    var p = new List<List<double>> { new List<double> { 0.0, 0.0 }, new List<double> { 8.0, 0.3 } };
    var v = new List<List<double>> { new List<double> { 1.3, 0.0 }, new List<double> { -1.3, 0.0 } };
    var goal = new List<double> { 1.3, -1.3 };
    double closest = 1e9;
    for (int k = 0; k < steps; k++)
    {
        double x = p[1][0] - p[0][0];
        double y = p[1][1] - p[0][1];
        double vx = v[1][0] - v[0][0];
        double vy = v[1][1] - v[0][1];
        double a = vx * vx + vy * vy;
        double b = x * vx + y * vy;
        double c = x * x + y * y - 1.0;
        double d = b * b - a * c;
        double t = 1e9;
        if (d > 0 && a > 0.001)
        {
            double hit = (-b - Math.Sqrt(d)) / a;
            if (hit > 0)
            {
                t = hit;
            }
        }
        for (int i = 0; i < 2; i++)
        {
            double fx = (goal[i] - v[i][0]) * 1.0;
            double fy = -v[i][1] * 1.0;
            if (t < 6)
            {
                double s = i == 0 ? -1.0 : 1.0;
                double nx = (x + vx * t) * s;
                double ny = (y + vy * t) * s;
                double power = Math.Min(3.0, 2.0 / (t * t + 0.1));
                fx += nx * power;
                fy += ny * power;
            }
            v[i][0] += fx * dt;
            v[i][1] += fy * dt;
        }
        for (int i = 0; i < 2; i++)
        {
            p[i][0] += v[i][0] * dt;
            p[i][1] += v[i][1] * dt;
        }
        closest = Math.Min(closest, Math.Sqrt((p[1][0] - p[0][0]) * (p[1][0] - p[0][0]) + (p[1][1] - p[0][1]) * (p[1][1] - p[0][1])));
    }
    return closest;
}
```
