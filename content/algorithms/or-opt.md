---
name: Or-opt 法
category: 最適化・確率的手法
subcategory: 局所探索
complexity: "1 回が O(n²)"
summary: 巡回路から町を 1〜3 個まとめて抜き、もっと合う場所へ差し込む。
---

## 概要

2-opt は道の向きを逆にするので、向きに意味のある問題では使いにくい。町の短い並びを抜いて別の場所に入れるだけなら向きは変わらず、調べる組み合わせも少ない。1976 年にオアが示し、配送の計画でよく使われる。

## 仕組み

1. 続いた町を 1 つ抜いたときに減る長さを求める
2. ほかの道の間に差し込んだときに増える長さと比べる
3. 得なら移す。改善できなくなるまで続ける

## 特性・トレードオフ

- **長所**: 向きを変えない。計算が軽い
- **組み合わせ**: 2-opt と交互に使うと、よりよくなる

## 実装例

`orOpt([[1,1],[5,1],[9,6],[9,2],[5,6],[8,9],[2,9],[6,9],[1,5]])` の結果は `[0,1,3,2,5,7,4,6,8]`(図と同じ入力)。

```python
import math

def dist(a: list[int], b: list[int]) -> float:
    return math.sqrt((a[0] - b[0]) * (a[0] - b[0]) + (a[1] - b[1]) * (a[1] - b[1]))


def or_opt(p: list[list[int]]) -> list[int]:
    n = len(p)
    tour = list(range(n))
    again = True
    while again:
        again = False
        i = 0
        while i < n and not again:
            a = tour[(i + n - 1) % n]
            v = tour[i]
            b = tour[(i + 1) % n]
            less = dist(p[a], p[v]) + dist(p[v], p[b]) - dist(p[a], p[b])
            j = 0
            while j < n and not again:
                c = tour[j]
                d = tour[(j + 1) % n]
                if c == v or d == v:
                    j += 1
                    continue
                more = dist(p[c], p[v]) + dist(p[v], p[d]) - dist(p[c], p[d])
                if less - more < 1e-9:
                    j += 1
                    continue
                next_: list[int] = []
                for q in tour:
                    if q != v:
                        next_.append(q)
                    if q == c:
                        next_.append(v)
                tour = next_
                again = True
                j += 1
            i += 1
    return tour
```

```typescript
function dist(a: number[], b: number[]): number {
  return Math.sqrt((a[0] - b[0]) * (a[0] - b[0]) + (a[1] - b[1]) * (a[1] - b[1]));
}

function orOpt(p: number[][]): number[] {
  const n = p.length;
  let tour = Array.from({ length: n }, (_, i) => i);
  let again = true;
  while (again) {
    again = false;
    for (let i = 0; i < n && !again; i++) {
      const a = tour[(i + n - 1) % n];
      const v = tour[i];
      const b = tour[(i + 1) % n];
      const less = dist(p[a], p[v]) + dist(p[v], p[b]) - dist(p[a], p[b]);
      for (let j = 0; j < n && !again; j++) {
        const c = tour[j];
        const d = tour[(j + 1) % n];
        if (c === v || d === v) {
          continue;
        }
        const more = dist(p[c], p[v]) + dist(p[v], p[d]) - dist(p[c], p[d]);
        if (less - more < 1e-9) {
          continue;
        }
        const next: number[] = [];
        for (const q of tour) {
          if (q !== v) {
            next.push(q);
          }
          if (q === c) {
            next.push(v);
          }
        }
        tour = next;
        again = true;
      }
    }
  }
  return tour;
}
```

