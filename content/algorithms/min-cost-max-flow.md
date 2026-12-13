---
name: 最小費用流(逐次最短路法)
category: グラフ
subcategory: 最大流・マッチング
complexity: O(F・V・E)(Fは送る流量。整数容量で1回に少なくとも1単位流れる場合。ベルマン・フォード法で増加路を探す場合)
summary: 容量と単位費用を持つネットワークで、指定量の流量を最小の総費用で送る問題を、残余グラフ上の最安の増加路を繰り返し流すことで解く。
---

## 概要

物流や割り当てでは「どれだけ流せるか」だけでなく「いくらかかるか」が重要になる。最大流だけでは高価な辺を平気で使ってしまうため、流量を固定したうえで総費用を最小化する最小費用流が必要になった。逐次最短路法は、最大流の増加路の考え方に費用を持ち込んだ素直な解法で、各回「その時点で最も安い増加路」を選んで流す。後から安い経路が現れても、残余グラフの逆辺が過去の選択を取り消す道を残してくれるため、貪欲に見えて最適解に到達する。

## 仕組み

1. 各辺に容量と単位費用を持たせ、逆向きの残余辺には元の費用の符号を反転した費用(流した分を取り消すと費用が戻る。元の費用が負なら逆辺は正になる)を付ける
2. 残余グラフ上で始点から終点への最安の増加路をベルマン・フォード法で探す(逆辺の費用が負になりうるためダイクストラ法はそのまま使えない)
3. 増加路のボトルネック容量だけ流し、累計流量と累計費用を更新する
4. 指定流量に達するか、増加路が無くなるまで繰り返す

## 特性・トレードオフ

- **最適性の根拠**: 常に最安の増加路を選ぶと、残余グラフに負閉路が生じないことが保たれ、それが最小費用の条件と一致する
- **計算量**: 増加1回ごとに最短路計算が要るため流量Fに比例する。ポテンシャルを用いてダイクストラ法に置き換えると1回あたりO(E log V)まで速くできる
- **使いどころ**: 輸送計画、二部マッチングの費用付き版(割り当て問題)、ネットワーク設計など

## 使うときの注意

- 負の費用を持つ辺があってもベルマン・フォード法なら扱えるが、ダイクストラ法に置き換える場合は初期ポテンシャルの計算が要る。初期の残余グラフに到達可能な負閉路があると、逐次最短路法だけでは最適性が保証されない(容量が有界なら最小費用自体は定まるが、負閉路の消去などが別途要る)
- 流量が大きいと増加回数が増える。容量スケーリングなどの高速化手法が別にある

## 実装例(辺は [始点, 終点, 容量, 単位費用] の列で与え、[送れた流量, 総費用] を返す)

```python
from typing import List, Tuple


def min_cost_flow(n: int, edges: List[List[int]], source: int, sink: int,
                  max_flow: int) -> List[int]:
    # 残余グラフ: [to, rev, cap, cost]
    graph: List[List[List[int]]] = [[] for _ in range(n)]
    for u, v, cap, cost in edges:
        graph[u].append([v, len(graph[v]), cap, cost])
        graph[v].append([u, len(graph[u]) - 1, 0, -cost])
    flow = 0
    total = 0
    INF = 10 ** 18
    while flow < max_flow:
        dist = [INF] * n
        prev_v = [-1] * n
        prev_e = [-1] * n
        dist[source] = 0
        # 逆辺の費用が負になりうるためベルマン・フォードで最安増加路を探す
        for _ in range(n):
            updated = False
            for u in range(n):
                if dist[u] == INF:
                    continue
                for i, e in enumerate(graph[u]):
                    if e[2] > 0 and dist[u] + e[3] < dist[e[0]]:
                        dist[e[0]] = dist[u] + e[3]
                        prev_v[e[0]] = u
                        prev_e[e[0]] = i
                        updated = True
            if not updated:
                break
        if dist[sink] == INF:
            break
        add = max_flow - flow
        v = sink
        while v != source:
            add = min(add, graph[prev_v[v]][prev_e[v]][2])
            v = prev_v[v]
        v = sink
        while v != source:
            e = graph[prev_v[v]][prev_e[v]]
            e[2] -= add
            graph[v][e[1]][2] += add
            v = prev_v[v]
        flow += add
        total += add * dist[sink]
    return [flow, total]
```

