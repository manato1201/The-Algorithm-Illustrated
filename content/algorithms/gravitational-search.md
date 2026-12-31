---
name: 重力探索法
category: シミュレーション・群知能
subcategory: 群知能最適化
complexity: "1 回が O(数²)"
summary: 良い点ほど重い星とみなし、重い星が周りを引き寄せる力で、全体を良い所へ集める。
---

## 概要

2009 年、ラシェディたちは、万有引力の考えを探索に使った。だれが何番目に良かったかを覚えず、いまの「重さ」だけで動きが決まる。初めは引く力を強くして広く動き、だんだん弱めて落ち着かせる。物理のまねだが、力の式は探しやすいように少し変えてある。

## 仕組み

1. 点の良さから、それぞれの重さを決める
2. 重い点ほど強く、ほかの点を引く
3. 引く力の強さを、時間とともに弱める

## 特性・トレードオフ

- **計算量**: 全部の組を見るので O(数²)
- **弱点**: 早く集まりすぎると、そこから動けない

## 実装例

`gravity(9,34,6)` の結果は `0`(図と同じ入力)。

```python
import math

def gravity(n: int, steps: int, seed: int) -> float:
    p: list[list[float]] = []
    v: list[list[float]] = []
    s = seed
    best = 1e9
    for i in range(n):
        s = s * 16807 % 2147483647
        x = s / 2147483647 * 8 - 4
        s = s * 16807 % 2147483647
        p.append([x, s / 2147483647 * 8 - 4])
        v.append([0.0, 0.0])
    for t in range(steps):
        cost: list[float] = []
        low = 1e9
        high = -1.0
        for x, y in p:
            c = (x - 1.2) * (x - 1.2) + (y + 0.8) * (y + 0.8)
            cost.append(c)
            low = min(low, c)
            high = max(high, c)
        best = min(best, low)
        mass: list[float] = []
        pull = 0.5 * math.exp(-3.0 * t / steps)
        total = 0.0
        for c in cost:
            mass.append((high - c + 0.001) / (high - low + 0.001))
            total += mass[len(mass) - 1]
        for i in range(n):
            ax = 0.0
            ay = 0.0
            for j in range(n):
                if i == j:
                    continue
                dx = p[j][0] - p[i][0]
                dy = p[j][1] - p[i][1]
                d = math.hypot(dx, dy) + 0.1
                s = s * 16807 % 2147483647
                w = s / 2147483647 * pull * mass[j] * n / total / d
                ax += w * dx
                ay += w * dy
            v[i][0] = v[i][0] * 0.5 + ax
            v[i][1] = v[i][1] * 0.5 + ay
        for i in range(n):
            p[i][0] += v[i][0]
            p[i][1] += v[i][1]
    return best
```

```typescript
function gravity(n: number, steps: number, seed: number): number {
  const p: number[][] = [];
  const v: number[][] = [];
  let s = seed;
  let best = 1e9;
  for (let i = 0; i < n; i++) {
    s = (s * 16807) % 2147483647;
    const x = s / 2147483647 * 8 - 4;
    s = (s * 16807) % 2147483647;
    p.push([x, s / 2147483647 * 8 - 4]);
    v.push([0.0, 0.0]);
  }
  for (let t = 0; t < steps; t++) {
    const cost: number[] = [];
    let low = 1e9;
    let high = -1.0;
    for (const [x, y] of p) {
      const c = (x - 1.2) * (x - 1.2) + (y + 0.8) * (y + 0.8);
      cost.push(c);
      low = Math.min(low, c);
      high = Math.max(high, c);
    }
    best = Math.min(best, low);
    const mass: number[] = [];
    const pull = 0.5 * Math.exp(-3.0 * t / steps);
    let total = 0.0;
    for (const c of cost) {
      mass.push((high - c + 0.001) / (high - low + 0.001));
      total += mass[mass.length - 1];
    }
    for (let i = 0; i < n; i++) {
      let ax = 0.0;
      let ay = 0.0;
      for (let j = 0; j < n; j++) {
        if (i === j) {
          continue;
        }
        const dx = p[j][0] - p[i][0];
        const dy = p[j][1] - p[i][1];
        const d = Math.hypot(dx, dy) + 0.1;
        s = (s * 16807) % 2147483647;
        const w = s / 2147483647 * pull * mass[j] * n / total / d;
        ax += w * dx;
        ay += w * dy;
      }
      v[i][0] = v[i][0] * 0.5 + ax;
      v[i][1] = v[i][1] * 0.5 + ay;
    }
    for (let i = 0; i < n; i++) {
      p[i][0] += v[i][0];
      p[i][1] += v[i][1];
    }
  }
  return best;
}
```

