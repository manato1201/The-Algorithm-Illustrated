---
name: 島モデル(分かれて育てる進化)
category: 最適化・確率的手法
subcategory: 進化的・確率的手法
complexity: O(世代 × 個体)
summary: 集団をいくつかの島に分けて別々に育て、ときどき良い個体を移して、全員が同じ形になるのを防ぐ。
---

## 概要

1 つの大きな集団では、たまたま良い 1 匹の子孫ばかりになり、探す広さが失われやすい。1980 年代、並列の計算機に合わせて集団を分けたところ、速くなるだけでなく、答えも良くなることに多くの人が気づいた。離れた島で別の生き物が育つのと同じことが起きる。

## 仕組み

1. 島ごとに、別々に育てる
2. 決まった世代ごとに、いちばん良い個体をとなりの島へ送る
3. 受け取った島は、いちばん悪い個体と入れ替える

## 特性・トレードオフ

- **長所**: 島ごとに違う谷を調べられる
- **決めること**: 送る回数。多いと 1 つの集団と同じになってしまう

## 実装例

`islands(60,3)` の結果は `7.4883`(図と同じ入力)。

```python
import math

def islands(gens: int, seed: int) -> float:
    pop = [[0.0] * 6 for _ in range(3)]
    s = seed
    for k in range(3):
        for i in range(6):
            s = s * 16807 % 2147483647
            pop[k][i] = (k + s / 2147483647) * 3.4
    for t in range(1, gens + 1):
        for k in range(3):
            pop[k].sort(key=lambda x: -(math.sin(x * 1.9) * 2 + x * 0.35))
            for i in range(3, 6):
                s = s * 16807 % 2147483647
                pop[k][i] = max(0, min(10.2, pop[k][i - 3] + (s / 2147483647 - 0.5) * 0.9))
        if t % 15 == 0:
            top: list[float] = []
            for k in range(3):
                pop[k].sort(key=lambda x: -(math.sin(x * 1.9) * 2 + x * 0.35))
                top.append(pop[k][0])
            for k in range(3):
                pop[(k + 1) % 3][5] = top[k]
    best = pop[0][0]
    for r in pop:
        for x in r:
            if math.sin(x * 1.9) * 2 + x * 0.35 > math.sin(best * 1.9) * 2 + best * 0.35:
                best = x
    return best
```

```typescript
function islands(gens: number, seed: number): number {
  const pop = Array.from({ length: 3 }, () => Array<number>(6).fill(0.0));
  let s = seed;
  for (let k = 0; k < 3; k++) {
    for (let i = 0; i < 6; i++) {
      s = (s * 16807) % 2147483647;
      pop[k][i] = (k + s / 2147483647) * 3.4;
    }
  }
  for (let t = 1; t <= gens; t++) {
    for (let k = 0; k < 3; k++) {
      pop[k].sort((x, y) => -(Math.sin(x * 1.9) * 2 + x * 0.35) - -(Math.sin(y * 1.9) * 2 + y * 0.35));
      for (let i = 3; i < 6; i++) {
        s = (s * 16807) % 2147483647;
        pop[k][i] = Math.max(0, Math.min(10.2, pop[k][i - 3] + (s / 2147483647 - 0.5) * 0.9));
      }
    }
    if (t % 15 === 0) {
      const top: number[] = [];
      for (let k = 0; k < 3; k++) {
        pop[k].sort((x, y) => -(Math.sin(x * 1.9) * 2 + x * 0.35) - -(Math.sin(y * 1.9) * 2 + y * 0.35));
        top.push(pop[k][0]);
      }
      for (let k = 0; k < 3; k++) {
        pop[(k + 1) % 3][5] = top[k];
      }
    }
  }
  let best = pop[0][0];
  for (const r of pop) {
    for (const x of r) {
      if (Math.sin(x * 1.9) * 2 + x * 0.35 > Math.sin(best * 1.9) * 2 + best * 0.35) {
        best = x;
      }
    }
  }
  return best;
}
```

