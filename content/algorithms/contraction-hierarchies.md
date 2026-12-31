---
name: 縮約階層法(Contraction Hierarchies)
category: 探索
subcategory: グラフ・経路探索
complexity: O(n log n)(前処理)、O(log n)(クエリ、実用上ほぼ定数時間)
summary: 重要度の低い頂点から順に取り除き「近道」を張っておく前処理を施すことで、道路網のような巨大グラフでもクエリ時にはミリ秒未満で最短路を返せるようにする経路探索の高速化手法。
---

## 概要

カーナビやWeb地図サービスは、日本全国あるいは世界規模の道路網(数百万〜数十億の頂点を持つグラフ)に対して、ユーザーからのリクエストのたびにミリ秒単位で最短経路を返す必要がある。素朴なダイクストラ法やA*ではとても間に合わない。2008年にRobert Geisberger、Peter Sanders、Dominik Schultes、Daniel Delling が発表した縮約階層法(Contraction Hierarchies, CH)は、**「事前に頂点を1つずつ取り除きながら、取り除いた頂点を経由していた最短経路を保つための"近道(ショートカット)"を張っておく」**という前処理を行うことで、クエリ時には元のグラフのごく一部だけを見るだけで最短路を求められるようにする。

## 仕組み

1. 全頂点に「重要度」の順序を割り当てる(次数、周辺のショートカット増加数などのヒューリスティックで決める)
2. **重要度が最も低い頂点から順に、1つずつグラフから取り除く(縮約する)**
3. ある頂点vを取り除く際、「vを経由することでのみ実現できていた、まだ残っている頂点u-w間の最短経路」があれば、u-w間に直接つながる「ショートカット辺」を新たに追加する(このショートカットのコストはu→v→wの合計コストに等しい)
4. 全頂点を縮約し終えると、元のグラフにショートカット辺を加えた「拡張グラフ」と、各頂点の縮約順(階層のレベル)が得られる。これが前処理の成果物
5. クエリ時は、スタートとゴールそれぞれから、**「より重要度の高い頂点方向にだけ」辺をたどる双方向ダイクストラ法**を同時に実行する
6. 両方向の探索がある頂点で出会った時点で、その頂点を経由する最短経路が確定する(出会った地点の前後でショートカットを展開すれば元のグラフ上の実経路が得られる)

「重要度の低い脇道は早々に畳み込んでショートカットに置き換え、重要度の高い幹線道路だけを辿れば大部分の距離を一気に飛び越えられる」という直感が、道路網のような階層的な構造を持つグラフで劇的な高速化を生む。

## 特性・トレードオフ

- **計算量**: 前処理はO(n log n)程度(頂点数nに対して、ショートカット数を抑える重要度順序の計算を含む)。**クエリはO(log n)程度、実測では数百万頂点規模の道路網でもマイクロ秒〜ミリ秒単位**という圧倒的な速さになる
- **メモリとのトレードオフ**: ショートカット辺の追加により、元のグラフよりも辺の数が増える(実用上は元の辺数の2倍程度に収まるよう重要度順序が工夫されている)。前処理された拡張グラフを保持するメモリコストが発生する
- **静的グラフが前提**: 道路網のように大きく変化しない静的なグラフに向く。頂点や辺の追加・削除が頻繁だと前処理をやり直すコストが高くつく(部分的な再計算を行う動的CHの研究もある)
- **ALTやHPA*との位置づけ**: ALT(A* with landmarks)はヒューリスティックの改善、HPA*はクラスタ単位の階層化という別のアプローチだが、CHは「グラフそのものを縮約して階層構造を作る」という点で異なる。実運用のカーナビやルーティングエンジン(OSRMなど)ではCHやその発展形(CHASE、Customizable Route Planningなど)が広く採用されている
- **使いどころ**: カーナビ・地図サービスの最短経路検索、大規模な道路網や交通ネットワークでのリアルタイムルーティング、物流・配送最適化における巨大なグラフ上の距離計算の高速化

## 実装例

