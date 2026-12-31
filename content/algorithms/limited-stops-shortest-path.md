---
name: 乗り換えの回数に限りがある最短路
category: グラフ
subcategory: 最短路
complexity: O(回数 × 辺)
summary: k 回までの乗り換えで行ける最も安い道を、「1 本多く使えたら」を回数の分だけくり返して求める。
---

## 概要

ダイクストラ法は、いちばん安い道だけを覚えるので、「高いけれど乗り換えの少ない道」を捨ててしまう。ベルマン・フォード法の 1 周は、ちょうど「辺を 1 本多く使ってよい」という意味になる。だから周の数を決めて止めれば、回数の限りがそのまま入る。

## 仕組み

1. 前の周の値段を写しておく
2. 辺ごとに、前の周の値段 + 辺 で安くなるなら直す
3. k + 1 周で止める
4. ゴールの値段が答え

## 特性・トレードオフ

- **写す理由**: 同じ周の中で 2 本続けて使ってしまうのを防ぐ

## 実装例

`limitedStops(7,[[0,1,2],[1,2,2],[2,3,2],[3,6,2],[0,4,5],[4,6,9],[1,5,4],[5,6,5],[4,3,3]],0,6,2)` の結果は `10`(図と同じ入力)。

```python
def limited_stops(n: int, edges: list[list[int]], s: int, goal: int, k: int) -> int:
    cost = [10**9] * n
    cost[s] = 0
    for t in range(k + 1):
        next_ = cost[:]
        for i in range(len(edges)):
            u = edges[i][0]
            v = edges[i][1]
            w = edges[i][2]
            if cost[u] < 10**9 and cost[u] + w < next_[v]:
                next_[v] = cost[u] + w
        cost = next_
    return cost[goal]
```

```typescript
function limitedStops(n: number, edges: number[][], s: number, goal: number, k: number): number {
  let cost = Array<number>(n).fill(1e9);
  cost[s] = 0;
  for (let t = 0; t <= k; t++) {
    const next = [...cost];
    for (let i = 0; i < edges.length; i++) {
      const u = edges[i][0];
      const v = edges[i][1];
      const w = edges[i][2];
      if (cost[u] < 1e9 && cost[u] + w < next[v]) {
        next[v] = cost[u] + w;
      }
    }
    cost = next;
  }
  return cost[goal];
}
```

```cpp
#include <vector>

int limitedStops(int n, const std::vector<std::vector<int>>& edges, int s, int goal, int k) {
    std::vector<int> cost(n, 1000000000);
    cost[s] = 0;
    for (int t = 0; t <= k; t++) {
        std::vector<int> next = cost;
        for (int i = 0; i < (int)edges.size(); i++) {
            int u = edges[i][0];
            int v = edges[i][1];
            int w = edges[i][2];
            if (cost[u] < 1000000000 && cost[u] + w < next[v]) {
                next[v] = cost[u] + w;
            }
        }
        cost = next;
    }
    return cost[goal];
}
```

```rust
fn limited_stops(n: i32, edges: &[Vec<i32>], s: i32, goal: i32, k: i32) -> i32 {
    let mut cost = vec![1_000_000_000; n as usize];
    cost[s as usize] = 0;
    for t in 0..=k {
        let mut next = cost.clone();
        for i in 0..edges.len() as i32 {
            let u = edges[i as usize][0];
            let v = edges[i as usize][1];
            let w = edges[i as usize][2];
            if cost[u as usize] < 1_000_000_000 && cost[u as usize] + w < next[v as usize] {
                next[v as usize] = cost[u as usize] + w;
            }
        }
        cost = next.clone();
    }
    cost[goal as usize]
}
```

```csharp
static int LimitedStops(int n, List<List<int>> edges, int s, int goal, int k)
{
    List<int> cost = Enumerable.Repeat(1_000_000_000, n).ToList();
    cost[s] = 0;
    for (int t = 0; t <= k; t++)
    {
        var next = new List<int>(cost);
        for (int i = 0; i < edges.Count; i++)
        {
            int u = edges[i][0];
            int v = edges[i][1];
            int w = edges[i][2];
            if (cost[u] < 1_000_000_000 && cost[u] + w < next[v])
            {
                next[v] = cost[u] + w;
            }
        }
        cost = next;
    }
    return cost[goal];
}
```
