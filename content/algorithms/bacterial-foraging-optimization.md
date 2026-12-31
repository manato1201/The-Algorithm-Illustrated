---
name: 細菌の採餌最適化
category: シミュレーション・群知能
subcategory: 群知能最適化
complexity: "1 回が O(数 × 泳ぐ歩数)"
summary: 「向きを変えて、良くなる間だけ泳ぐ」動きをくり返し、よく食べた半分だけが 2 つに分かれて増える。
---

## 概要

大腸菌は目も地図も持たないが、濃い方へ進む間は泳ぎ続け、薄くなると向きを変えるだけで、えさにたどり着く。2002 年、パッシーノは、この動きと増え方を探索の手順にした。傾きを計算せず、「前より良いか」だけで進むのが特徴。

## 仕組み

1. でたらめな向きに 1 歩動く
2. 良くなる間は、同じ向きに泳ぎ続ける(数歩まで)
3. 何回かごとに、成績の悪い半分を、良い半分の写しに替える

## 特性・トレードオフ

- **長所**: 値がざわついていても、大きく崩れない
- **弱点**: 泳ぐ歩幅の選び方で、速さが大きく変わる

## 実装例

`bacteria(8,20,5)` の結果は `0.0015`(図と同じ入力)。

```python
import math

def cost(x: float, y: float) -> float:
    return (x - 1.2) * (x - 1.2) + (y + 0.8) * (y + 0.8)


def bacteria(n: int, rounds: int, seed: int) -> float:
    p: list[list[float]] = []
    s = seed
    best = 1e9
    for i in range(n):
        s = s * 16807 % 2147483647
        x = s / 2147483647 * 8 - 4
        s = s * 16807 % 2147483647
        p.append([x, s / 2147483647 * 8 - 4])
    food = [0.0] * n
    for t in range(1, rounds + 1):
        for i in range(n):
            s = s * 16807 % 2147483647
            a = s / 2147483647 * 2 * math.pi
            dx = 0.35 * math.cos(a)
            dy = 0.35 * math.sin(a)
            for k in range(5):
                x = p[i][0] + dx
                y = p[i][1] + dy
                if cost(x, y) >= cost(p[i][0], p[i][1]):
                    break
                p[i] = [x, y]
            food[i] += cost(p[i][0], p[i][1])
            best = min(best, cost(p[i][0], p[i][1]))
        if t % 6 == 0:
            order = list(range(n))
            order.sort(key=lambda i: food[i])
            half = n // 2
            for k in range(half):
                p[order[k + half]] = [p[order[k]][0], p[order[k]][1]]
            for i in range(n):
                food[i] = 0
    return best
```

```typescript
function cost(x: number, y: number): number {
  return (x - 1.2) * (x - 1.2) + (y + 0.8) * (y + 0.8);
}

function bacteria(n: number, rounds: number, seed: number): number {
  const p: number[][] = [];
  let s = seed;
  let best = 1e9;
  for (let i = 0; i < n; i++) {
    s = (s * 16807) % 2147483647;
    const x = s / 2147483647 * 8 - 4;
    s = (s * 16807) % 2147483647;
    p.push([x, s / 2147483647 * 8 - 4]);
  }
  const food = Array<number>(n).fill(0.0);
  for (let t = 1; t <= rounds; t++) {
    for (let i = 0; i < n; i++) {
      s = (s * 16807) % 2147483647;
      const a = s / 2147483647 * 2 * Math.PI;
      const dx = 0.35 * Math.cos(a);
      const dy = 0.35 * Math.sin(a);
      for (let k = 0; k < 5; k++) {
        const x = p[i][0] + dx;
        const y = p[i][1] + dy;
        if (cost(x, y) >= cost(p[i][0], p[i][1])) {
          break;
        }
        p[i] = [x, y];
      }
      food[i] += cost(p[i][0], p[i][1]);
      best = Math.min(best, cost(p[i][0], p[i][1]));
    }
    if (t % 6 === 0) {
      const order = Array.from({ length: n }, (_, i) => i);
      order.sort((x, y) => food[x] - food[y]);
      const half = Math.floor(n / 2);
      for (let k = 0; k < half; k++) {
        p[order[k + half]] = [p[order[k]][0], p[order[k]][1]];
      }
      for (let i = 0; i < n; i++) {
        food[i] = 0;
      }
    }
  }
  return best;
}
```