```python
import heapq
import math
from typing import Iterable

Node = str
Edge = tuple[Node, float]


def contract_graph(
    graph: dict[Node, list[Edge]], order: list[Node]
) -> tuple[dict[Node, list[Edge]], dict[Node, int]]:
    """簡略化した縮約処理: 重要度が低い順に頂点を取り除き、必要なショートカットを追加する"""
    aug_graph = {n: list(edges) for n, edges in graph.items()}
    rank = {node: i for i, node in enumerate(order)}
    remaining = set(graph.keys())

    for v in order:
        remaining.discard(v)
        preds = [(u, w) for u in remaining for (t, w) in aug_graph.get(u, []) if t == v]
        succs = [(t, w) for (t, w) in aug_graph.get(v, []) if t in remaining]
        for u, w_uv in preds:
            for w, w_vw in succs:
                shortcut_cost = w_uv + w_vw
                existing = next((c for (t, c) in aug_graph[u] if t == w), None)
                if existing is None or shortcut_cost < existing:
                    aug_graph[u].append((w, shortcut_cost))

    return aug_graph, rank


def bidirectional_ch_query(
    aug_graph: dict[Node, list[Edge]], rank: dict[Node, int], start: Node, goal: Node
) -> float | None:
    """重要度が上がる方向にのみ辺をたどる、双方向ダイクストラ法"""
    dist_f: dict[Node, float] = {start: 0.0}
    dist_b: dict[Node, float] = {goal: 0.0}
    pq_f: list[tuple[float, Node]] = [(0.0, start)]
    pq_b: list[tuple[float, Node]] = [(0.0, goal)]
    settled_f: set[Node] = set()
    settled_b: set[Node] = set()
    best = math.inf

    def step(pq: list[tuple[float, Node]], dist: dict[Node, float], settled: set[Node]) -> None:
        nonlocal best
        if not pq:
            return
        d, u = heapq.heappop(pq)
        if u in settled:
            return
        settled.add(u)
        if u in dist_f and u in dist_b:
            best = min(best, dist_f[u] + dist_b[u])
        for v, w in aug_graph.get(u, []):
            if rank.get(v, -1) > rank.get(u, -1):  # 重要度が高い方向にのみ進む
                nd = d + w
                if nd < dist.get(v, math.inf):
                    dist[v] = nd
                    heapq.heappush(pq, (nd, v))

    while pq_f or pq_b:
        step(pq_f, dist_f, settled_f)
        step(pq_b, dist_b, settled_b)
        if not pq_f and not pq_b:
            break

    return best if best != math.inf else None
```

```typescript
type Node = string;
type Edge = [Node, number];

function contractGraph(
  graph: Map<Node, Edge[]>,
  order: Node[]
): { augGraph: Map<Node, Edge[]>; rank: Map<Node, number> } {
  const augGraph = new Map<Node, Edge[]>();
  for (const [n, edges] of graph) augGraph.set(n, [...edges]);
  const rank = new Map<Node, number>(order.map((n, i) => [n, i]));
  const remaining = new Set(graph.keys());

  for (const v of order) {
    remaining.delete(v);
    const preds: [Node, number][] = [];
    for (const u of remaining) {
      for (const [t, w] of augGraph.get(u) ?? []) {
        if (t === v) preds.push([u, w]);
      }
    }
    const succs = (augGraph.get(v) ?? []).filter(([t]) => remaining.has(t));

    for (const [u, wUv] of preds) {
      for (const [w, wVw] of succs) {
        const shortcutCost = wUv + wVw;
        const edges = augGraph.get(u)!;
        const existing = edges.find(([t]) => t === w);
        if (!existing || shortcutCost < existing[1]) {
          edges.push([w, shortcutCost]);
        }
      }
    }
  }

  return { augGraph, rank };
}

function bidirectionalCHQuery(
  augGraph: Map<Node, Edge[]>,
  rank: Map<Node, number>,
  start: Node,
  goal: Node
): number | null {
  const distF = new Map<Node, number>([[start, 0]]);
  const distB = new Map<Node, number>([[goal, 0]]);
  const settledF = new Set<Node>();
  const settledB = new Set<Node>();
  let pqF: [number, Node][] = [[0, start]];
  let pqB: [number, Node][] = [[0, goal]];
  let best = Infinity;

  const step = (pq: [number, Node][], dist: Map<Node, number>, settled: Set<Node>): [number, Node][] => {
    if (pq.length === 0) return pq;
    pq.sort((a, b) => a[0] - b[0]);
    const [d, u] = pq.shift()!;
    if (settled.has(u)) return pq;
    settled.add(u);
    if (distF.has(u) && distB.has(u)) {
      best = Math.min(best, distF.get(u)! + distB.get(u)!);
    }
    for (const [v, w] of augGraph.get(u) ?? []) {
      if ((rank.get(v) ?? -1) > (rank.get(u) ?? -1)) {
        const nd = d + w;
        if (nd < (dist.get(v) ?? Infinity)) {
          dist.set(v, nd);
          pq.push([nd, v]);
        }
      }
    }
    return pq;
  };

  while (pqF.length > 0 || pqB.length > 0) {
    pqF = step(pqF, distF, settledF);
    pqB = step(pqB, distB, settledB);
  }

  return best !== Infinity ? best : null;
}
```

