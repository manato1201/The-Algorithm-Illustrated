---
name: マックス・ミン・アントシステム
category: 最適化・確率的手法
subcategory: 進化的・確率的手法
complexity: 回数 × アリの数 × n²
summary: いちばんよいアリだけがにおいを残し、濃さに上限と下限を付けて、早すぎる思い込みを防ぐ。
---

## 概要

アリのにおいをまねる方法では、全部のアリがにおいを残すと、よい道の印が薄まってしまう。かといって一番のアリだけにすると、たまたま見つけた道にみなが集まり、ほかを試さなくなる。濃さの上限と下限を決めれば、どの道にも選ばれる機会が残る(2000 年)。

## 仕組み

1. 各アリが「においの濃さ ÷ 距離」の重みで、次の町を選んで一周する
2. 全部の道のにおいを少し薄める
3. これまででいちばん短い道だけに、においを足す
4. 濃さを、決めた上限と下限の間に収める

## 特性・トレードオフ

- **調整**: 薄める速さと、上限・下限の差
- **もとの形**: 全部のアリがにおいを残す(アントシステム、1991 年)

## 実装例

`maxMinAnts([[1,2],[5,1],[9,3],[8,8],[4,9],[2,6]],6,4,11)` の結果は `25.546`(図と同じ入力)。

```python
import math

def max_min_ants(p: list[list[int]], rounds: int, ants: int, seed: int) -> float:
    n = len(p)
    smell = [[1.0] * n for _ in range(n)]
    s = seed
    best = 1e9
    top: list[int] = []
    for r in range(rounds):
        tours: list[list[int]] = []
        len_: list[float] = []
        for a in range(ants):
            tour = [0]
            used = [False] * n
            used[0] = True
            total = 0.0
            while len(tour) < n:
                v = tour[len(tour) - 1]
                w = [0.0] * n
                all = 0.0
                for k in range(n):
                    if used[k]:
                        continue
                    d2 = (p[k][0] - p[v][0]) * (p[k][0] - p[v][0]) + (p[k][1] - p[v][1]) * (p[k][1] - p[v][1])
                    w[k] = smell[v][k] / d2
                    all += w[k]
                s = s * 16807 % 2147483647
                x = s % 10007 / 10007 * all
                u = 0
                while used[u] or x >= w[u]:
                    x -= w[u]
                    u += 1
                total += math.sqrt((p[u][0] - p[v][0]) * (p[u][0] - p[v][0]) + (p[u][1] - p[v][1]) * (p[u][1] - p[v][1]))
                used[u] = True
                tour.append(u)
            e = tour[n - 1]
            total += math.sqrt((p[e][0] - p[0][0]) * (p[e][0] - p[0][0]) + (p[e][1] - p[0][1]) * (p[e][1] - p[0][1]))
            tours.append(tour)
            len_.append(total)
            if total < best:
                best = total
                top = tour[:]
        for i in range(n):
            for j in range(n):
                smell[i][j] *= 0.5
        for i in range(n):
            u = top[i]
            v = top[(i + 1) % n]
            smell[u][v] += 25 / best
            smell[v][u] += 25 / best
        for i in range(n):
            for j in range(n):
                smell[i][j] = min(2, max(0.2, smell[i][j]))
    return best
```

