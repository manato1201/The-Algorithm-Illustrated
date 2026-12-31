---
name: 壊して作り直す探索
category: 最適化・確率的手法
subcategory: 局所探索
complexity: O(回数 × 作り直す手間)
summary: 答えの一部をわざと壊し、空いた所を貪欲に埋め直す。良くなれば残す、をくり返す。
---

## 概要

配達の組み合わせのように決まりの多い問題では、少しずつ変えると、すぐ決まりを破ってしまう。2000 年、シュリンプたちは、まとまった数をごっそり外して入れ直せば、決まりを守ったまま大きく動けることを示した。いま配達の計画では、いちばんよく使われる考え方の 1 つになっている。

## 仕組み

1. いまの答えから、いくつかを選んで外す
2. 外した物を、いちばん安く入る所へ 1 つずつ入れる
3. 良くなったら残し、悪くなったら戻す

## 特性・トレードオフ

- **外し方**: でたらめ、近くにある物をまとめて、など
- **仲間**: 外し方と入れ方を成績で選ぶ適応的大近傍探索

## 実装例

`ruin([[1,1],[3.4,0.8],[6,1.4],[8.4,2],[8,4.8],[6.8,7],[4,6.4],[1.6,7],[0.8,4],[3.6,3.6],[5.6,4.2]],40,3)` の結果は `29.3891`(図と同じ入力)。

```python
import math

def ruin(pts: list[list[float]], rounds: int, seed: int) -> float:
    n = len(pts)
    best: list[int] = []
    len_ = 1.0e9
    s = seed
    for i in range(n):
        best.append(i * 4 % n)
    for t in range(rounds):
        s = s * 16807 % 2147483647
        mid = s // 64 % n
        order = list(range(n))
        order.sort(key=lambda v: math.hypot(pts[v][0] - pts[mid][0], pts[v][1] - pts[mid][1]))
        s = s * 16807 % 2147483647
        many = 3 + s // 64 % 3
        out: list[int] = []
        tour: list[int] = []
        for i in range(many):
            out.append(order[i])
        for v in best:
            if not v in out:
                tour.append(v)
        for v in out:
            at = 0
            add = 1.0e9
            for i in range(len(tour)):
                a = pts[tour[i]]
                b = pts[tour[(i + 1) % len(tour)]]
                c = math.hypot(a[0] - pts[v][0], a[1] - pts[v][1]) + math.hypot(b[0] - pts[v][0], b[1] - pts[v][1]) - math.hypot(a[0] - b[0], a[1] - b[1])
                if c < add:
                    add = c
                    at = i + 1
            tour.insert(at, v)
        l = 0.0
        for i in range(n):
            l += math.hypot(pts[tour[i]][0] - pts[tour[(i + 1) % n]][0], pts[tour[i]][1] - pts[tour[(i + 1) % n]][1])
        if l < len_ - 1e-9:
            best = tour
            len_ = l
    return len_
```

```typescript
function ruin(pts: number[][], rounds: number, seed: number): number {
  const n = pts.length;
  let best: number[] = [];
  let len = 1.0e9;
  let s = seed;
  for (let i = 0; i < n; i++) {
    best.push(i * 4 % n);
  }
  for (let t = 0; t < rounds; t++) {
    s = (s * 16807) % 2147483647;
    const mid = Math.floor(s / 64) % n;
    const order = Array.from({ length: n }, (_, i) => i);
    order.sort((x, y) => Math.hypot(pts[x][0] - pts[mid][0], pts[x][1] - pts[mid][1]) - Math.hypot(pts[y][0] - pts[mid][0], pts[y][1] - pts[mid][1]));
    s = (s * 16807) % 2147483647;
    const many = 3 + Math.floor(s / 64) % 3;
    const out: number[] = [];
    const tour: number[] = [];
    for (let i = 0; i < many; i++) {
      out.push(order[i]);
    }
    for (const v of best) {
      if (!out.includes(v)) {
        tour.push(v);
      }
    }
    for (const v of out) {
      let at = 0;
      let add = 1.0e9;
      for (let i = 0; i < tour.length; i++) {
        const a = pts[tour[i]];
        const b = pts[tour[(i + 1) % tour.length]];
        const c = Math.hypot(a[0] - pts[v][0], a[1] - pts[v][1]) + Math.hypot(b[0] - pts[v][0], b[1] - pts[v][1]) - Math.hypot(a[0] - b[0], a[1] - b[1]);
        if (c < add) {
          add = c;
          at = i + 1;
        }
      }
      tour.splice(at, 0, v);
    }
    let l = 0.0;
    for (let i = 0; i < n; i++) {
      l += Math.hypot(pts[tour[i]][0] - pts[tour[(i + 1) % n]][0], pts[tour[i]][1] - pts[tour[(i + 1) % n]][1]);
    }
    if (l < len - 1e-9) {
      best = tour;
      len = l;
    }
  }
  return len;
}
```