```cpp
#include <algorithm>
#include <limits>
#include <optional>
#include <queue>
#include <string>
#include <unordered_map>
#include <unordered_set>
#include <utility>
#include <vector>
#include <functional>

using Node = std::string;
using Edge = std::pair<Node, double>;
using Graph = std::unordered_map<Node, std::vector<Edge>>;

// 簡略化した縮約処理: 重要度が低い順に頂点を取り除き、必要なショートカットを追加する
std::pair<Graph, std::unordered_map<Node, int>> contractGraph(
    const Graph& graph, const std::vector<Node>& order) {
    Graph augGraph = graph;
    std::unordered_map<Node, int> rank;
    for (int i = 0; i < static_cast<int>(order.size()); ++i) rank[order[i]] = i;
    std::unordered_set<Node> remaining;
    for (const auto& [n, edges] : graph) remaining.insert(n);

    for (const Node& v : order) {
        remaining.erase(v);
        std::vector<Edge> preds, succs;
        for (const Node& u : remaining)
            for (const auto& [t, w] : augGraph[u])
                if (t == v) preds.push_back({u, w});
        auto vit = augGraph.find(v);
        if (vit != augGraph.end())
            for (const auto& [t, w] : vit->second)
                if (remaining.count(t)) succs.push_back({t, w});
        for (const auto& [u, wUv] : preds) {
            for (const auto& [w, wVw] : succs) {
                double shortcutCost = wUv + wVw;
                std::optional<double> existing;
                for (const auto& [t, c] : augGraph[u])
                    if (t == w) { existing = c; break; }
                if (!existing || shortcutCost < *existing)
                    augGraph[u].push_back({w, shortcutCost});
            }
        }
    }
    return {augGraph, rank};
}

// 重要度が上がる方向にのみ辺をたどる、双方向ダイクストラ法
std::optional<double> bidirectionalChQuery(
    const Graph& augGraph, const std::unordered_map<Node, int>& rank,
    const Node& start, const Node& goal) {
    std::unordered_map<Node, double> distF{{start, 0.0}}, distB{{goal, 0.0}};
    std::unordered_set<Node> settledF, settledB;
    using Item = std::pair<double, Node>;
    std::priority_queue<Item, std::vector<Item>, std::greater<Item>> pqF, pqB;
    pqF.push({0.0, start});
    pqB.push({0.0, goal});
    double best = std::numeric_limits<double>::infinity();
    auto rankOf = [&](const Node& n) {
        auto it = rank.find(n);
        return it == rank.end() ? -1 : it->second;
    };
    auto step = [&](std::priority_queue<Item, std::vector<Item>, std::greater<Item>>& pq,
                    std::unordered_map<Node, double>& dist,
                    std::unordered_set<Node>& settled) {
        if (pq.empty()) return;
        auto [d, u] = pq.top();
        pq.pop();
        if (settled.count(u)) return;
        settled.insert(u);
        if (distF.count(u) && distB.count(u))
            best = std::min(best, distF[u] + distB[u]);
        auto it = augGraph.find(u);
        if (it == augGraph.end()) return;
        for (const auto& [v, w] : it->second) {
            if (rankOf(v) > rankOf(u)) {  // 重要度が高い方向にのみ進む
                double nd = d + w;
                auto found = dist.find(v);
                if (found == dist.end() || nd < found->second) {
                    dist[v] = nd;
                    pq.push({nd, v});
                }
            }
        }
    };
    while (!pqF.empty() || !pqB.empty()) {
        step(pqF, distF, settledF);
        step(pqB, distB, settledB);
    }
    if (best == std::numeric_limits<double>::infinity()) return std::nullopt;
    return best;
}
```