```typescript
function maxMinAnts(p: number[][], rounds: number, ants: number, seed: number): number {
  const n = p.length;
  const smell: number[][] = Array.from({ length: n }, () => Array<number>(n).fill(1.0));
  let s = seed;
  let best = 1e9;
  let top: number[] = [];
  for (let r = 0; r < rounds; r++) {
    const tours: number[][] = [];
    const len: number[] = [];
    for (let a = 0; a < ants; a++) {
      const tour = [0];
      const used: boolean[] = Array<boolean>(n).fill(false);
      used[0] = true;
      let total = 0.0;
      while (tour.length < n) {
        const v = tour[tour.length - 1];
        const w: number[] = Array<number>(n).fill(0.0);
        let all = 0.0;
        for (let k = 0; k < n; k++) {
          if (used[k]) {
            continue;
          }
          const d2 = (p[k][0] - p[v][0]) * (p[k][0] - p[v][0]) + (p[k][1] - p[v][1]) * (p[k][1] - p[v][1]);
          w[k] = smell[v][k] / d2;
          all += w[k];
        }
        s = (s * 16807) % 2147483647;
        let x = s % 10007 / 10007 * all;
        let u = 0;
        while (used[u] || x >= w[u]) {
          x -= w[u];
          u++;
        }
        total += Math.sqrt((p[u][0] - p[v][0]) * (p[u][0] - p[v][0]) + (p[u][1] - p[v][1]) * (p[u][1] - p[v][1]));
        used[u] = true;
        tour.push(u);
      }
      const e = tour[n - 1];
      total += Math.sqrt((p[e][0] - p[0][0]) * (p[e][0] - p[0][0]) + (p[e][1] - p[0][1]) * (p[e][1] - p[0][1]));
      tours.push(tour);
      len.push(total);
      if (total < best) {
        best = total;
        top = [...tour];
      }
    }
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        smell[i][j] *= 0.5;
      }
    }
    for (let i = 0; i < n; i++) {
      const u = top[i];
      const v = top[(i + 1) % n];
      smell[u][v] += 25 / best;
      smell[v][u] += 25 / best;
    }
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        smell[i][j] = Math.min(2, Math.max(0.2, smell[i][j]));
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

double maxMinAnts(const std::vector<std::vector<long long>>& p, long long rounds, long long ants, long long seed) {
    long long n = (long long)p.size();
    std::vector<std::vector<double>> smell(n, std::vector<double>(n, 1.0));
    long long s = seed;
    double best = 1e9;
    std::vector<long long> top;
    for (long long r = 0; r < rounds; r++) {
        std::vector<std::vector<long long>> tours;
        std::vector<double> len;
        for (long long a = 0; a < ants; a++) {
            std::vector<long long> tour = {0};
            std::vector<bool> used(n, false);
            used[0] = true;
            double total = 0.0;
            while ((long long)tour.size() < n) {
                long long v = tour[(long long)tour.size() - 1];
                std::vector<double> w(n, 0.0);
                double all = 0.0;
                for (long long k = 0; k < n; k++) {
                    if (used[k]) {
                        continue;
                    }
                    long long d2 = (p[k][0] - p[v][0]) * (p[k][0] - p[v][0]) + (p[k][1] - p[v][1]) * (p[k][1] - p[v][1]);
                    w[k] = smell[v][k] / d2;
                    all += w[k];
                }
                s = s * 16807 % 2147483647;
                double x = s % 10007 / 10007.0 * all;
                long long u = 0;
                while (used[u] || x >= w[u]) {
                    x -= w[u];
                    u++;
                }
                total += std::sqrt((p[u][0] - p[v][0]) * (p[u][0] - p[v][0]) + (p[u][1] - p[v][1]) * (p[u][1] - p[v][1]));
                used[u] = true;
                tour.push_back(u);
            }
            long long e = tour[n - 1];
            total += std::sqrt((p[e][0] - p[0][0]) * (p[e][0] - p[0][0]) + (p[e][1] - p[0][1]) * (p[e][1] - p[0][1]));
            tours.push_back(tour);
            len.push_back(total);
            if (total < best) {
                best = total;
                top = tour;
            }
        }
        for (long long i = 0; i < n; i++) {
            for (long long j = 0; j < n; j++) {
                smell[i][j] *= 0.5;
            }
        }
        for (long long i = 0; i < n; i++) {
            long long u = top[i];
            long long v = top[(i + 1) % n];
            smell[u][v] += 25 / best;
            smell[v][u] += 25 / best;
        }
        for (long long i = 0; i < n; i++) {
            for (long long j = 0; j < n; j++) {
                smell[i][j] = std::min<double>(2.0, std::max<double>(0.2, smell[i][j]));
            }
        }
    }
    return best;
}
```

