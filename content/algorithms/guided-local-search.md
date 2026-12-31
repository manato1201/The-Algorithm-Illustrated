---
name: 誘導局所探索
category: 最適化・確率的手法
subcategory: 局所探索
complexity: O(回数 × 近所)
summary: 行き止まりに着くたびに、いまの答えの「悪い部品」に罰を足し、地形そのものを変えて抜け出す。
---

## 概要

近所に良い答えがなくなると、探索は止まってしまう。1995 年ごろ、ブドゥリスとツァンは、でたらめに揺らすのではなく、「長いのに使っている道」のような悪い特徴に罰を付けて、そこから離れたくなるようにした。罰は積もるので、同じ所へは戻りにくい。

## 仕組み

1. 罰を含めた長さで、近所を良くしていく
2. 止まったら、使っている道の「長さ ÷ (1 + 罰)」がいちばん大きい道に罰を足す
3. 罰を含めない長さで、最も良い答えを覚えておく

## 特性・トレードオフ

- **罰の強さ**: 道の長さの平均の 1〜3 割ほど
- **長所**: 決めることが、ほとんど 1 つだけ

## 実装例

`guided([[1,1],[4,0.6],[7.4,1.4],[8.6,4],[6.4,6.8],[4.2,4.4],[2.6,7],[0.6,4.6],[5.6,2.8]],26)` の結果は `27.5065`(図と同じ入力)。

```python
import math

def guided(pts: list[list[float]], rounds: int) -> float:
    n = len(pts)
    d = [[0.0] * n for _ in range(n)]
    fine = [[0] * n for _ in range(n)]
    tour = list(range(n))
    for i in range(n):
        for j in range(n):
            d[i][j] = math.hypot(pts[i][0] - pts[j][0], pts[i][1] - pts[j][1])
    best = 1.0e9
    for t in range(rounds):
        moved = True
        while moved:
            moved = False
            for i in range(n - 1):
                for j in range(i + 1, n):
                    if i == 0 and j == n - 1:
                        continue
                    a = tour[(i + n - 1) % n]
                    b = tour[i]
                    c = tour[j]
                    e = tour[(j + 1) % n]
                    gain = d[a][b] + d[c][e] - d[a][c] - d[b][e] + 0.8 * (fine[a][b] + fine[c][e] - fine[a][c] - fine[b][e])
                    if gain > 1e-9:
                        l = i
                        r = j
                        while l < r:
                            q = tour[l]
                            tour[l] = tour[r]
                            tour[r] = q
                            l += 1
                            r -= 1
                        moved = True
        len_ = 0.0
        worst = -1.0
        for i in range(n):
            a = tour[i]
            b = tour[(i + 1) % n]
            len_ += d[a][b]
            worst = max(worst, d[a][b] / (1 + fine[a][b]))
        best = min(best, len_)
        for i in range(n):
            a = tour[i]
            b = tour[(i + 1) % n]
            if d[a][b] / (1 + fine[a][b]) >= worst - 1e-9:
                fine[a][b] += 1
                fine[b][a] += 1
    return best
```

```typescript
function guided(pts: number[][], rounds: number): number {
  const n = pts.length;
  const d = Array.from({ length: n }, () => Array<number>(n).fill(0.0));
  const fine = Array.from({ length: n }, () => Array<number>(n).fill(0));
  const tour = Array.from({ length: n }, (_, i) => i);
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      d[i][j] = Math.hypot(pts[i][0] - pts[j][0], pts[i][1] - pts[j][1]);
    }
  }
  let best = 1.0e9;
  for (let t = 0; t < rounds; t++) {
    let moved = true;
    while (moved) {
      moved = false;
      for (let i = 0; i < n - 1; i++) {
        for (let j = i + 1; j < n; j++) {
          if (i === 0 && j === n - 1) {
            continue;
          }
          const a = tour[(i + n - 1) % n];
          const b = tour[i];
          const c = tour[j];
          const e = tour[(j + 1) % n];
          const gain = d[a][b] + d[c][e] - d[a][c] - d[b][e] + 0.8 * (fine[a][b] + fine[c][e] - fine[a][c] - fine[b][e]);
          if (gain > 1e-9) {
            let l = i;
            let r = j;
            while (l < r) {
              const q = tour[l];
              tour[l] = tour[r];
              tour[r] = q;
              l++;
              r--;
            }
            moved = true;
          }
        }
      }
    }
    let len = 0.0;
    let worst = -1.0;
    for (let i = 0; i < n; i++) {
      const a = tour[i];
      const b = tour[(i + 1) % n];
      len += d[a][b];
      worst = Math.max(worst, d[a][b] / (1 + fine[a][b]));
    }
    best = Math.min(best, len);
    for (let i = 0; i < n; i++) {
      const a = tour[i];
      const b = tour[(i + 1) % n];
      if (d[a][b] / (1 + fine[a][b]) >= worst - 1e-9) {
        fine[a][b]++;
        fine[b][a]++;
      }
    }
  }
  return best;
}
```