```cpp
#include <algorithm>
#include <cmath>
#include <vector>

double islands(long long gens, long long seed) {
    std::vector<std::vector<double>> pop(3, std::vector<double>(6, 0.0));
    long long s = seed;
    for (long long k = 0; k < 3; k++) {
        for (long long i = 0; i < 6; i++) {
            s = s * 16807 % 2147483647;
            pop[k][i] = (k + s / 2147483647.0) * 3.4;
        }
    }
    for (long long t = 1; t <= gens; t++) {
        for (long long k = 0; k < 3; k++) {
            std::stable_sort(pop[k].begin(), pop[k].end(), [&](const auto& x, const auto& y) { return -(std::sin(x * 1.9) * 2 + x * 0.35) < -(std::sin(y * 1.9) * 2 + y * 0.35); });
            for (long long i = 3; i < 6; i++) {
                s = s * 16807 % 2147483647;
                pop[k][i] = std::max<double>(0.0, std::min<double>(10.2, pop[k][i - 3] + (s / 2147483647.0 - 0.5) * 0.9));
            }
        }
        if (t % 15 == 0) {
            std::vector<double> top;
            for (long long k = 0; k < 3; k++) {
                std::stable_sort(pop[k].begin(), pop[k].end(), [&](const auto& x, const auto& y) { return -(std::sin(x * 1.9) * 2 + x * 0.35) < -(std::sin(y * 1.9) * 2 + y * 0.35); });
                top.push_back(pop[k][0]);
            }
            for (long long k = 0; k < 3; k++) {
                pop[(k + 1) % 3][5] = top[k];
            }
        }
    }
    double best = pop[0][0];
    for (const std::vector<double>& r : pop) {
        for (double x : r) {
            if (std::sin(x * 1.9) * 2 + x * 0.35 > std::sin(best * 1.9) * 2 + best * 0.35) {
                best = x;
            }
        }
    }
    return best;
}
```

```rust
fn islands(gens: i64, seed: i64) -> f64 {
    let mut pop = vec![vec![0.0_f64; 6]; 3];
    let mut s = seed;
    for k in 0..3 {
        for i in 0..6 {
            s = s * 16807 % 2147483647;
            pop[k as usize][i as usize] = (k as f64 + s as f64 / 2147483647.0) * 3.4;
        }
    }
    for t in 1..=gens {
        for k in 0..3 {
            pop[k as usize].sort_by(|&x, &y| (-((x * 1.9).sin() * 2.0 + x * 0.35)).partial_cmp(&(-((y * 1.9).sin() * 2.0 + y * 0.35))).unwrap());
            for i in 3..6 {
                s = s * 16807 % 2147483647;
                pop[k as usize][i as usize] = 0.0_f64.max(10.2_f64.min(pop[k as usize][(i - 3) as usize] + (s as f64 / 2147483647.0 - 0.5) * 0.9));
            }
        }
        if t % 15 == 0 {
            let mut top: Vec<f64> = vec![];
            for k in 0..3 {
                pop[k as usize].sort_by(|&x, &y| (-((x * 1.9).sin() * 2.0 + x * 0.35)).partial_cmp(&(-((y * 1.9).sin() * 2.0 + y * 0.35))).unwrap());
                top.push(pop[k as usize][0]);
            }
            for k in 0..3 {
                pop[((k + 1) % 3) as usize][5] = top[k as usize];
            }
        }
    }
    let mut best = pop[0][0];
    for r in &pop {
        for &x in r {
            if (x * 1.9).sin() * 2.0 + x * 0.35 > (best * 1.9).sin() * 2.0 + best * 0.35 {
                best = x;
            }
        }
    }
    best
}
```

```csharp
static double Islands(long gens, long seed)
{
    List<List<double>> pop = Enumerable.Range(0, 3).Select(_ => Enumerable.Repeat(0.0, 6).ToList()).ToList();
    long s = seed;
    for (long k = 0; k < 3; k++)
    {
        for (long i = 0; i < 6; i++)
        {
            s = s * 16807 % 2147483647;
            pop[(int)k][(int)i] = (k + s / 2147483647.0) * 3.4;
        }
    }
    for (long t = 1; t <= gens; t++)
    {
        for (long k = 0; k < 3; k++)
        {
            pop[(int)k] = pop[(int)k].OrderBy(x => -(Math.Sin(x * 1.9) * 2 + x * 0.35)).ToList();
            for (long i = 3; i < 6; i++)
            {
                s = s * 16807 % 2147483647;
                pop[(int)k][(int)i] = Math.Max(0.0, Math.Min(10.2, pop[(int)k][(int)(i - 3)] + (s / 2147483647.0 - 0.5) * 0.9));
            }
        }
        if (t % 15 == 0)
        {
            var top = new List<double>();
            for (long k = 0; k < 3; k++)
            {
                pop[(int)k] = pop[(int)k].OrderBy(x => -(Math.Sin(x * 1.9) * 2 + x * 0.35)).ToList();
                top.Add(pop[(int)k][0]);
            }
            for (long k = 0; k < 3; k++)
            {
                pop[(int)((k + 1) % 3)][5] = top[(int)k];
            }
        }
    }
    double best = pop[0][0];
    foreach (List<double> r in pop)
    {
        foreach (double x in r)
        {
            if (Math.Sin(x * 1.9) * 2 + x * 0.35 > Math.Sin(best * 1.9) * 2 + best * 0.35)
            {
                best = x;
            }
        }
    }
    return best;
}
```