```cpp
#include <algorithm>
#include <cmath>
#include <numeric>
#include <vector>

// 0, 1, …, n-1
std::vector<long long> range(long long n) {
    std::vector<long long> v(n);
    std::iota(v.begin(), v.end(), 0);
    return v;
}

double ruin(const std::vector<std::vector<double>>& pts, long long rounds, long long seed) {
    long long n = (long long)pts.size();
    std::vector<long long> best;
    double len = 1.0e9;
    long long s = seed;
    for (long long i = 0; i < n; i++) {
        best.push_back(i * 4 % n);
    }
    for (long long t = 0; t < rounds; t++) {
        s = s * 16807 % 2147483647;
        long long mid = s / 64 % n;
        std::vector<long long> order = range(n);
        std::stable_sort(order.begin(), order.end(), [&](const auto& x, const auto& y) { return std::hypot(pts[x][0] - pts[mid][0], pts[x][1] - pts[mid][1]) < std::hypot(pts[y][0] - pts[mid][0], pts[y][1] - pts[mid][1]); });
        s = s * 16807 % 2147483647;
        long long many = 3 + s / 64 % 3;
        std::vector<long long> out;
        std::vector<long long> tour;
        for (long long i = 0; i < many; i++) {
            out.push_back(order[i]);
        }
        for (long long v : best) {
            if (!(std::find(out.begin(), out.end(), v) != out.end())) {
                tour.push_back(v);
            }
        }
        for (long long v : out) {
            long long at = 0;
            double add = 1.0e9;
            for (long long i = 0; i < (long long)tour.size(); i++) {
                std::vector<double> a = pts[tour[i]];
                std::vector<double> b = pts[tour[(i + 1) % (long long)tour.size()]];
                double c = std::hypot(a[0] - pts[v][0], a[1] - pts[v][1]) + std::hypot(b[0] - pts[v][0], b[1] - pts[v][1]) - std::hypot(a[0] - b[0], a[1] - b[1]);
                if (c < add) {
                    add = c;
                    at = i + 1;
                }
            }
            tour.insert(tour.begin() + at, v);
        }
        double l = 0.0;
        for (long long i = 0; i < n; i++) {
            l += std::hypot(pts[tour[i]][0] - pts[tour[(i + 1) % n]][0], pts[tour[i]][1] - pts[tour[(i + 1) % n]][1]);
        }
        if (l < len - 1e-9) {
            best = tour;
            len = l;
        }
    }
    return len;
}
```

