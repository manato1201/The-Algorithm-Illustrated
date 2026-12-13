---
name: DAG上の最長路
category: グラフ
subcategory: 最短路
complexity: O(V+E)
summary: 閉路のない有向グラフでは、トポロジカル順に1回走査するだけで最長路が求まる。負の重みがあってもよく、クリティカルパスの計算に使われる。
---

## 概要

一般のグラフで単純路としての最長路を求めるのはNP困難だが、閉路のないDAGに限ると話は一変する。タスクの依存関係のように「順序が決まっている」グラフでは、工程全体の所要時間を決めるクリティカルパス(最長路)が知りたい場面が多い。トポロジカル順に処理すれば、各頂点に到達する経路はすべて処理済みになるため、1回の走査で正確な最長距離が確定する。

## 仕組み

1. 入次数が0の頂点から順に取り出すトポロジカルソートで頂点を並べる
2. 始点の距離を0、他を未到達として、トポロジカル順に頂点を処理する
3. 頂点uを処理するとき、出辺u→vについて「dist[u]+重み」がdist[v]より大きければ更新し、前任者を記録する
4. 終点から前任者をたどって経路を復元する

## 特性・トレードオフ

- **負の重みでも正しい**: ダイクストラ法と違い、処理順序が依存関係で保証されるため符号を問わない
- **最短路にも使える**: 更新条件の不等号を逆にすればDAG上の最短路になる
- **使いどころ**: プロジェクト管理のクリティカルパス、ビルド依存の解析、動的計画法の土台として

## 使うときの注意

- 閉路があるとトポロジカル順序が存在せず、この方法は使えない。実装例はDAGであることを前提にし、閉路検出はしない(兼ねる場合は並べられた頂点数がVと一致するか確認する)。到達不能を表す距離-1は、最長距離自体が-1の場合と経路の空・非空で区別する
- 始点から到達できない頂点の距離は未定義のままになる

## 実装例(有向辺は [始点, 終点, 重み] の列で与え、(最長距離, 経路) を返す。到達できない場合は距離-1)

```python
from typing import List, Tuple


def dag_longest_path(n: int, edges: List[List[int]], start: int,
                     goal: int) -> Tuple[int, List[int]]:
    adj: List[List[Tuple[int, int]]] = [[] for _ in range(n)]
    indeg = [0] * n
    for u, v, w in edges:
        adj[u].append((v, w))
        indeg[v] += 1
    queue = [i for i in range(n) if indeg[i] == 0]
    topo = []
    while queue:
        u = queue.pop(0)
        topo.append(u)
        for v, _ in adj[u]:
            indeg[v] -= 1
            if indeg[v] == 0:
                queue.append(v)
    dist: List = [None] * n
    prev = [-1] * n
    dist[start] = 0
    for u in topo:
        if dist[u] is None:
            continue
        for v, w in adj[u]:
            if dist[v] is None or dist[u] + w > dist[v]:
                dist[v] = dist[u] + w
                prev[v] = u
    if dist[goal] is None:
        return -1, []
    path = []
    cur = goal
    while True:
        path.append(cur)
        if cur == start:
            break
        cur = prev[cur]
    return dist[goal], path[::-1]
```

```typescript
function dagLongestPath(
  n: number,
  edges: number[][],
  start: number,
  goal: number,
): [number, number[]] {
  const adj: [number, number][][] = Array.from({ length: n }, () => []);
  const indeg = new Array<number>(n).fill(0);
  for (const [u, v, w] of edges) {
    adj[u].push([v, w]);
    indeg[v]++;
  }
  const queue = Array.from({ length: n }, (_, i) => i).filter((i) => indeg[i] === 0);
  const topo: number[] = [];
  while (queue.length > 0) {
    const u = queue.shift()!;
    topo.push(u);
    for (const [v] of adj[u]) {
      indeg[v]--;
      if (indeg[v] === 0) queue.push(v);
    }
  }
  const dist: (number | null)[] = new Array(n).fill(null);
  const prev = new Array<number>(n).fill(-1);
  dist[start] = 0;
  for (const u of topo) {
    if (dist[u] === null) continue;
    for (const [v, w] of adj[u]) {
      if (dist[v] === null || dist[u]! + w > dist[v]!) {
        dist[v] = dist[u]! + w;
        prev[v] = u;
      }
    }
  }
  if (dist[goal] === null) return [-1, []];
  const path: number[] = [];
  let cur = goal;
  for (;;) {
    path.push(cur);
    if (cur === start) break;
    cur = prev[cur];
  }
  return [dist[goal]!, path.reverse()];
}
```