```rust
use std::cmp::Ordering;
use std::collections::{BinaryHeap, HashMap, HashSet};

type Node = String;
type Edge = (Node, f64);
type Graph = HashMap<Node, Vec<Edge>>;

// 簡略化した縮約処理: 重要度が低い順に頂点を取り除き、必要なショートカットを追加する
fn contract_graph(graph: &Graph, order: &[Node]) -> (Graph, HashMap<Node, i32>) {
    let mut aug_graph: Graph = graph.clone();
    let rank: HashMap<Node, i32> =
        order.iter().enumerate().map(|(i, n)| (n.clone(), i as i32)).collect();
    let mut remaining: HashSet<Node> = graph.keys().cloned().collect();
    for v in order {
        remaining.remove(v);
        let mut preds: Vec<Edge> = Vec::new();
        for u in &remaining {
            for (t, w) in aug_graph.get(u).into_iter().flatten() {
                if t == v {
                    preds.push((u.clone(), *w));
                }
            }
        }
        let succs: Vec<Edge> = aug_graph
            .get(v)
            .into_iter()
            .flatten()
            .filter(|(t, _)| remaining.contains(t))
            .cloned()
            .collect();
        for (u, w_uv) in &preds {
            for (w, w_vw) in &succs {
                let shortcut_cost = w_uv + w_vw;
                let edges = aug_graph.entry(u.clone()).or_default();
                let existing = edges.iter().find(|(t, _)| t == w).map(|(_, c)| *c);
                if existing.is_none() || shortcut_cost < existing.unwrap() {
                    edges.push((w.clone(), shortcut_cost));
                }
            }
        }
    }
    (aug_graph, rank)
}
#[derive(PartialEq)]
struct State { dist: f64, node: Node }
impl Eq for State {}
impl Ord for State {
    fn cmp(&self, other: &Self) -> Ordering {
        // 最小ヒープにするため大小関係を反転させる(同点はノード名順)
        other
            .dist
            .partial_cmp(&self.dist)
            .unwrap_or(Ordering::Equal)
            .then_with(|| other.node.cmp(&self.node))
    }
}
impl PartialOrd for State {
    fn partial_cmp(&self, other: &Self) -> Option<Ordering> {
        Some(self.cmp(other))
    }
}

// 重要度が上がる方向にのみ辺をたどる、双方向ダイクストラ法
fn bidirectional_ch_query(
    aug_graph: &Graph,
    rank: &HashMap<Node, i32>,
    start: &str,
    goal: &str,
) -> Option<f64> {
    let mut dist_f: HashMap<Node, f64> = HashMap::from([(start.to_string(), 0.0)]);
    let mut dist_b: HashMap<Node, f64> = HashMap::from([(goal.to_string(), 0.0)]);
    let mut settled_f: HashSet<Node> = HashSet::new();
    let mut settled_b: HashSet<Node> = HashSet::new();
    let mut pq_f = BinaryHeap::from([State { dist: 0.0, node: start.to_string() }]);
    let mut pq_b = BinaryHeap::from([State { dist: 0.0, node: goal.to_string() }]);
    let mut best = f64::INFINITY;

    // 前向き・後ろ向きのどちらか1ステップ進める
    fn step(
        pq: &mut BinaryHeap<State>,
        dist: &mut HashMap<Node, f64>,
        settled: &mut HashSet<Node>,
        aug_graph: &Graph,
        rank: &HashMap<Node, i32>,
    ) -> Option<Node> {
        let State { dist: d, node: u } = pq.pop()?;
        if !settled.insert(u.clone()) {
            return None;
        }
        if let Some(edges) = aug_graph.get(&u) {
            for (v, w) in edges {
                // 重要度が高い方向にのみ進む
                if rank.get(v).copied().unwrap_or(-1) > rank.get(&u).copied().unwrap_or(-1) {
                    let nd = d + w;
                    if nd < *dist.get(v).unwrap_or(&f64::INFINITY) {
                        dist.insert(v.clone(), nd);
                        pq.push(State { dist: nd, node: v.clone() });
                    }
                }
            }
        }
        Some(u)
    }

    while !pq_f.is_empty() || !pq_b.is_empty() {
        if let Some(u) = step(&mut pq_f, &mut dist_f, &mut settled_f, aug_graph, rank) {
            if let (Some(&df), Some(&db)) = (dist_f.get(&u), dist_b.get(&u)) {
                best = best.min(df + db);
            }
        }
        if let Some(u) = step(&mut pq_b, &mut dist_b, &mut settled_b, aug_graph, rank) {
            if let (Some(&df), Some(&db)) = (dist_f.get(&u), dist_b.get(&u)) {
                best = best.min(df + db);
            }
        }
    }
    if best == f64::INFINITY { None } else { Some(best) }
}
```