```cpp
#include <cmath>
#include <numeric>
#include <vector>

// 0, 1, …, n-1
std::vector<int> range(int n) {
    std::vector<int> v(n);
    std::iota(v.begin(), v.end(), 0);
    return v;
}

double dist(const std::vector<int>& a, const std::vector<int>& b) {
    return std::sqrt((a[0] - b[0]) * (a[0] - b[0]) + (a[1] - b[1]) * (a[1] - b[1]));
}

std::vector<int> orOpt(const std::vector<std::vector<int>>& p) {
    int n = (int)p.size();
    std::vector<int> tour = range(n);
    bool again = true;
    while (again) {
        again = false;
        for (int i = 0; i < n && !again; i++) {
            int a = tour[(i + n - 1) % n];
            int v = tour[i];
            int b = tour[(i + 1) % n];
            double less = dist(p[a], p[v]) + dist(p[v], p[b]) - dist(p[a], p[b]);
            for (int j = 0; j < n && !again; j++) {
                int c = tour[j];
                int d = tour[(j + 1) % n];
                if (c == v || d == v) {
                    continue;
                }
                double more = dist(p[c], p[v]) + dist(p[v], p[d]) - dist(p[c], p[d]);
                if (less - more < 1e-9) {
                    continue;
                }
                std::vector<int> next;
                for (int q : tour) {
                    if (q != v) {
                        next.push_back(q);
                    }
                    if (q == c) {
                        next.push_back(v);
                    }
                }
                tour = next;
                again = true;
            }
        }
    }
    return tour;
}
```

```rust
fn dist(a: &[i32], b: &[i32]) -> f64 {
    (((a[0] - b[0]) * (a[0] - b[0]) + (a[1] - b[1]) * (a[1] - b[1])) as f64).sqrt()
}

fn or_opt(p: &[Vec<i32>]) -> Vec<i32> {
    let n = p.len() as i32;
    let mut tour = (0..n).collect::<Vec<i32>>();
    let mut again = true;
    while again {
        again = false;
        let mut i: i32 = 0;
        while i < n && !again {
            let a = tour[((i + n - 1) % n) as usize];
            let v = tour[i as usize];
            let b = tour[((i + 1) % n) as usize];
            let less = dist(&p[a as usize], &p[v as usize]) + dist(&p[v as usize], &p[b as usize]) - dist(&p[a as usize], &p[b as usize]);
            let mut j: i32 = 0;
            while j < n && !again {
                let c = tour[j as usize];
                let d = tour[((j + 1) % n) as usize];
                if c == v || d == v {
                    j += 1;
                    continue;
                }
                let more = dist(&p[c as usize], &p[v as usize]) + dist(&p[v as usize], &p[d as usize]) - dist(&p[c as usize], &p[d as usize]);
                if less - more < 1e-9 {
                    j += 1;
                    continue;
                }
                let mut next: Vec<i32> = vec![];
                for &q in &tour {
                    if q != v {
                        next.push(q);
                    }
                    if q == c {
                        next.push(v);
                    }
                }
                tour = next.clone();
                again = true;
                j += 1;
            }
            i += 1;
        }
    }
    tour
}
```

```csharp
static double Dist(List<int> a, List<int> b)
{
    return Math.Sqrt((a[0] - b[0]) * (a[0] - b[0]) + (a[1] - b[1]) * (a[1] - b[1]));
}

static List<int> OrOpt(List<List<int>> p)
{
    int n = p.Count;
    List<int> tour = Enumerable.Range(0, n).ToList();
    bool again = true;
    while (again)
    {
        again = false;
        for (int i = 0; i < n && !again; i++)
        {
            int a = tour[(i + n - 1) % n];
            int v = tour[i];
            int b = tour[(i + 1) % n];
            double less = Dist(p[a], p[v]) + Dist(p[v], p[b]) - Dist(p[a], p[b]);
            for (int j = 0; j < n && !again; j++)
            {
                int c = tour[j];
                int d = tour[(j + 1) % n];
                if (c == v || d == v)
                {
                    continue;
                }
                double more = Dist(p[c], p[v]) + Dist(p[v], p[d]) - Dist(p[c], p[d]);
                if (less - more < 1e-9)
                {
                    continue;
                }
                var next = new List<int>();
                foreach (int q in tour)
                {
                    if (q != v)
                    {
                        next.Add(q);
                    }
                    if (q == c)
                    {
                        next.Add(v);
                    }
                }
                tour = next;
                again = true;
            }
        }
    }
    return tour;
}
```