```cpp
#include <algorithm>
#include <cmath>
#include <numbers>
#include <numeric>
#include <vector>

// 0, 1, …, n-1
std::vector<long long> range(long long n) {
    std::vector<long long> v(n);
    std::iota(v.begin(), v.end(), 0);
    return v;
}

double cost(double x, double y) {
    return (x - 1.2) * (x - 1.2) + (y + 0.8) * (y + 0.8);
}

double bacteria(long long n, long long rounds, long long seed) {
    std::vector<std::vector<double>> p;
    long long s = seed;
    double best = 1e9;
    for (long long i = 0; i < n; i++) {
        s = s * 16807 % 2147483647;
        double x = s / 2147483647.0 * 8 - 4;
        s = s * 16807 % 2147483647;
        p.push_back(std::vector<double>{x, s / 2147483647.0 * 8 - 4});
    }
    std::vector<double> food(n, 0.0);
    for (long long t = 1; t <= rounds; t++) {
        for (long long i = 0; i < n; i++) {
            s = s * 16807 % 2147483647;
            double a = s / 2147483647.0 * 2 * std::numbers::pi;
            double dx = 0.35 * std::cos(a);
            double dy = 0.35 * std::sin(a);
            for (long long k = 0; k < 5; k++) {
                double x = p[i][0] + dx;
                double y = p[i][1] + dy;
                if (cost(x, y) >= cost(p[i][0], p[i][1])) {
                    break;
                }
                p[i] = std::vector<double>{x, y};
            }
            food[i] += cost(p[i][0], p[i][1]);
            best = std::min<double>(best, cost(p[i][0], p[i][1]));
        }
        if (t % 6 == 0) {
            std::vector<long long> order = range(n);
            std::stable_sort(order.begin(), order.end(), [&](const auto& x, const auto& y) { return food[x] < food[y]; });
            long long half = n / 2;
            for (long long k = 0; k < half; k++) {
                p[order[k + half]] = std::vector<double>{p[order[k]][0], p[order[k]][1]};
            }
            for (long long i = 0; i < n; i++) {
                food[i] = 0.0;
            }
        }
    }
    return best;
}
```

```rust
fn cost(x: f64, y: f64) -> f64 {
    (x - 1.2) * (x - 1.2) + (y + 0.8) * (y + 0.8)
}

fn bacteria(n: i64, rounds: i64, seed: i64) -> f64 {
    let mut p: Vec<Vec<f64>> = vec![];
    let mut s = seed;
    let mut best: f64 = 1e9;
    for i in 0..n {
        s = s * 16807 % 2147483647;
        let x = s as f64 / 2147483647.0 * 8.0 - 4.0;
        s = s * 16807 % 2147483647;
        p.push(vec![x, s as f64 / 2147483647.0 * 8.0 - 4.0]);
    }
    let mut food = vec![0.0_f64; n as usize];
    for t in 1..=rounds {
        for i in 0..n {
            s = s * 16807 % 2147483647;
            let a = s as f64 / 2147483647.0 * 2.0 * std::f64::consts::PI;
            let dx = 0.35 * a.cos();
            let dy = 0.35 * a.sin();
            for k in 0..5 {
                let x = p[i as usize][0] + dx;
                let y = p[i as usize][1] + dy;
                if cost(x, y) >= cost(p[i as usize][0], p[i as usize][1]) {
                    break;
                }
                p[i as usize] = vec![x, y];
            }
            food[i as usize] += cost(p[i as usize][0], p[i as usize][1]);
            best = best.min(cost(p[i as usize][0], p[i as usize][1]));
        }
        if t % 6 == 0 {
            let mut order = (0..n).collect::<Vec<i64>>();
            order.sort_by(|&x, &y| food[x as usize].partial_cmp(&food[y as usize]).unwrap());
            let half = n / 2;
            for k in 0..half {
                p[order[(k + half) as usize] as usize] = vec![p[order[k as usize] as usize][0], p[order[k as usize] as usize][1]];
            }
            for i in 0..n {
                food[i as usize] = 0.0;
            }
        }
    }
    best
}
```

```csharp
static double Cost(double x, double y)
{
    return (x - 1.2) * (x - 1.2) + (y + 0.8) * (y + 0.8);
}

static double Bacteria(long n, long rounds, long seed)
{
    var p = new List<List<double>>();
    long s = seed;
    double best = 1e9;
    for (long i = 0; i < n; i++)
    {
        s = s * 16807 % 2147483647;
        double x = s / 2147483647.0 * 8 - 4;
        s = s * 16807 % 2147483647;
        p.Add(new List<double> { x, s / 2147483647.0 * 8 - 4 });
    }
    List<double> food = Enumerable.Repeat(0.0, (int)n).ToList();
    for (long t = 1; t <= rounds; t++)
    {
        for (long i = 0; i < n; i++)
        {
            s = s * 16807 % 2147483647;
            double a = s / 2147483647.0 * 2 * Math.PI;
            double dx = 0.35 * Math.Cos(a);
            double dy = 0.35 * Math.Sin(a);
            for (long k = 0; k < 5; k++)
            {
                double x = p[(int)i][0] + dx;
                double y = p[(int)i][1] + dy;
                if (Cost(x, y) >= Cost(p[(int)i][0], p[(int)i][1]))
                {
                    break;
                }
                p[(int)i] = new List<double> { x, y };
            }
            food[(int)i] += Cost(p[(int)i][0], p[(int)i][1]);
            best = Math.Min(best, Cost(p[(int)i][0], p[(int)i][1]));
        }
        if (t % 6 == 0)
        {
            List<long> order = Enumerable.Range(0, (int)n).Select(i => (long)i).ToList();
            order = order.OrderBy(i => food[(int)i]).ToList();
            long half = n / 2;
            for (long k = 0; k < half; k++)
            {
                p[(int)order[(int)(k + half)]] = new List<double> { p[(int)order[(int)k]][0], p[(int)order[(int)k]][1] };
            }
            for (long i = 0; i < n; i++)
            {
                food[(int)i] = 0.0;
            }
        }
    }
    return best;
}
```