```rust
fn max_min_ants(p: &[Vec<i64>], rounds: i64, ants: i64, seed: i64) -> f64 {
    let n = p.len() as i64;
    let mut smell = vec![vec![1.0_f64; n as usize]; n as usize];
    let mut s = seed;
    let mut best: f64 = 1e9;
    let mut top: Vec<i64> = vec![];
    for r in 0..rounds {
        let mut tours: Vec<Vec<i64>> = vec![];
        let mut len: Vec<f64> = vec![];
        for a in 0..ants {
            let mut tour = vec![0];
            let mut used = vec![false; n as usize];
            used[0] = true;
            let mut total: f64 = 0.0;
            while (tour.len() as i64) < n {
                let v = tour[(tour.len() as i64 - 1) as usize];
                let mut w = vec![0.0_f64; n as usize];
                let mut all: f64 = 0.0;
                for k in 0..n {
                    if used[k as usize] {
                        continue;
                    }
                    let d2 = (p[k as usize][0] - p[v as usize][0]) * (p[k as usize][0] - p[v as usize][0]) + (p[k as usize][1] - p[v as usize][1]) * (p[k as usize][1] - p[v as usize][1]);
                    w[k as usize] = smell[v as usize][k as usize] / d2 as f64;
                    all += w[k as usize];
                }
                s = s * 16807 % 2147483647;
                let mut x = (s % 10007) as f64 / 10007.0 * all;
                let mut u: i64 = 0;
                while used[u as usize] || x >= w[u as usize] {
                    x -= w[u as usize];
                    u += 1;
                }
                total += (((p[u as usize][0] - p[v as usize][0]) * (p[u as usize][0] - p[v as usize][0]) + (p[u as usize][1] - p[v as usize][1]) * (p[u as usize][1] - p[v as usize][1])) as f64).sqrt();
                used[u as usize] = true;
                tour.push(u);
            }
            let e = tour[(n - 1) as usize];
            total += (((p[e as usize][0] - p[0][0]) * (p[e as usize][0] - p[0][0]) + (p[e as usize][1] - p[0][1]) * (p[e as usize][1] - p[0][1])) as f64).sqrt();
            tours.push(tour.clone());
            len.push(total);
            if total < best {
                best = total;
                top = tour.clone();
            }
        }
        for i in 0..n {
            for j in 0..n {
                smell[i as usize][j as usize] *= 0.5;
            }
        }
        for i in 0..n {
            let mut u = top[i as usize];
            let v = top[((i + 1) % n) as usize];
            smell[u as usize][v as usize] += 25.0 / best;
            smell[v as usize][u as usize] += 25.0 / best;
        }
        for i in 0..n {
            for j in 0..n {
                smell[i as usize][j as usize] = 2.0_f64.min(0.2_f64.max(smell[i as usize][j as usize]));
            }
        }
    }
    best
}
```

```csharp
static double MaxMinAnts(List<List<long>> p, long rounds, long ants, long seed)
{
    long n = p.Count;
    List<List<double>> smell = Enumerable.Range(0, (int)n).Select(_ => Enumerable.Repeat(1.0, (int)n).ToList()).ToList();
    long s = seed;
    double best = 1e9;
    var top = new List<long>();
    for (long r = 0; r < rounds; r++)
    {
        var tours = new List<List<long>>();
        var len = new List<double>();
        for (long a = 0; a < ants; a++)
        {
            var tour = new List<long> { 0 };
            List<bool> used = Enumerable.Repeat(false, (int)n).ToList();
            used[0] = true;
            double total = 0.0;
            while (tour.Count < n)
            {
                long v = tour[(int)(tour.Count - 1)];
                List<double> w = Enumerable.Repeat(0.0, (int)n).ToList();
                double all = 0.0;
                for (long k = 0; k < n; k++)
                {
                    if (used[(int)k])
                    {
                        continue;
                    }
                    long d2 = (p[(int)k][0] - p[(int)v][0]) * (p[(int)k][0] - p[(int)v][0]) + (p[(int)k][1] - p[(int)v][1]) * (p[(int)k][1] - p[(int)v][1]);
                    w[(int)k] = smell[(int)v][(int)k] / d2;
                    all += w[(int)k];
                }
                s = s * 16807 % 2147483647;
                double x = s % 10007 / 10007.0 * all;
                long u = 0;
                while (used[(int)u] || x >= w[(int)u])
                {
                    x -= w[(int)u];
                    u++;
                }
                total += Math.Sqrt((p[(int)u][0] - p[(int)v][0]) * (p[(int)u][0] - p[(int)v][0]) + (p[(int)u][1] - p[(int)v][1]) * (p[(int)u][1] - p[(int)v][1]));
                used[(int)u] = true;
                tour.Add(u);
            }
            long e = tour[(int)(n - 1)];
            total += Math.Sqrt((p[(int)e][0] - p[0][0]) * (p[(int)e][0] - p[0][0]) + (p[(int)e][1] - p[0][1]) * (p[(int)e][1] - p[0][1]));
            tours.Add(tour);
            len.Add(total);
            if (total < best)
            {
                best = total;
                top = new List<long>(tour);
            }
        }
        for (long i = 0; i < n; i++)
        {
            for (long j = 0; j < n; j++)
            {
                smell[(int)i][(int)j] *= 0.5;
            }
        }
        for (long i = 0; i < n; i++)
        {
            long u = top[(int)i];
            long v = top[(int)((i + 1) % n)];
            smell[(int)u][(int)v] += 25 / best;
            smell[(int)v][(int)u] += 25 / best;
        }
        for (long i = 0; i < n; i++)
        {
            for (long j = 0; j < n; j++)
            {
                smell[(int)i][(int)j] = Math.Min(2.0, Math.Max(0.2, smell[(int)i][(int)j]));
            }
        }
    }
    return best;
}
```