```cpp
#include <algorithm>
#include <cmath>
#include <vector>

double gravity(long long n, long long steps, long long seed) {
    std::vector<std::vector<double>> p;
    std::vector<std::vector<double>> v;
    long long s = seed;
    double best = 1e9;
    for (long long i = 0; i < n; i++) {
        s = s * 16807 % 2147483647;
        double x = s / 2147483647.0 * 8 - 4;
        s = s * 16807 % 2147483647;
        p.push_back(std::vector<double>{x, s / 2147483647.0 * 8 - 4});
        v.push_back(std::vector<double>{0.0, 0.0});
    }
    for (long long t = 0; t < steps; t++) {
        std::vector<double> cost;
        double low = 1e9;
        double high = -1.0;
        for (const auto& item : p) {
            double x = item[0], y = item[1];
            double c = (x - 1.2) * (x - 1.2) + (y + 0.8) * (y + 0.8);
            cost.push_back(c);
            low = std::min<double>(low, c);
            high = std::max<double>(high, c);
        }
        best = std::min<double>(best, low);
        std::vector<double> mass;
        double pull = 0.5 * std::exp(-3.0 * t / steps);
        double total = 0.0;
        for (double c : cost) {
            mass.push_back((high - c + 0.001) / (high - low + 0.001));
            total += mass[(long long)mass.size() - 1];
        }
        for (long long i = 0; i < n; i++) {
            double ax = 0.0;
            double ay = 0.0;
            for (long long j = 0; j < n; j++) {
                if (i == j) {
                    continue;
                }
                double dx = p[j][0] - p[i][0];
                double dy = p[j][1] - p[i][1];
                double d = std::hypot(dx, dy) + 0.1;
                s = s * 16807 % 2147483647;
                double w = s / 2147483647.0 * pull * mass[j] * n / total / d;
                ax += w * dx;
                ay += w * dy;
            }
            v[i][0] = v[i][0] * 0.5 + ax;
            v[i][1] = v[i][1] * 0.5 + ay;
        }
        for (long long i = 0; i < n; i++) {
            p[i][0] += v[i][0];
            p[i][1] += v[i][1];
        }
    }
    return best;
}
```

```rust
fn gravity(n: i64, steps: i64, seed: i64) -> f64 {
    let mut p: Vec<Vec<f64>> = vec![];
    let mut v: Vec<Vec<f64>> = vec![];
    let mut s = seed;
    let mut best: f64 = 1e9;
    for i in 0..n {
        s = s * 16807 % 2147483647;
        let x = s as f64 / 2147483647.0 * 8.0 - 4.0;
        s = s * 16807 % 2147483647;
        p.push(vec![x, s as f64 / 2147483647.0 * 8.0 - 4.0]);
        v.push(vec![0.0, 0.0]);
    }
    for t in 0..steps {
        let mut cost: Vec<f64> = vec![];
        let mut low: f64 = 1e9;
        let mut high: f64 = -1.0;
        for item in &p {
            let (x, y) = (item[0], item[1]);
            let c = (x - 1.2) * (x - 1.2) + (y + 0.8) * (y + 0.8);
            cost.push(c);
            low = low.min(c);
            high = high.max(c);
        }
        best = best.min(low);
        let mut mass: Vec<f64> = vec![];
        let pull = 0.5 * (-3.0 * t as f64 / steps as f64).exp();
        let mut total: f64 = 0.0;
        for &c in &cost {
            mass.push((high - c + 0.001) / (high - low + 0.001));
            total += mass[(mass.len() as i64 - 1) as usize];
        }
        for i in 0..n {
            let mut ax: f64 = 0.0;
            let mut ay: f64 = 0.0;
            for j in 0..n {
                if i == j {
                    continue;
                }
                let dx = p[j as usize][0] - p[i as usize][0];
                let dy = p[j as usize][1] - p[i as usize][1];
                let d = dx.hypot(dy) + 0.1;
                s = s * 16807 % 2147483647;
                let w = s as f64 / 2147483647.0 * pull * mass[j as usize] * n as f64 / total / d;
                ax += w * dx;
                ay += w * dy;
            }
            v[i as usize][0] = v[i as usize][0] * 0.5 + ax;
            v[i as usize][1] = v[i as usize][1] * 0.5 + ay;
        }
        for i in 0..n {
            p[i as usize][0] += v[i as usize][0];
            p[i as usize][1] += v[i as usize][1];
        }
    }
    best
}
```

```csharp
static double Gravity(long n, long steps, long seed)
{
    var p = new List<List<double>>();
    var v = new List<List<double>>();
    long s = seed;
    double best = 1e9;
    for (long i = 0; i < n; i++)
    {
        s = s * 16807 % 2147483647;
        double x = s / 2147483647.0 * 8 - 4;
        s = s * 16807 % 2147483647;
        p.Add(new List<double> { x, s / 2147483647.0 * 8 - 4 });
        v.Add(new List<double> { 0.0, 0.0 });
    }
    for (long t = 0; t < steps; t++)
    {
        var cost = new List<double>();
        double low = 1e9;
        double high = -1.0;
        foreach (var item in p)
        {
            double x = item[0], y = item[1];
            double c = (x - 1.2) * (x - 1.2) + (y + 0.8) * (y + 0.8);
            cost.Add(c);
            low = Math.Min(low, c);
            high = Math.Max(high, c);
        }
        best = Math.Min(best, low);
        var mass = new List<double>();
        double pull = 0.5 * Math.Exp(-3.0 * t / steps);
        double total = 0.0;
        foreach (double c in cost)
        {
            mass.Add((high - c + 0.001) / (high - low + 0.001));
            total += mass[(int)(mass.Count - 1)];
        }
        for (long i = 0; i < n; i++)
        {
            double ax = 0.0;
            double ay = 0.0;
            for (long j = 0; j < n; j++)
            {
                if (i == j)
                {
                    continue;
                }
                double dx = p[(int)j][0] - p[(int)i][0];
                double dy = p[(int)j][1] - p[(int)i][1];
                double d = Math.Sqrt(dx * dx + dy * dy) + 0.1;
                s = s * 16807 % 2147483647;
                double w = s / 2147483647.0 * pull * mass[(int)j] * n / total / d;
                ax += w * dx;
                ay += w * dy;
            }
            v[(int)i][0] = v[(int)i][0] * 0.5 + ax;
            v[(int)i][1] = v[(int)i][1] * 0.5 + ay;
        }
        for (long i = 0; i < n; i++)
        {
            p[(int)i][0] += v[(int)i][0];
            p[(int)i][1] += v[(int)i][1];
        }
    }
    return best;
}
```