```cpp
#include <algorithm>
#include <cmath>
#include <numeric>
#include <vector>

// 0, 1, …, n-1
std::vector<int> range(int n) {
    std::vector<int> v(n);
    std::iota(v.begin(), v.end(), 0);
    return v;
}

double guided(const std::vector<std::vector<double>>& pts, int rounds) {
    int n = (int)pts.size();
    std::vector<std::vector<double>> d(n, std::vector<double>(n, 0.0));
    std::vector<std::vector<int>> fine(n, std::vector<int>(n, 0));
    std::vector<int> tour = range(n);
    for (int i = 0; i < n; i++) {
        for (int j = 0; j < n; j++) {
            d[i][j] = std::hypot(pts[i][0] - pts[j][0], pts[i][1] - pts[j][1]);
        }
    }
    double best = 1.0e9;
    for (int t = 0; t < rounds; t++) {
        bool moved = true;
        while (moved) {
            moved = false;
            for (int i = 0; i < n - 1; i++) {
                for (int j = i + 1; j < n; j++) {
                    if (i == 0 && j == n - 1) {
                        continue;
                    }
                    int a = tour[(i + n - 1) % n];
                    int b = tour[i];
                    int c = tour[j];
                    int e = tour[(j + 1) % n];
                    double gain = d[a][b] + d[c][e] - d[a][c] - d[b][e] + 0.8 * (fine[a][b] + fine[c][e] - fine[a][c] - fine[b][e]);
                    if (gain > 1e-9) {
                        int l = i;
                        int r = j;
                        while (l < r) {
                            int q = tour[l];
                            tour[l] = tour[r];
                            tour[r] = q;
                            l++;
                            r--;
                        }
                        moved = true;
                    }
                }
            }
        }
        double len = 0.0;
        double worst = -1.0;
        for (int i = 0; i < n; i++) {
            int a = tour[i];
            int b = tour[(i + 1) % n];
            len += d[a][b];
            worst = std::max(worst, d[a][b] / (1 + fine[a][b]));
        }
        best = std::min(best, len);
        for (int i = 0; i < n; i++) {
            int a = tour[i];
            int b = tour[(i + 1) % n];
            if (d[a][b] / (1 + fine[a][b]) >= worst - 1e-9) {
                fine[a][b]++;
                fine[b][a]++;
            }
        }
    }
    return best;
}
```

