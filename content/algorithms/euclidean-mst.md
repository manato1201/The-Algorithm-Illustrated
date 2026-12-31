---
name: 平面の最小全域木
category: 計算幾何
subcategory: 三角形分割・分割図
complexity: O(n²)
summary: 平面の点を、線の長さの合計が最も短くなるようにつなぐ。
---

## 概要

町を電線で結ぶときの、いちばん古くて素直な問題。どの 2 点も結べるので辺は n² 本あるが、短い辺しか使わないことが分かっている。プリム法なら、まだつながっていない点までの最短だけを覚えればよい。

## 仕組み

1. 1 つの点から始める
2. まだつながっていない点のうち、いちばん近い点をつなぐ
3. 新しい点からの距離で、残りの点の最短を直す

## 特性・トレードオフ

- **計算量**: O(n²)。ドロネー三角形分割の辺だけにすれば O(n log n)
- **性質**: どの点からも、出る線は多くて 6 本

## 実装例

`planeMst([[1,1],[4,2],[8,1],[2,5],[6,5],[9,6],[3,9],[7,9]])` の結果は `25.2643`(図と同じ入力)。

```python
import math

def plane_mst(p: list[list[int]]) -> float:
    n = len(p)
    best = [10**9] * n
    from_ = [0] * n
    done = [False] * n
    v = 0
    total = 0.0
    for step in range(1, n):
        done[v] = True
        next_ = -1
        for u in range(n):
            if done[u]:
                continue
            d = (p[u][0] - p[v][0]) * (p[u][0] - p[v][0]) + (p[u][1] - p[v][1]) * (p[u][1] - p[v][1])
            if d < best[u]:
                best[u] = d
                from_[u] = v
            if next_ < 0 or best[u] < best[next_]:
                next_ = u
        total += math.sqrt(best[next_])
        v = next_
    return total
```

```typescript
function planeMst(p: number[][]): number {
  const n = p.length;
  const best = Array<number>(n).fill(1e9);
  const from = Array<number>(n).fill(0);
  const done: boolean[] = Array<boolean>(n).fill(false);
  let v = 0;
  let total = 0.0;
  for (let step = 1; step < n; step++) {
    done[v] = true;
    let next = -1;
    for (let u = 0; u < n; u++) {
      if (done[u]) {
        continue;
      }
      const d = (p[u][0] - p[v][0]) * (p[u][0] - p[v][0]) + (p[u][1] - p[v][1]) * (p[u][1] - p[v][1]);
      if (d < best[u]) {
        best[u] = d;
        from[u] = v;
      }
      if (next < 0 || best[u] < best[next]) {
        next = u;
      }
    }
    total += Math.sqrt(best[next]);
    v = next;
  }
  return total;
}
```

```cpp
#include <cmath>
#include <vector>

double planeMst(const std::vector<std::vector<int>>& p) {
    int n = (int)p.size();
    std::vector<int> best(n, 1000000000);
    std::vector<int> from(n, 0);
    std::vector<bool> done(n, false);
    int v = 0;
    double total = 0.0;
    for (int step = 1; step < n; step++) {
        done[v] = true;
        int next = -1;
        for (int u = 0; u < n; u++) {
            if (done[u]) {
                continue;
            }
            int d = (p[u][0] - p[v][0]) * (p[u][0] - p[v][0]) + (p[u][1] - p[v][1]) * (p[u][1] - p[v][1]);
            if (d < best[u]) {
                best[u] = d;
                from[u] = v;
            }
            if (next < 0 || best[u] < best[next]) {
                next = u;
            }
        }
        total += std::sqrt(best[next]);
        v = next;
    }
    return total;
}
```

```rust
fn plane_mst(p: &[Vec<i32>]) -> f64 {
    let n = p.len() as i32;
    let mut best = vec![1_000_000_000; n as usize];
    let mut from = vec![0; n as usize];
    let mut done = vec![false; n as usize];
    let mut v: i32 = 0;
    let mut total: f64 = 0.0;
    for step in 1..n {
        done[v as usize] = true;
        let mut next: i32 = -1;
        for u in 0..n {
            if done[u as usize] {
                continue;
            }
            let d = (p[u as usize][0] - p[v as usize][0]) * (p[u as usize][0] - p[v as usize][0]) + (p[u as usize][1] - p[v as usize][1]) * (p[u as usize][1] - p[v as usize][1]);
            if d < best[u as usize] {
                best[u as usize] = d;
                from[u as usize] = v;
            }
            if next < 0 || best[u as usize] < best[next as usize] {
                next = u;
            }
        }
        total += (best[next as usize] as f64).sqrt();
        v = next;
    }
    total
}
```

```csharp
static double PlaneMst(List<List<int>> p)
{
    int n = p.Count;
    List<int> best = Enumerable.Repeat(1_000_000_000, n).ToList();
    List<int> from = Enumerable.Repeat(0, n).ToList();
    List<bool> done = Enumerable.Repeat(false, n).ToList();
    int v = 0;
    double total = 0.0;
    for (int step = 1; step < n; step++)
    {
        done[v] = true;
        int next = -1;
        for (int u = 0; u < n; u++)
        {
            if (done[u])
            {
                continue;
            }
            int d = (p[u][0] - p[v][0]) * (p[u][0] - p[v][0]) + (p[u][1] - p[v][1]) * (p[u][1] - p[v][1]);
            if (d < best[u])
            {
                best[u] = d;
                from[u] = v;
            }
            if (next < 0 || best[u] < best[next])
            {
                next = u;
            }
        }
        total += Math.Sqrt(best[next]);
        v = next;
    }
    return total;
}
```
