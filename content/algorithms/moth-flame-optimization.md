---
name: ガと炎の最適化
category: シミュレーション・群知能
subcategory: 群知能最適化
complexity: "1 回が O(数 log 数)"
summary: それぞれが、これまでの良い点(炎)のまわりを、らせんを描いて飛び、炎の数を減らしながら集まる。
---

## 概要

ガは月との角度を保ってまっすぐ飛ぶが、近い灯りに同じことをすると、らせんを描いて落ちていく。2015 年、ミルジャリリは、この動きを探索にした。らせんの式は、炎の向こう側にも回りこむので、近くを細かく、時には遠くも調べられる。

## 仕組み

1. これまでの良い点を、炎として並べる
2. i 番目のガは、i 番目の炎のまわりを、らせんで動く
3. 炎の数を減らし、最後は 1 つに集まる

## 特性・トレードオフ

- **式**: 距離 × e^t × cos(2πt) + 炎
- **調整**: t の範囲を狭めると、だんだん炎の近くだけを調べる

## 実装例

`mothFlame(10,24,7)` の結果は `0`(図と同じ入力)。

```python
import math

def cost(x: float, y: float) -> float:
    return (x - 1.2) * (x - 1.2) + (y + 0.8) * (y + 0.8)


def moth_flame(n: int, rounds: int, seed: int) -> float:
    p: list[list[float]] = []
    flame: list[list[float]] = []
    s = seed
    for i in range(n):
        s = s * 16807 % 2147483647
        x = s / 2147483647 * 8 - 4
        s = s * 16807 % 2147483647
        p.append([x, s / 2147483647 * 8 - 4])
    for t in range(rounds):
        all: list[list[float]] = []
        for q in flame:
            all.append([q[0], q[1]])
        for q in p:
            all.append([q[0], q[1]])
        all.sort(key=lambda q: (q[0] - 1.2) * (q[0] - 1.2) + (q[1] + 0.8) * (q[1] + 0.8))
        flame = all[0:n]
        many = max(1, n - t * (n - 1) // (rounds - 1))
        low = -1 - t / rounds
        for i in range(n):
            to = flame[min(i, many - 1)]
            for k in range(2):
                s = s * 16807 % 2147483647
                u = low + (1 - low) * (s / 2147483647)
                d = abs(to[k] - p[i][k])
                p[i][k] = max(-4.0, min(4.0, d * math.exp(u) * math.cos(2 * math.pi * u) + to[k]))
    return cost(flame[0][0], flame[0][1])
```

```typescript
function cost(x: number, y: number): number {
  return (x - 1.2) * (x - 1.2) + (y + 0.8) * (y + 0.8);
}

function mothFlame(n: number, rounds: number, seed: number): number {
  const p: number[][] = [];
  let flame: number[][] = [];
  let s = seed;
  for (let i = 0; i < n; i++) {
    s = (s * 16807) % 2147483647;
    const x = s / 2147483647 * 8 - 4;
    s = (s * 16807) % 2147483647;
    p.push([x, s / 2147483647 * 8 - 4]);
  }
  for (let t = 0; t < rounds; t++) {
    const all: number[][] = [];
    for (const q of flame) {
      all.push([q[0], q[1]]);
    }
    for (const q of p) {
      all.push([q[0], q[1]]);
    }
    all.sort((x, y) => (x[0] - 1.2) * (x[0] - 1.2) + (x[1] + 0.8) * (x[1] + 0.8) - ((y[0] - 1.2) * (y[0] - 1.2) + (y[1] + 0.8) * (y[1] + 0.8)));
    flame = all.slice(0, n);
    const many = Math.max(1, n - Math.floor(t * (n - 1) / (rounds - 1)));
    const low = -1 - t / rounds;
    for (let i = 0; i < n; i++) {
      const to = flame[Math.min(i, many - 1)];
      for (let k = 0; k < 2; k++) {
        s = (s * 16807) % 2147483647;
        const u = low + (1 - low) * (s / 2147483647);
        const d = Math.abs(to[k] - p[i][k]);
        p[i][k] = Math.max(-4.0, Math.min(4.0, d * Math.exp(u) * Math.cos(2 * Math.PI * u) + to[k]));
      }
    }
  }
  return cost(flame[0][0], flame[0][1]);
}
```