```typescript
function minCostFlow(
  n: number,
  edges: number[][],
  source: number,
  sink: number,
  maxFlow: number,
): number[] {
  // 残余グラフ: [to, rev, cap, cost]
  const graph: number[][][] = Array.from({ length: n }, () => []);
  for (const [u, v, cap, cost] of edges) {
    graph[u].push([v, graph[v].length, cap, cost]);
    graph[v].push([u, graph[u].length - 1, 0, -cost]);
  }
  let flow = 0;
  let total = 0;
  while (flow < maxFlow) {
    const dist = new Array<number>(n).fill(Infinity);
    const prevV = new Array<number>(n).fill(-1);
    const prevE = new Array<number>(n).fill(-1);
    dist[source] = 0;
    // 逆辺の費用が負になりうるためベルマン・フォードで最安増加路を探す
    for (let iter = 0; iter < n; iter++) {
      let updated = false;
      for (let u = 0; u < n; u++) {
        if (dist[u] === Infinity) continue;
        graph[u].forEach((e, i) => {
          if (e[2] > 0 && dist[u] + e[3] < dist[e[0]]) {
            dist[e[0]] = dist[u] + e[3];
            prevV[e[0]] = u;
            prevE[e[0]] = i;
            updated = true;
          }
        });
      }
      if (!updated) break;
    }
    if (dist[sink] === Infinity) break;
    let add = maxFlow - flow;
    for (let v = sink; v !== source; v = prevV[v]) {
      add = Math.min(add, graph[prevV[v]][prevE[v]][2]);
    }
    for (let v = sink; v !== source; v = prevV[v]) {
      const e = graph[prevV[v]][prevE[v]];
      e[2] -= add;
      graph[v][e[1]][2] += add;
    }
    flow += add;
    total += add * dist[sink];
  }
  return [flow, total];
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

std::vector<int> minCostFlow(int n, const std::vector<std::vector<int>>& edges,
                             int source, int sink, int maxFlow) {
    // 残余グラフ: [to, rev, cap, cost]
    std::vector<std::vector<std::vector<int>>> graph(n);
    for (const auto& e : edges) {
        int u = e[0], v = e[1], cap = e[2], cost = e[3];
        graph[u].push_back({v, (int)graph[v].size(), cap, cost});
        graph[v].push_back({u, (int)graph[u].size() - 1, 0, -cost});
    }
    const int INF = 1e9;
    int flow = 0, total = 0;
    while (flow < maxFlow) {
        std::vector<int> dist(n, INF), prevV(n, -1), prevE(n, -1);
        dist[source] = 0;
        // 逆辺の費用が負になりうるためベルマン・フォードで最安増加路を探す
        for (int iter = 0; iter < n; iter++) {
            bool updated = false;
            for (int u = 0; u < n; u++) {
                if (dist[u] == INF) continue;
                for (int i = 0; i < (int)graph[u].size(); i++) {
                    const auto& e = graph[u][i];
                    if (e[2] > 0 && dist[u] + e[3] < dist[e[0]]) {
                        dist[e[0]] = dist[u] + e[3];
                        prevV[e[0]] = u;
                        prevE[e[0]] = i;
                        updated = true;
                    }
                }
            }
            if (!updated) break;
        }
        if (dist[sink] == INF) break;
        int add = maxFlow - flow;
        for (int v = sink; v != source; v = prevV[v]) {
            add = std::min(add, graph[prevV[v]][prevE[v]][2]);
        }
        for (int v = sink; v != source; v = prevV[v]) {
            auto& e = graph[prevV[v]][prevE[v]];
            e[2] -= add;
            graph[v][e[1]][2] += add;
        }
        flow += add;
        total += add * dist[sink];
    }
    return {flow, total};
}
```