```csharp
using System;
using System.Collections.Generic;

using Graph = System.Collections.Generic.Dictionary<string, System.Collections.Generic.List<(string to, double weight)>>;

// 簡略化した縮約処理: 重要度が低い順に頂点を取り除き、必要なショートカットを追加する
static (Graph augGraph, Dictionary<string, int> rank) ContractGraph(
    Graph graph, List<string> order)
{
    var augGraph = new Graph();
    foreach (var (n, edges) in graph) augGraph[n] = new List<(string, double)>(edges);
    var rank = new Dictionary<string, int>();
    for (int i = 0; i < order.Count; i++) rank[order[i]] = i;
    var remaining = new HashSet<string>(graph.Keys);

    foreach (string v in order)
    {
        remaining.Remove(v);
        var preds = new List<(string, double)>();
        foreach (string u in remaining)
            if (augGraph.TryGetValue(u, out var es))
                foreach (var (t, w) in es)
                    if (t == v) preds.Add((u, w));
        var succs = new List<(string, double)>();
        if (augGraph.TryGetValue(v, out var vEdges))
            foreach (var e in vEdges)
                if (remaining.Contains(e.to)) succs.Add(e);

        foreach (var (u, wUv) in preds)
            foreach (var (w, wVw) in succs)
            {
                double shortcutCost = wUv + wVw;
                double? existing = null;
                foreach (var (t, c) in augGraph[u])
                    if (t == w) { existing = c; break; }
                if (existing is null || shortcutCost < existing)
                    augGraph[u].Add((w, shortcutCost));
            }
    }
    return (augGraph, rank);
}

// 重要度が上がる方向にのみ辺をたどる、双方向ダイクストラ法
static double? BidirectionalChQuery(
    Graph augGraph, Dictionary<string, int> rank, string start, string goal)
{
    var distF = new Dictionary<string, double> { [start] = 0 };
    var distB = new Dictionary<string, double> { [goal] = 0 };
    var settledF = new HashSet<string>();
    var settledB = new HashSet<string>();
    var pqF = new PriorityQueue<string, (double, string)>();
    var pqB = new PriorityQueue<string, (double, string)>();
    pqF.Enqueue(start, (0, start));
    pqB.Enqueue(goal, (0, goal));
    double best = double.PositiveInfinity;
    int RankOf(string n) => rank.TryGetValue(n, out var r) ? r : -1;

    void Step(PriorityQueue<string, (double, string)> pq,
              Dictionary<string, double> dist, HashSet<string> settled)
    {
        if (pq.Count == 0) return;
        pq.TryDequeue(out string? u, out var prio);
        if (u is null || settled.Contains(u)) return;
        settled.Add(u);
        if (distF.TryGetValue(u, out var df) && distB.TryGetValue(u, out var db))
            best = Math.Min(best, df + db);
        if (!augGraph.TryGetValue(u, out var edges)) return;
        foreach (var (v, w) in edges)
        {
            if (RankOf(v) > RankOf(u))  // 重要度が高い方向にのみ進む
            {
                double nd = prio.Item1 + w;
                if (!dist.TryGetValue(v, out var cur) || nd < cur)
                {
                    dist[v] = nd;
                    pq.Enqueue(v, (nd, v));
                }
            }
        }
    }

    while (pqF.Count > 0 || pqB.Count > 0)
    {
        Step(pqF, distF, settledF);
        Step(pqB, distB, settledB);
    }
    return best == double.PositiveInfinity ? null : best;
}
```