```rust
fn guided(pts: &[Vec<f64>], rounds: i32) -> f64 {
    let n = pts.len() as i32;
    let mut d = vec![vec![0.0_f64; n as usize]; n as usize];
    let mut fine = vec![vec![0; n as usize]; n as usize];
    let mut tour = (0..n).collect::<Vec<i32>>();
    for i in 0..n {
        for j in 0..n {
            d[i as usize][j as usize] = (pts[i as usize][0] - pts[j as usize][0]).hypot(pts[i as usize][1] - pts[j as usize][1]);
        }
    }
    let mut best: f64 = 1.0e9;
    for t in 0..rounds {
        let mut moved = true;
        while moved {
            moved = false;
            for i in 0..n - 1 {
                for j in i + 1..n {
                    if i == 0 && j == n - 1 {
                        continue;
                    }
                    let a = tour[((i + n - 1) % n) as usize];
                    let b = tour[i as usize];
                    let c = tour[j as usize];
                    let e = tour[((j + 1) % n) as usize];
                    let gain = d[a as usize][b as usize] + d[c as usize][e as usize] - d[a as usize][c as usize] - d[b as usize][e as usize] + 0.8 * (fine[a as usize][b as usize] + fine[c as usize][e as usize] - fine[a as usize][c as usize] - fine[b as usize][e as usize]) as f64;
                    if gain > 1e-9 {
                        let mut l = i;
                        let mut r = j;
                        while l < r {
                            let q = tour[l as usize];
                            tour[l as usize] = tour[r as usize];
                            tour[r as usize] = q;
                            l += 1;
                            r -= 1;
                        }
                        moved = true;
                    }
                }
            }
        }
        let mut len: f64 = 0.0;
        let mut worst: f64 = -1.0;
        for i in 0..n {
            let a = tour[i as usize];
            let b = tour[((i + 1) % n) as usize];
            len += d[a as usize][b as usize];
            worst = worst.max(d[a as usize][b as usize] / (1 + fine[a as usize][b as usize]) as f64);
        }
        best = best.min(len);
        for i in 0..n {
            let a = tour[i as usize];
            let b = tour[((i + 1) % n) as usize];
            if d[a as usize][b as usize] / (1 + fine[a as usize][b as usize]) as f64 >= worst - 1e-9 {
                fine[a as usize][b as usize] += 1;
                fine[b as usize][a as usize] += 1;
            }
        }
    }
    best
}
```

```csharp
static double Guided(List<List<double>> pts, int rounds)
{
    int n = pts.Count;
    List<List<double>> d = Enumerable.Range(0, n).Select(_ => Enumerable.Repeat(0.0, n).ToList()).ToList();
    List<List<int>> fine = Enumerable.Range(0, n).Select(_ => Enumerable.Repeat(0, n).ToList()).ToList();
    List<int> tour = Enumerable.Range(0, n).ToList();
    for (int i = 0; i < n; i++)
    {
        for (int j = 0; j < n; j++)
        {
            d[i][j] = Math.Sqrt((pts[i][0] - pts[j][0]) * (pts[i][0] - pts[j][0]) + (pts[i][1] - pts[j][1]) * (pts[i][1] - pts[j][1]));
        }
    }
    double best = 1.0e9;
    for (int t = 0; t < rounds; t++)
    {
        bool moved = true;
        while (moved)
        {
            moved = false;
            for (int i = 0; i < n - 1; i++)
            {
                for (int j = i + 1; j < n; j++)
                {
                    if (i == 0 && j == n - 1)
                    {
                        continue;
                    }
                    int a = tour[(i + n - 1) % n];
                    int b = tour[i];
                    int c = tour[j];
                    int e = tour[(j + 1) % n];
                    double gain = d[a][b] + d[c][e] - d[a][c] - d[b][e] + 0.8 * (fine[a][b] + fine[c][e] - fine[a][c] - fine[b][e]);
                    if (gain > 1e-9)
                    {
                        int l = i;
                        int r = j;
                        while (l < r)
                        {
                            int q = tour[l];
                            tour[l] = tour[r];
                            tour[r] = q;
                            l++;
                            r--;
                        }
                        moved = true;
                    }
                }
            }
        }
        double len = 0.0;
        double worst = -1.0;
        for (int i = 0; i < n; i++)
        {
            int a = tour[i];
            int b = tour[(i + 1) % n];
            len += d[a][b];
            worst = Math.Max(worst, d[a][b] / (1 + fine[a][b]));
        }
        best = Math.Min(best, len);
        for (int i = 0; i < n; i++)
        {
            int a = tour[i];
            int b = tour[(i + 1) % n];
            if (d[a][b] / (1 + fine[a][b]) >= worst - 1e-9)
            {
                fine[a][b]++;
                fine[b][a]++;
            }
        }
    }
    return best;
}
```