```cpp
#include <algorithm>
#include <cmath>
#include <numbers>
#include <vector>

double cost(double x, double y) {
    return (x - 1.2) * (x - 1.2) + (y + 0.8) * (y + 0.8);
}

double mothFlame(long long n, long long rounds, long long seed) {
    std::vector<std::vector<double>> p;
    std::vector<std::vector<double>> flame;
    long long s = seed;
    for (long long i = 0; i < n; i++) {
        s = s * 16807 % 2147483647;
        double x = s / 2147483647.0 * 8 - 4;
        s = s * 16807 % 2147483647;
        p.push_back(std::vector<double>{x, s / 2147483647.0 * 8 - 4});
    }
    for (long long t = 0; t < rounds; t++) {
        std::vector<std::vector<double>> all;
        for (const std::vector<double>& q : flame) {
            all.push_back(std::vector<double>{q[0], q[1]});
        }
        for (const std::vector<double>& q : p) {
            all.push_back(std::vector<double>{q[0], q[1]});
        }
        std::stable_sort(all.begin(), all.end(), [&](const auto& x, const auto& y) { return (x[0] - 1.2) * (x[0] - 1.2) + (x[1] + 0.8) * (x[1] + 0.8) < (y[0] - 1.2) * (y[0] - 1.2) + (y[1] + 0.8) * (y[1] + 0.8); });
        flame = std::vector<std::vector<double>>(all.begin() + 0, all.begin() + n);
        long long many = std::max<long long>(1, n - t * (n - 1) / (rounds - 1));
        double low = -1 - (double)t / rounds;
        for (long long i = 0; i < n; i++) {
            std::vector<double> to = flame[std::min<long long>(i, many - 1)];
            for (long long k = 0; k < 2; k++) {
                s = s * 16807 % 2147483647;
                double u = low + (1 - low) * (s / 2147483647.0);
                double d = std::abs(to[k] - p[i][k]);
                p[i][k] = std::max<double>(-4.0, std::min<double>(4.0, d * std::exp(u) * std::cos(2 * std::numbers::pi * u) + to[k]));
            }
        }
    }
    return cost(flame[0][0], flame[0][1]);
}
```

```rust
fn cost(x: f64, y: f64) -> f64 {
    (x - 1.2) * (x - 1.2) + (y + 0.8) * (y + 0.8)
}

fn moth_flame(n: i64, rounds: i64, seed: i64) -> f64 {
    let mut p: Vec<Vec<f64>> = vec![];
    let mut flame: Vec<Vec<f64>> = vec![];
    let mut s = seed;
    for i in 0..n {
        s = s * 16807 % 2147483647;
        let x = s as f64 / 2147483647.0 * 8.0 - 4.0;
        s = s * 16807 % 2147483647;
        p.push(vec![x, s as f64 / 2147483647.0 * 8.0 - 4.0]);
    }
    for t in 0..rounds {
        let mut all: Vec<Vec<f64>> = vec![];
        for q in &flame {
            all.push(vec![q[0], q[1]]);
        }
        for q in &p {
            all.push(vec![q[0], q[1]]);
        }
        all.sort_by(|x, y| ((x[0] - 1.2) * (x[0] - 1.2) + (x[1] + 0.8) * (x[1] + 0.8)).partial_cmp(&((y[0] - 1.2) * (y[0] - 1.2) + (y[1] + 0.8) * (y[1] + 0.8))).unwrap());
        flame = all[0..n as usize].to_vec();
        let many = 1_i64.max(n - t * (n - 1) / (rounds - 1));
        let low = -1.0 - t as f64 / rounds as f64;
        for i in 0..n {
            let to = flame[i.min(many - 1) as usize].clone();
            for k in 0..2 {
                s = s * 16807 % 2147483647;
                let u = low + (1.0 - low) * (s as f64 / 2147483647.0);
                let d = (to[k as usize] - p[i as usize][k as usize]).abs();
                p[i as usize][k as usize] = (-4.0_f64).max(4.0_f64.min(d * u.exp() * (2.0 * std::f64::consts::PI * u).cos() + to[k as usize]));
            }
        }
    }
    cost(flame[0][0], flame[0][1])
}
```

```csharp
static double Cost(double x, double y)
{
    return (x - 1.2) * (x - 1.2) + (y + 0.8) * (y + 0.8);
}

static double MothFlame(long n, long rounds, long seed)
{
    var p = new List<List<double>>();
    var flame = new List<List<double>>();
    long s = seed;
    for (long i = 0; i < n; i++)
    {
        s = s * 16807 % 2147483647;
        double x = s / 2147483647.0 * 8 - 4;
        s = s * 16807 % 2147483647;
        p.Add(new List<double> { x, s / 2147483647.0 * 8 - 4 });
    }
    for (long t = 0; t < rounds; t++)
    {
        var all = new List<List<double>>();
        foreach (List<double> q in flame)
        {
            all.Add(new List<double> { q[0], q[1] });
        }
        foreach (List<double> q in p)
        {
            all.Add(new List<double> { q[0], q[1] });
        }
        all = all.OrderBy(q => (q[0] - 1.2) * (q[0] - 1.2) + (q[1] + 0.8) * (q[1] + 0.8)).ToList();
        flame = all.GetRange(0, (int)(n - 0));
        long many = Math.Max(1, n - t * (n - 1) / (rounds - 1));
        double low = -1 - (double)t / rounds;
        for (long i = 0; i < n; i++)
        {
            List<double> to = flame[(int)Math.Min(i, many - 1)];
            for (long k = 0; k < 2; k++)
            {
                s = s * 16807 % 2147483647;
                double u = low + (1 - low) * (s / 2147483647.0);
                double d = Math.Abs(to[(int)k] - p[(int)i][(int)k]);
                p[(int)i][(int)k] = Math.Max(-4.0, Math.Min(4.0, d * Math.Exp(u) * Math.Cos(2 * Math.PI * u) + to[(int)k]));
            }
        }
    }
    return Cost(flame[0][0], flame[0][1]);
}
```
