---
name: Steiner木の2近似
category: グラフ
subcategory: 最小全域木
complexity: O(T・(E log V)+T^2)(Tは端末数。実装例は素朴なダイクストラ法とPrim法でO(T・V^2+T^3)程度)
summary: 指定された端末だけを結ぶ最小の木を求めるSteiner木問題に対し、端末間の距離閉包の最小全域木を使うことで最適値の2倍以内を保証する近似法。
---

## 概要

拠点同士をネットワークで結ぶとき、拠点でない中継点を経由した方が総延長が短くなることがある。端末だけを結ぶ最小の木を求めるSteiner木問題はこの状況を表すが、NP困難であることが知られている。そこで実用上は近似が使われる。距離閉包の最小全域木による方法は、端末間の最短距離だけから木を作る単純さでありながら、最適値の2倍以内という保証を持つ古典的な近似である。

## 仕組み

1. 各端末からダイクストラ法を実行し、端末同士の最短距離を求める(距離閉包)
2. 端末を頂点、最短距離を重みとする完全グラフの最小全域木を求める
3. 最小全域木の各辺を、元のグラフでの最短路に展開する
4. 展開で重複した辺や不要な枝を取り除くと、端末を結ぶ木が得られる(実装例は距離閉包の最小全域木の費用だけを返し、展開後の木そのものは返さない。その費用は展開・剪定後の費用の上限になる)

## 特性・トレードオフ

- **2近似の保証**: 最適なSteiner木を2倍にたどると端末を巡る閉路ができ、その最小全域木はそれ以下になる、というのが保証の骨子
- **実装の単純さ**: 最短路と最小全域木という既存の道具だけで構成できる
- **使いどころ**: ネットワーク設計、配線、系統樹の近似など

## 使うときの注意

- 保証は2倍まで(より正確には2(1-1/T)倍)で、実際にはもっと良い解が出ることも多い。より良い近似比の手法も存在する。前提は無向グラフで辺重みが非負、端末同士が連結していること
- 端末が全頂点の場合は通常の最小全域木と一致する

## 実装例(無向辺は [端点, 端点, 重み]、端末の列を与え、距離閉包の最小全域木の費用を返す)

```python
from typing import List, Tuple


def steiner_approx(n: int, edges: List[List[int]],
                   terminals: List[int]) -> int:
    adj: List[List[Tuple[int, int]]] = [[] for _ in range(n)]
    for u, v, w in edges:
        adj[u].append((v, w))
        adj[v].append((u, w))

    def dijkstra(s: int) -> List[int]:
        dist = [10 ** 18] * n
        dist[s] = 0
        done = [False] * n
        for _ in range(n):
            u = -1
            for i in range(n):
                if not done[i] and (u == -1 or dist[i] < dist[u]):
                    u = i
            done[u] = True
            for v, w in adj[u]:
                if dist[u] + w < dist[v]:
                    dist[v] = dist[u] + w
        return dist

    # 距離閉包(端末間の最短距離)の最小全域木をPrim法で求める
    dists = {t: dijkstra(t) for t in terminals}
    in_tree = {terminals[0]}
    total = 0
    while len(in_tree) < len(terminals):
        best = None
        for u in in_tree:
            for v in terminals:
                if v not in in_tree and (best is None or dists[u][v] < best[0]):
                    best = (dists[u][v], v)
        total += best[0]
        in_tree.add(best[1])
    return total
```