```rust
fn min_cost_flow(
    n: usize,
    edges: &[Vec<i32>],
    source: usize,
    sink: usize,
    max_flow: i32,
) -> Vec<i32> {
    // 残余グラフ: [to, rev, cap, cost]
    let mut graph: Vec<Vec<[i32; 4]>> = vec![Vec::new(); n];
    for e in edges {
        let (u, v, cap, cost) = (e[0] as usize, e[1] as usize, e[2], e[3]);
        let (rev_u, rev_v) = (graph[u].len() as i32, graph[v].len() as i32);
        graph[u].push([v as i32, rev_v, cap, cost]);
        graph[v].push([u as i32, rev_u, 0, -cost]);
    }
    let mut flow = 0;
    let mut total = 0;
    while flow < max_flow {
        let mut dist = vec![i32::MAX; n];
        let mut prev_v = vec![usize::MAX; n];
        let mut prev_e = vec![0usize; n];
        dist[source] = 0;
        // 逆辺の費用が負になりうるためベルマン・フォードで最安増加路を探す
        for _ in 0..n {
            let mut updated = false;
            for u in 0..n {
                if dist[u] == i32::MAX {
                    continue;
                }
                for i in 0..graph[u].len() {
                    let e = graph[u][i];
                    if e[2] > 0 && dist[u] + e[3] < dist[e[0] as usize] {
                        dist[e[0] as usize] = dist[u] + e[3];
                        prev_v[e[0] as usize] = u;
                        prev_e[e[0] as usize] = i;
                        updated = true;
                    }
                }
            }
            if !updated {
                break;
            }
        }
        if dist[sink] == i32::MAX {
            break;
        }
        let mut add = max_flow - flow;
        let mut v = sink;
        while v != source {
            add = add.min(graph[prev_v[v]][prev_e[v]][2]);
            v = prev_v[v];
        }
        let mut v = sink;
        while v != source {
            let e = graph[prev_v[v]][prev_e[v]];
            graph[prev_v[v]][prev_e[v]][2] -= add;
            graph[v][e[1] as usize][2] += add;
            v = prev_v[v];
        }
        flow += add;
        total += add * dist[sink];
    }
    vec![flow, total]
}
```

```csharp
static int[] MinCostFlow(int n, int[][] edges, int source, int sink, int maxFlow)
{
    // 残余グラフ: [to, rev, cap, cost]
    var graph = new List<int[]>[n];
    for (int i = 0; i < n; i++) graph[i] = new List<int[]>();
    foreach (var e in edges)
    {
        int u = e[0], v = e[1], cap = e[2], cost = e[3];
        graph[u].Add(new[] { v, graph[v].Count, cap, cost });
        graph[v].Add(new[] { u, graph[u].Count - 1, 0, -cost });
    }
    int flow = 0, total = 0;
    while (flow < maxFlow)
    {
        var dist = new int[n];
        var prevV = new int[n];
        var prevE = new int[n];
        for (int i = 0; i < n; i++) { dist[i] = int.MaxValue; prevV[i] = -1; }
        dist[source] = 0;
        // 逆辺の費用が負になりうるためベルマン・フォードで最安増加路を探す
        for (int iter = 0; iter < n; iter++)
        {
            bool updated = false;
            for (int u = 0; u < n; u++)
            {
                if (dist[u] == int.MaxValue) continue;
                for (int i = 0; i < graph[u].Count; i++)
                {
                    var e = graph[u][i];
                    if (e[2] > 0 && dist[u] + e[3] < dist[e[0]])
                    {
                        dist[e[0]] = dist[u] + e[3];
                        prevV[e[0]] = u;
                        prevE[e[0]] = i;
                        updated = true;
                    }
                }
            }
            if (!updated) break;
        }
        if (dist[sink] == int.MaxValue) break;
        int add = maxFlow - flow;
        for (int v = sink; v != source; v = prevV[v])
            add = Math.Min(add, graph[prevV[v]][prevE[v]][2]);
        for (int v = sink; v != source; v = prevV[v])
        {
            var e = graph[prevV[v]][prevE[v]];
            e[2] -= add;
            graph[v][e[1]][2] += add;
        }
        flow += add;
        total += add * dist[sink];
    }
    return new[] { flow, total };
}
```