```rust
fn ruin(pts: &[Vec<f64>], rounds: i64, seed: i64) -> f64 {
    let n = pts.len() as i64;
    let mut best: Vec<i64> = vec![];
    let mut len: f64 = 1.0e9;
    let mut s = seed;
    for i in 0..n {
        best.push(i * 4 % n);
    }
    for t in 0..rounds {
        s = s * 16807 % 2147483647;
        let mid = s / 64 % n;
        let mut order = (0..n).collect::<Vec<i64>>();
        order.sort_by(|&x, &y| (pts[x as usize][0] - pts[mid as usize][0]).hypot(pts[x as usize][1] - pts[mid as usize][1]).partial_cmp(&(pts[y as usize][0] - pts[mid as usize][0]).hypot(pts[y as usize][1] - pts[mid as usize][1])).unwrap());
        s = s * 16807 % 2147483647;
        let many = 3 + s / 64 % 3;
        let mut out: Vec<i64> = vec![];
        let mut tour: Vec<i64> = vec![];
        for i in 0..many {
            out.push(order[i as usize]);
        }
        for &v in &best {
            if !out.contains(&v) {
                tour.push(v);
            }
        }
        for &v in &out {
            let mut at: i64 = 0;
            let mut add: f64 = 1.0e9;
            for i in 0..tour.len() as i64 {
                let a = pts[tour[i as usize] as usize].clone();
                let b = pts[tour[((i + 1) % tour.len() as i64) as usize] as usize].clone();
                let c = (a[0] - pts[v as usize][0]).hypot(a[1] - pts[v as usize][1]) + (b[0] - pts[v as usize][0]).hypot(b[1] - pts[v as usize][1]) - (a[0] - b[0]).hypot(a[1] - b[1]);
                if c < add {
                    add = c;
                    at = i + 1;
                }
            }
            tour.insert(at as usize, v);
        }
        let mut l: f64 = 0.0;
        for i in 0..n {
            l += (pts[tour[i as usize] as usize][0] - pts[tour[((i + 1) % n) as usize] as usize][0]).hypot(pts[tour[i as usize] as usize][1] - pts[tour[((i + 1) % n) as usize] as usize][1]);
        }
        if l < len - 1e-9 {
            best = tour.clone();
            len = l;
        }
    }
    len
}
```

```csharp
static double Ruin(List<List<double>> pts, long rounds, long seed)
{
    long n = pts.Count;
    var best = new List<long>();
    double len = 1.0e9;
    long s = seed;
    for (long i = 0; i < n; i++)
    {
        best.Add(i * 4 % n);
    }
    for (long t = 0; t < rounds; t++)
    {
        s = s * 16807 % 2147483647;
        long mid = s / 64 % n;
        List<long> order = Enumerable.Range(0, (int)n).Select(i => (long)i).ToList();
        order = order.OrderBy(v => Math.Sqrt((pts[(int)v][0] - pts[(int)mid][0]) * (pts[(int)v][0] - pts[(int)mid][0]) + (pts[(int)v][1] - pts[(int)mid][1]) * (pts[(int)v][1] - pts[(int)mid][1]))).ToList();
        s = s * 16807 % 2147483647;
        long many = 3 + s / 64 % 3;
        var @out = new List<long>();
        var tour = new List<long>();
        for (long i = 0; i < many; i++)
        {
            @out.Add(order[(int)i]);
        }
        foreach (long v in best)
        {
            if (!@out.Contains(v))
            {
                tour.Add(v);
            }
        }
        foreach (long v in @out)
        {
            long at = 0;
            double add = 1.0e9;
            for (long i = 0; i < tour.Count; i++)
            {
                List<double> a = pts[(int)tour[(int)i]];
                List<double> b = pts[(int)tour[(int)((i + 1) % tour.Count)]];
                double c = Math.Sqrt((a[0] - pts[(int)v][0]) * (a[0] - pts[(int)v][0]) + (a[1] - pts[(int)v][1]) * (a[1] - pts[(int)v][1])) + Math.Sqrt((b[0] - pts[(int)v][0]) * (b[0] - pts[(int)v][0]) + (b[1] - pts[(int)v][1]) * (b[1] - pts[(int)v][1])) - Math.Sqrt((a[0] - b[0]) * (a[0] - b[0]) + (a[1] - b[1]) * (a[1] - b[1]));
                if (c < add)
                {
                    add = c;
                    at = i + 1;
                }
            }
            tour.Insert((int)(at), v);
        }
        double l = 0.0;
        for (long i = 0; i < n; i++)
        {
            l += Math.Sqrt((pts[(int)tour[(int)i]][0] - pts[(int)tour[(int)((i + 1) % n)]][0]) * (pts[(int)tour[(int)i]][0] - pts[(int)tour[(int)((i + 1) % n)]][0]) + (pts[(int)tour[(int)i]][1] - pts[(int)tour[(int)((i + 1) % n)]][1]) * (pts[(int)tour[(int)i]][1] - pts[(int)tour[(int)((i + 1) % n)]][1]));
        }
        if (l < len - 1e-9)
        {
            best = tour;
            len = l;
        }
    }
    return len;
}
```