```typescript
function steinerApprox(
  n: number,
  edges: number[][],
  terminals: number[],
): number {
  const adj: [number, number][][] = Array.from({ length: n }, () => []);
  for (const [u, v, w] of edges) {
    adj[u].push([v, w]);
    adj[v].push([u, w]);
  }
  const dijkstra = (s: number): number[] => {
    const dist = new Array<number>(n).fill(Infinity);
    dist[s] = 0;
    const done = new Array<boolean>(n).fill(false);
    for (let iter = 0; iter < n; iter++) {
      let u = -1;
      for (let i = 0; i < n; i++) {
        if (!done[i] && (u === -1 || dist[i] < dist[u])) u = i;
      }
      done[u] = true;
      for (const [v, w] of adj[u]) {
        if (dist[u] + w < dist[v]) dist[v] = dist[u] + w;
      }
    }
    return dist;
  };
  // 距離閉包(端末間の最短距離)の最小全域木をPrim法で求める
  const dists = new Map(terminals.map((t) => [t, dijkstra(t)]));
  const inTree = new Set<number>([terminals[0]]);
  let total = 0;
  while (inTree.size < terminals.length) {
    let best: [number, number] | null = null;
    for (const u of inTree) {
      for (const v of terminals) {
        if (!inTree.has(v) && (best === null || dists.get(u)![v] < best[0])) {
          best = [dists.get(u)![v], v];
        }
      }
    }
    total += best![0];
    inTree.add(best![1]);
  }
  return total;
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

int steinerApprox(int n, const std::vector<std::vector<int>>& edges,
                  const std::vector<int>& terminals) {
    std::vector<std::vector<std::pair<int, int>>> adj(n);
    for (const auto& e : edges) {
        adj[e[0]].push_back({e[1], e[2]});
        adj[e[1]].push_back({e[0], e[2]});
    }
    auto dijkstra = [&](int s) {
        std::vector<int> dist(n, 1000000000);
        dist[s] = 0;
        std::vector<bool> done(n, false);
        for (int iter = 0; iter < n; iter++) {
            int u = -1;
            for (int i = 0; i < n; i++) {
                if (!done[i] && (u == -1 || dist[i] < dist[u])) u = i;
            }
            done[u] = true;
            for (const auto& [v, w] : adj[u]) {
                if (dist[u] + w < dist[v]) dist[v] = dist[u] + w;
            }
        }
        return dist;
    };
    // 距離閉包(端末間の最短距離)の最小全域木をPrim法で求める
    std::vector<std::vector<int>> dists(n);
    for (int t : terminals) dists[t] = dijkstra(t);
    std::set<int> inTree = {terminals[0]};
    int total = 0;
    while (inTree.size() < terminals.size()) {
        int bestDist = std::numeric_limits<int>::max(), bestV = -1;
        for (int u : inTree) {
            for (int v : terminals) {
                if (!inTree.count(v) && dists[u][v] < bestDist) {
                    bestDist = dists[u][v];
                    bestV = v;
                }
            }
        }
        total += bestDist;
        inTree.insert(bestV);
    }
    return total;
}
```

```rust
use std::collections::BTreeSet;

fn steiner_approx(n: usize, edges: &[Vec<i32>], terminals: &[usize]) -> i32 {
    let mut adj: Vec<Vec<(usize, i32)>> = vec![Vec::new(); n];
    for e in edges {
        adj[e[0] as usize].push((e[1] as usize, e[2]));
        adj[e[1] as usize].push((e[0] as usize, e[2]));
    }
    let dijkstra = |s: usize| -> Vec<i32> {
        let mut dist = vec![i32::MAX / 2; n];
        dist[s] = 0;
        let mut done = vec![false; n];
        for _ in 0..n {
            let mut u = usize::MAX;
            for i in 0..n {
                if !done[i] && (u == usize::MAX || dist[i] < dist[u]) {
                    u = i;
                }
            }
            done[u] = true;
            for &(v, w) in &adj[u] {
                if dist[u] + w < dist[v] {
                    dist[v] = dist[u] + w;
                }
            }
        }
        dist
    };
    // 距離閉包(端末間の最短距離)の最小全域木をPrim法で求める
    let mut dists: Vec<Vec<i32>> = vec![Vec::new(); n];
    for &t in terminals {
        dists[t] = dijkstra(t);
    }
    let mut in_tree = BTreeSet::from([terminals[0]]);
    let mut total = 0;
    while in_tree.len() < terminals.len() {
        let mut best = (i32::MAX, usize::MAX);
        for &u in &in_tree {
            for &v in terminals {
                if !in_tree.contains(&v) && dists[u][v] < best.0 {
                    best = (dists[u][v], v);
                }
            }
        }
        total += best.0;
        in_tree.insert(best.1);
    }
    total
}
```

```csharp
static int SteinerApprox(int n, int[][] edges, int[] terminals)
{
    var adj = new List<(int, int)>[n];
    for (int i = 0; i < n; i++) adj[i] = new List<(int, int)>();
    foreach (var e in edges)
    {
        adj[e[0]].Add((e[1], e[2]));
        adj[e[1]].Add((e[0], e[2]));
    }
    int[] Dijkstra(int s)
    {
        var dist = new int[n];
        var done = new bool[n];
        for (int i = 0; i < n; i++) dist[i] = int.MaxValue / 2;
        dist[s] = 0;
        for (int iter = 0; iter < n; iter++)
        {
            int u = -1;
            for (int i = 0; i < n; i++)
                if (!done[i] && (u == -1 || dist[i] < dist[u])) u = i;
            done[u] = true;
            foreach (var (v, w) in adj[u])
                if (dist[u] + w < dist[v]) dist[v] = dist[u] + w;
        }
        return dist;
    }
    // 距離閉包(端末間の最短距離)の最小全域木をPrim法で求める
    var dists = new int[n][];
    foreach (int t in terminals) dists[t] = Dijkstra(t);
    var inTree = new HashSet<int> { terminals[0] };
    int total = 0;
    while (inTree.Count < terminals.Length)
    {
        int bestDist = int.MaxValue, bestV = -1;
        foreach (int u in inTree)
            foreach (int v in terminals)
                if (!inTree.Contains(v) && dists[u][v] < bestDist)
                {
                    bestDist = dists[u][v];
                    bestV = v;
                }
        total += bestDist;
        inTree.Add(bestV);
    }
    return total;
}
```