```cpp
#include <algorithm>
#include <cmath>
#include <functional>
#include <limits>
#include <numeric>
#include <set>
#include <utility>
#include <vector>

std::pair<int, std::vector<int>> dagLongestPath(
    int n, const std::vector<std::vector<int>>& edges, int start, int goal) {
    std::vector<std::vector<std::pair<int, int>>> adj(n);
    std::vector<int> indeg(n, 0);
    for (const auto& e : edges) {
        adj[e[0]].push_back({e[1], e[2]});
        indeg[e[1]]++;
    }
    std::vector<int> queue, topo;
    for (int i = 0; i < n; i++) if (indeg[i] == 0) queue.push_back(i);
    while (!queue.empty()) {
        int u = queue.front();
        queue.erase(queue.begin());
        topo.push_back(u);
        for (const auto& [v, w] : adj[u]) {
            if (--indeg[v] == 0) queue.push_back(v);
        }
    }
    const int NONE = std::numeric_limits<int>::min();
    std::vector<int> dist(n, NONE), prev(n, -1);
    dist[start] = 0;
    for (int u : topo) {
        if (dist[u] == NONE) continue;
        for (const auto& [v, w] : adj[u]) {
            if (dist[v] == NONE || dist[u] + w > dist[v]) {
                dist[v] = dist[u] + w;
                prev[v] = u;
            }
        }
    }
    if (dist[goal] == NONE) return {-1, {}};
    std::vector<int> path;
    int cur = goal;
    while (true) {
        path.push_back(cur);
        if (cur == start) break;
        cur = prev[cur];
    }
    std::reverse(path.begin(), path.end());
    return {dist[goal], path};
}
```

```rust
fn dag_longest_path(
    n: usize,
    edges: &[Vec<i32>],
    start: usize,
    goal: usize,
) -> (i32, Vec<i32>) {
    let mut adj: Vec<Vec<(usize, i32)>> = vec![Vec::new(); n];
    let mut indeg = vec![0usize; n];
    for e in edges {
        adj[e[0] as usize].push((e[1] as usize, e[2]));
        indeg[e[1] as usize] += 1;
    }
    let mut queue: Vec<usize> = (0..n).filter(|&i| indeg[i] == 0).collect();
    let mut topo: Vec<usize> = Vec::new();
    while !queue.is_empty() {
        let u = queue.remove(0);
        topo.push(u);
        for &(v, _) in &adj[u] {
            indeg[v] -= 1;
            if indeg[v] == 0 {
                queue.push(v);
            }
        }
    }
    let mut dist: Vec<Option<i32>> = vec![None; n];
    let mut prev = vec![usize::MAX; n];
    dist[start] = Some(0);
    for &u in &topo {
        if let Some(du) = dist[u] {
            for &(v, w) in &adj[u] {
                if dist[v].is_none() || du + w > dist[v].unwrap() {
                    dist[v] = Some(du + w);
                    prev[v] = u;
                }
            }
        }
    }
    match dist[goal] {
        None => (-1, Vec::new()),
        Some(d) => {
            let mut path = Vec::new();
            let mut cur = goal;
            loop {
                path.push(cur as i32);
                if cur == start {
                    break;
                }
                cur = prev[cur];
            }
            path.reverse();
            (d, path)
        }
    }
}
```

```csharp
static (int, List<int>) DagLongestPath(int n, int[][] edges, int start, int goal)
{
    var adj = new List<(int, int)>[n];
    var indeg = new int[n];
    for (int i = 0; i < n; i++) adj[i] = new List<(int, int)>();
    foreach (var e in edges)
    {
        adj[e[0]].Add((e[1], e[2]));
        indeg[e[1]]++;
    }
    var queue = new List<int>();
    for (int i = 0; i < n; i++) if (indeg[i] == 0) queue.Add(i);
    var topo = new List<int>();
    while (queue.Count > 0)
    {
        int u = queue[0];
        queue.RemoveAt(0);
        topo.Add(u);
        foreach (var (v, _) in adj[u])
            if (--indeg[v] == 0) queue.Add(v);
    }
    var dist = new int?[n];
    var prev = new int[n];
    for (int i = 0; i < n; i++) prev[i] = -1;
    dist[start] = 0;
    foreach (int u in topo)
    {
        if (dist[u] == null) continue;
        foreach (var (v, w) in adj[u])
        {
            if (dist[v] == null || dist[u]!.Value + w > dist[v]!.Value)
            {
                dist[v] = dist[u]!.Value + w;
                prev[v] = u;
            }
        }
    }
    if (dist[goal] == null) return (-1, new List<int>());
    var path = new List<int>();
    int cur = goal;
    while (true)
    {
        path.Add(cur);
        if (cur == start) break;
        cur = prev[cur];
    }
    path.Reverse();
    return (dist[goal]!.Value, path);
}
```
