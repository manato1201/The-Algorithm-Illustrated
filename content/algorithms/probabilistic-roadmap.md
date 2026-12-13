---
name: PRM(確率的ロードマップ法, Probabilistic Roadmap)
category: 制御・ロボティクス
subcategory: 経路計画
complexity: O(n² )(n個のサンプル点間の近傍衝突判定を含むロードマップ構築、クエリ自体はO(n log n)程度)
summary: configuration space上にランダムな点をサンプリングし、障害物を避けられる近傍点同士を結んで経路探索用のグラフ(ロードマップ)を事前に構築しておき、探索クエリのたびにそのグラフ上でグラフ探索するサンプリングベースの経路計画手法。
---

## 概要

[RRT](/algorithms/rrt)は探索木をその場でスタート地点から少しずつ伸ばしていく「クエリ駆動」の経路計画法であり、スタートとゴールが与えられるたびに一から木を構築し直す。1996年にLydia Kavrakiらが発表したPRM(確率的ロードマップ法)は、これとは異なる二段階のアプローチを取る——まず環境全体の**configuration space**(ロボットの取りうる姿勢・関節角の空間)にランダムな点を大量にサンプリングし、障害物を避けて直線的に(あるいは単純な補間で)接続できる近傍の点同士を辺で結んだ「ロードマップ」と呼ばれるグラフを、スタートやゴールに依存しない形で**事前に**構築しておく。実際に経路を求めたいとき(クエリのとき)は、スタート地点とゴール地点をロードマップに接続し、あとは通常のグラフ探索アルゴリズム([A*探索](/algorithms/a-star)など)でロードマップ上の最短経路を探すだけでよい——一度作ったロードマップは、同じ環境であればスタート・ゴールを変えて何度でも使い回せる点が最大の特徴である。

## 仕組み

1. **ロードマップ構築フェーズ**: configuration space上にランダムな点(configuration)を大量にサンプリングする。各サンプル点について、障害物と衝突していないかを確認し、衝突していれば破棄する(衝突していない点だけがロードマップの頂点候補になる)
2. 各サンプル点について、近傍の(距離が近い、あるいはk個の最近傍の)他のサンプル点との間に、障害物を避けて接続できるか(2点を結ぶ経路上のどの点も衝突しないか)を確認する
3. 衝突なく接続できる点同士を辺で結び、頂点の集合と辺の集合からなる無向グラフ(ロードマップ)を構築する——これで環境全体を覆う経路探索用のグラフが1つ完成する
4. **クエリフェーズ**: 実際に経路を求めたいスタート地点とゴール地点を、それぞれロードマップ上の近傍の頂点に(衝突なく接続できることを確認した上で)追加接続する
5. スタートからゴールまでの経路を、[A*探索](/algorithms/a-star)や[ダイクストラ法](/algorithms/dijkstra)のような通常のグラフ探索アルゴリズムでロードマップ上から見つける——ロードマップ自体は変わらないため、スタート・ゴールが変わるたびに手順4〜5だけを繰り返せばよい

## 特性・トレードオフ

- **計算量**: ロードマップ構築フェーズは、`n`個のサンプル点それぞれについて近傍点との衝突判定を行うため、素朴な実装では`O(n²)`(空間分割構造を使えばもっと効率化できる)。この構築コストは事前に1回だけ支払えばよく、構築後の各クエリはグラフ探索のコストである`O(n log n)`程度(効率的な優先度付きキューを使う場合)で済む
- **[RRT](/algorithms/rrt)との使い分け**: RRTはスタートからその場で木を伸ばす「シングルクエリ」向けの手法であり、1回の経路計画には効率的だが、スタートやゴールが変わるたびに一から木を再構築する必要がある。PRMは逆に、ロードマップの構築に相応のコストがかかる代わりに、**一度構築すれば同じ環境で何度も異なるスタート・ゴールのクエリに再利用できる**——工場内の同じ作業空間で毎回異なる位置間の経路を求めるロボットアームや、同じマップ上で多数の巡回ルートを計算したい搬送ロボットのように、同一環境に対して繰り返し経路計画クエリが発生する場面ではPRMが有利になる
- **狭い通路の弱点**: ランダムサンプリングに基づくため、幅の狭い通路(サンプル点がその通路内に偶然落ちる確率が低い領域)がロードマップに反映されにくいという弱点がある——この弱点を緩和するため、障害物の境界付近を重点的にサンプリングするなどの改良版(Gaussian PRM、Bridge Test PRMなど)が提案されている
- **確率的完全性**: [RRT](/algorithms/rrt)と同様、サンプル数を増やせば増やすほど、もし経路が存在するならほぼ確実にPRMのロードマップ上にもその経路が反映されることが理論的に保証されている(確率的完全性)。ただし最短性は保証されない——ロードマップ上のグラフ探索で得られる経路は、あくまで「サンプリングされた点を経由する経路の中での」最短経路である
- **使いどころ**: 同じ作業空間で繰り返し経路計画を行う産業用ロボットアーム(多自由度の関節空間での経路計画)、倉庫や工場フロアのように環境がほぼ固定された中で多数の搬送タスクを処理するAGV/AMRの経路計画、ゲームのNPCのナビゲーションメッシュ的な事前計算経路網、[RRT](/algorithms/rrt)や[RRT*](/algorithms/rrt-star)と並ぶサンプリングベース経路計画の代表的な比較対象

## 実装例

円形障害物のある2次元平面でロードマップを構築し、幅優先探索でスタートからゴールまでの経路を求める例。ロードマップは一度構築すれば、異なるスタート・ゴールのクエリに再利用できる。

```python
import math
import random
from collections import deque

Point = tuple[float, float]


def dist(a: Point, b: Point) -> float:
    return math.hypot(a[0] - b[0], a[1] - b[1])


def segment_hits_circle(p1: Point, p2: Point, center: Point, radius: float) -> bool:
    x1, y1 = p1
    x2, y2 = p2
    cx, cy = center
    dx, dy = x2 - x1, y2 - y1
    length2 = dx * dx + dy * dy
    if length2 == 0:
        return dist(p1, center) <= radius
    t = max(0.0, min(1.0, ((cx - x1) * dx + (cy - y1) * dy) / length2))
    closest = (x1 + t * dx, y1 + t * dy)
    return dist(closest, center) <= radius


def collision_free(p1: Point, p2: Point, obstacles) -> bool:
    return not any(segment_hits_circle(p1, p2, c, r) for c, r in obstacles)


class Roadmap:
    """一度構築すれば、複数のスタート・ゴールのクエリに使い回せるロードマップ。"""

    def __init__(self, obstacles, bounds, n_samples=300, k_neighbors=8, rng: random.Random | None = None):
        rng = rng or random.Random()
        self.obstacles = obstacles
        self.nodes: list[Point] = []
        self.edges: dict[int, list[int]] = {}

        while len(self.nodes) < n_samples:
            p = (rng.uniform(bounds[0], bounds[2]), rng.uniform(bounds[1], bounds[3]))
            if all(dist(p, c) > r for c, r in obstacles):  # 障害物内でない点だけ採用
                self.nodes.append(p)
                self.edges[len(self.nodes) - 1] = []

        for i, pi in enumerate(self.nodes):
            neighbors = sorted(range(len(self.nodes)), key=lambda j: dist(pi, self.nodes[j]))[1:k_neighbors + 1]
            for j in neighbors:
                if j not in self.edges[i] and collision_free(pi, self.nodes[j], obstacles):
                    self.edges[i].append(j)
                    self.edges[j].append(i)

    def _connect_temp_node(self, point: Point, k: int = 5) -> int:
        idx = len(self.nodes)
        self.nodes.append(point)
        self.edges[idx] = []
        neighbors = sorted(range(idx), key=lambda j: dist(point, self.nodes[j]))[:k]
        for j in neighbors:
            if collision_free(point, self.nodes[j], self.obstacles):
                self.edges[idx].append(j)
                self.edges[j].append(idx)
        return idx

    def query(self, start: Point, goal: Point) -> list[Point] | None:
        """スタート・ゴールをロードマップに接続し、幅優先探索で経路を求める。"""
        saved_nodes, saved_edges = len(self.nodes), {k: v[:] for k, v in self.edges.items()}
        start_idx = self._connect_temp_node(start)
        goal_idx = self._connect_temp_node(goal)

        parent = {start_idx: None}
        queue = deque([start_idx])
        found = False
        while queue:
            cur = queue.popleft()
            if cur == goal_idx:
                found = True
                break
            for nxt in self.edges[cur]:
                if nxt not in parent:
                    parent[nxt] = cur
                    queue.append(nxt)

        path = None
        if found:
            path = []
            idx = goal_idx
            while idx is not None:
                path.append(self.nodes[idx])
                idx = parent[idx]
            path.reverse()

        # 一時的に追加したスタート・ゴールのノードをロードマップから取り除く(再利用のため)
        self.nodes = self.nodes[:saved_nodes]
        self.edges = saved_edges
        return path
```

```typescript
type Point = [number, number];
type Obstacle = [Point, number];

function dist(a: Point, b: Point): number { return Math.hypot(a[0] - b[0], a[1] - b[1]); }

function segmentHitsCircle(p1: Point, p2: Point, center: Point, radius: number): boolean {
  const [x1, y1] = p1, [x2, y2] = p2, [cx, cy] = center;
  const dx = x2 - x1, dy = y2 - y1;
  const length2 = dx * dx + dy * dy;
  if (length2 === 0) return dist(p1, center) <= radius;
  const t = Math.max(0, Math.min(1, ((cx - x1) * dx + (cy - y1) * dy) / length2));
  const closest: Point = [x1 + t * dx, y1 + t * dy];
  return dist(closest, center) <= radius;
}
function collisionFree(p1: Point, p2: Point, obstacles: Obstacle[]): boolean {
  return !obstacles.some(([c, r]) => segmentHitsCircle(p1, p2, c, r));
}

class Roadmap {
  nodes: Point[] = [];
  edges: Map<number, number[]> = new Map();

  constructor(
    private obstacles: Obstacle[],
    bounds: [number, number, number, number],
    nSamples = 300,
    kNeighbors = 8,
    rng: () => number = Math.random,
  ) {
    while (this.nodes.length < nSamples) {
      const p: Point = [bounds[0] + rng() * (bounds[2] - bounds[0]), bounds[1] + rng() * (bounds[3] - bounds[1])];
      if (obstacles.every(([c, r]) => dist(p, c) > r)) {
        this.nodes.push(p);
        this.edges.set(this.nodes.length - 1, []);
      }
    }
    for (let i = 0; i < this.nodes.length; i++) {
      const pi = this.nodes[i];
      const neighbors = [...this.nodes.keys()]
        .filter((j) => j !== i)
        .sort((a, b) => dist(pi, this.nodes[a]) - dist(pi, this.nodes[b]))
        .slice(0, kNeighbors);
      for (const j of neighbors) {
        const edgesI = this.edges.get(i)!;
        if (!edgesI.includes(j) && collisionFree(pi, this.nodes[j], obstacles)) {
          edgesI.push(j);
          this.edges.get(j)!.push(i);
        }
      }
    }
  }

  private connectTempNode(point: Point, k = 5): number {
    const idx = this.nodes.length;
    this.nodes.push(point);
    this.edges.set(idx, []);
    const neighbors = [...Array(idx).keys()]
      .sort((a, b) => dist(point, this.nodes[a]) - dist(point, this.nodes[b]))
      .slice(0, k);
    for (const j of neighbors) {
      if (collisionFree(point, this.nodes[j], this.obstacles)) {
        this.edges.get(idx)!.push(j);
        this.edges.get(j)!.push(idx);
      }
    }
    return idx;
  }

  query(start: Point, goal: Point): Point[] | null {
    const savedNodesLen = this.nodes.length;
    const savedEdges = new Map([...this.edges].map(([k, v]) => [k, [...v]]));
    const startIdx = this.connectTempNode(start);
    const goalIdx = this.connectTempNode(goal);

    const parent = new Map<number, number | null>([[startIdx, null]]);
    const queue: number[] = [startIdx];
    let found = false;
    while (queue.length > 0) {
      const cur = queue.shift()!;
      if (cur === goalIdx) { found = true; break; }
      for (const nxt of this.edges.get(cur)!) {
        if (!parent.has(nxt)) {
          parent.set(nxt, cur);
          queue.push(nxt);
        }
      }
    }

    let path: Point[] | null = null;
    if (found) {
      path = [];
      let idx: number | null = goalIdx;
      while (idx !== null) {
        path.push(this.nodes[idx]);
        idx = parent.get(idx)!;
      }
      path.reverse();
    }

    this.nodes = this.nodes.slice(0, savedNodesLen);
    this.edges = savedEdges;
    return path;
  }
}
```

```cpp
#include <algorithm>
#include <array>
#include <cmath>
#include <cstdint>
#include <optional>
#include <queue>
#include <utility>
#include <vector>

using Point = std::pair<double, double>;
using Obstacle = std::pair<Point, double>;  // (中心, 半径)

// 固定シードで再現できる小さな自前の乱数(線形合同法)
struct SimpleRng {
    uint64_t state;
    explicit SimpleRng(uint64_t seed = 42) : state(seed ? seed : 1) {}
    double uniform(double lo, double hi) {
        state = state * 6364136223846793005ULL + 1442695040888963407ULL;
        return lo + (state >> 11) * (1.0 / 9007199254740992.0) * (hi - lo);
    }
};

double dist(Point a, Point b) { return std::hypot(a.first - b.first, a.second - b.second); }

bool segment_hits_circle(Point p1, Point p2, Point center, double radius) {
    double dx = p2.first - p1.first, dy = p2.second - p1.second;
    double length2 = dx * dx + dy * dy;
    if (length2 == 0) return dist(p1, center) <= radius;
    double t = std::max(0.0, std::min(1.0,
        ((center.first - p1.first) * dx + (center.second - p1.second) * dy) / length2));
    return dist({p1.first + t * dx, p1.second + t * dy}, center) <= radius;
}

bool collision_free(Point p1, Point p2, const std::vector<Obstacle>& obstacles) {
    for (const auto& [c, r] : obstacles)
        if (segment_hits_circle(p1, p2, c, r)) return false;
    return true;
}

// 一度構築すれば、複数のスタート・ゴールのクエリに使い回せるロードマップ
class Roadmap {
public:
    std::vector<Point> nodes;
    std::vector<std::vector<int>> edges;

    Roadmap(std::vector<Obstacle> obstacles, std::array<double, 4> bounds,
            int n_samples = 300, int k_neighbors = 8, uint64_t seed = 42)
        : obstacles_(std::move(obstacles)) {
        SimpleRng rng(seed);
        while ((int)nodes.size() < n_samples) {
            Point p = {rng.uniform(bounds[0], bounds[2]), rng.uniform(bounds[1], bounds[3])};
            bool outside = true;
            for (const auto& [c, r] : obstacles_) if (dist(p, c) <= r) outside = false;
            if (outside) { nodes.push_back(p); edges.emplace_back(); }  // 障害物内でない点だけ採用
        }
        for (int i = 0; i < (int)nodes.size(); i++)
            for (int j : nearest(nodes[i], i, k_neighbors))
                if (std::find(edges[i].begin(), edges[i].end(), j) == edges[i].end() &&
                    collision_free(nodes[i], nodes[j], obstacles_)) {
                    edges[i].push_back(j);
                    edges[j].push_back(i);
                }
    }

    // スタート・ゴールをロードマップに接続し、幅優先探索で経路を求める
    std::optional<std::vector<Point>> query(Point start, Point goal) {
        size_t saved_nodes = nodes.size();
        auto saved_edges = edges;
        int start_idx = connect_temp_node(start), goal_idx = connect_temp_node(goal);
        std::vector<int> parent(nodes.size(), -2);
        parent[start_idx] = -1;
        std::queue<int> queue;
        queue.push(start_idx);
        bool found = false;
        while (!queue.empty()) {
            int cur = queue.front(); queue.pop();
            if (cur == goal_idx) { found = true; break; }
            for (int nxt : edges[cur])
                if (parent[nxt] == -2) { parent[nxt] = cur; queue.push(nxt); }
        }
        std::optional<std::vector<Point>> path;
        if (found) {
            path = std::vector<Point>{};
            for (int idx = goal_idx; idx != -1; idx = parent[idx]) path->push_back(nodes[idx]);
            std::reverse(path->begin(), path->end());
        }
        // 一時的に追加したスタート・ゴールのノードをロードマップから取り除く(再利用のため)
        nodes.resize(saved_nodes);
        edges = saved_edges;
        return path;
    }

private:
    std::vector<Obstacle> obstacles_;

    std::vector<int> nearest(Point point, int exclude, int k) const {
        std::vector<int> idx;
        for (int i = 0; i < (int)nodes.size(); i++) if (i != exclude) idx.push_back(i);
        std::stable_sort(idx.begin(), idx.end(),
                         [&](int a, int b) { return dist(point, nodes[a]) < dist(point, nodes[b]); });
        if ((int)idx.size() > k) idx.resize(k);
        return idx;
    }

    int connect_temp_node(Point point, int k = 5) {
        int idx = (int)nodes.size();
        auto neighbors = nearest(point, idx, k);
        nodes.push_back(point);
        edges.emplace_back();
        for (int j : neighbors)
            if (collision_free(point, nodes[j], obstacles_)) {
                edges[idx].push_back(j);
                edges[j].push_back(idx);
            }
        return idx;
    }
};
```

```rust
use std::collections::VecDeque;

type Point = (f64, f64);
type Obstacle = (Point, f64); // (中心, 半径)

// 固定シードで再現できる小さな自前の乱数(線形合同法)
struct SimpleRng { state: u64 }

impl SimpleRng {
    fn new(seed: u64) -> Self { SimpleRng { state: if seed == 0 { 1 } else { seed } } }
    fn uniform(&mut self, lo: f64, hi: f64) -> f64 {
        self.state = self.state.wrapping_mul(6364136223846793005)
            .wrapping_add(1442695040888963407);
        lo + (self.state >> 11) as f64 * (1.0 / 9007199254740992.0) * (hi - lo)
    }
}

fn dist(a: Point, b: Point) -> f64 { (a.0 - b.0).hypot(a.1 - b.1) }

fn segment_hits_circle(p1: Point, p2: Point, center: Point, radius: f64) -> bool {
    let (dx, dy) = (p2.0 - p1.0, p2.1 - p1.1);
    let length2 = dx * dx + dy * dy;
    if length2 == 0.0 { return dist(p1, center) <= radius; }
    let t = (((center.0 - p1.0) * dx + (center.1 - p1.1) * dy) / length2).clamp(0.0, 1.0);
    dist((p1.0 + t * dx, p1.1 + t * dy), center) <= radius
}

fn collision_free(p1: Point, p2: Point, obstacles: &[Obstacle]) -> bool {
    !obstacles.iter().any(|&(c, r)| segment_hits_circle(p1, p2, c, r))
}

// 一度構築すれば、複数のスタート・ゴールのクエリに使い回せるロードマップ
struct Roadmap {
    obstacles: Vec<Obstacle>,
    nodes: Vec<Point>,
    edges: Vec<Vec<usize>>,
}

impl Roadmap {
    fn new(obstacles: Vec<Obstacle>, bounds: [f64; 4],
           n_samples: usize, k_neighbors: usize, seed: u64) -> Self {
        let mut rng = SimpleRng::new(seed);
        let mut rm = Roadmap { obstacles, nodes: Vec::new(), edges: Vec::new() };
        while rm.nodes.len() < n_samples {
            let p = (rng.uniform(bounds[0], bounds[2]), rng.uniform(bounds[1], bounds[3]));
            if rm.obstacles.iter().all(|&(c, r)| dist(p, c) > r) {  // 障害物内でない点だけ採用
                rm.nodes.push(p);
                rm.edges.push(Vec::new());
            }
        }
        for i in 0..rm.nodes.len() {
            for j in rm.nearest(rm.nodes[i], i, k_neighbors) {
                if !rm.edges[i].contains(&j)
                    && collision_free(rm.nodes[i], rm.nodes[j], &rm.obstacles) {
                    rm.edges[i].push(j);
                    rm.edges[j].push(i);
                }
            }
        }
        rm
    }

    fn nearest(&self, point: Point, exclude: usize, k: usize) -> Vec<usize> {
        let mut idx: Vec<usize> = (0..self.nodes.len()).filter(|&i| i != exclude).collect();
        idx.sort_by(|&a, &b| dist(point, self.nodes[a])
            .partial_cmp(&dist(point, self.nodes[b])).unwrap());
        idx.truncate(k);
        idx
    }

    fn connect_temp_node(&mut self, point: Point, k: usize) -> usize {
        let idx = self.nodes.len();
        let neighbors = self.nearest(point, idx, k);
        self.nodes.push(point);
        self.edges.push(Vec::new());
        for j in neighbors {
            if collision_free(point, self.nodes[j], &self.obstacles) {
                self.edges[idx].push(j);
                self.edges[j].push(idx);
            }
        }
        idx
    }

    // スタート・ゴールをロードマップに接続し、幅優先探索で経路を求める
    fn query(&mut self, start: Point, goal: Point) -> Option<Vec<Point>> {
        let saved_nodes = self.nodes.len();
        let saved_edges = self.edges.clone();
        let start_idx = self.connect_temp_node(start, 5);
        let goal_idx = self.connect_temp_node(goal, 5);
        let mut parent: Vec<Option<usize>> = vec![None; self.nodes.len()];
        let mut visited = vec![false; self.nodes.len()];
        visited[start_idx] = true;
        let mut queue = VecDeque::from([start_idx]);
        let mut found = false;
        while let Some(cur) = queue.pop_front() {
            if cur == goal_idx { found = true; break; }
            for &nxt in &self.edges[cur] {
                if !visited[nxt] {
                    visited[nxt] = true;
                    parent[nxt] = Some(cur);
                    queue.push_back(nxt);
                }
            }
        }
        let path = if found {
            let mut path = Vec::new();
            let mut idx = Some(goal_idx);
            while let Some(i) = idx { path.push(self.nodes[i]); idx = parent[i]; }
            path.reverse();
            Some(path)
        } else { None };
        // 一時的に追加したスタート・ゴールのノードをロードマップから取り除く(再利用のため)
        self.nodes.truncate(saved_nodes);
        self.edges = saved_edges;
        path
    }
}
```

```csharp
using System;
using System.Collections.Generic;
using System.Linq;
using Point = (double X, double Y);
using Obstacle = ((double X, double Y) Center, double Radius);

// 固定シードで再現できる小さな自前の乱数(線形合同法)
class SimpleRng
{
    private ulong _state;
    public SimpleRng(ulong seed = 42) { _state = seed == 0 ? 1 : seed; }
    public double Uniform(double lo, double hi)
    {
        _state = _state * 6364136223846793005UL + 1442695040888963407UL;
        return lo + (_state >> 11) * (1.0 / 9007199254740992.0) * (hi - lo);
    }
}

static class PrmGeometry
{
    public static double Dist(Point a, Point b) =>
        Math.Sqrt((a.X - b.X) * (a.X - b.X) + (a.Y - b.Y) * (a.Y - b.Y));

    public static bool SegmentHitsCircle(Point p1, Point p2, Point center, double radius)
    {
        double dx = p2.X - p1.X, dy = p2.Y - p1.Y;
        double length2 = dx * dx + dy * dy;
        if (length2 == 0) return Dist(p1, center) <= radius;
        double t = Math.Max(0, Math.Min(1,
            ((center.X - p1.X) * dx + (center.Y - p1.Y) * dy) / length2));
        return Dist((p1.X + t * dx, p1.Y + t * dy), center) <= radius;
    }

    public static bool CollisionFree(Point p1, Point p2, List<Obstacle> obstacles) =>
        !obstacles.Any(o => SegmentHitsCircle(p1, p2, o.Center, o.Radius));
}

// 一度構築すれば、複数のスタート・ゴールのクエリに使い回せるロードマップ
class Roadmap
{
    private readonly List<Obstacle> _obstacles;
    public List<Point> Nodes { get; } = new();
    public List<List<int>> Edges { get; private set; } = new();

    public Roadmap(List<Obstacle> obstacles, double[] bounds,
                   int nSamples = 300, int kNeighbors = 8, ulong seed = 42)
    {
        _obstacles = obstacles;
        var rng = new SimpleRng(seed);
        while (Nodes.Count < nSamples)
        {
            Point p = (rng.Uniform(bounds[0], bounds[2]), rng.Uniform(bounds[1], bounds[3]));
            if (obstacles.All(o => PrmGeometry.Dist(p, o.Center) > o.Radius))
            {   // 障害物内でない点だけ採用
                Nodes.Add(p);
                Edges.Add(new List<int>());
            }
        }
        for (int i = 0; i < Nodes.Count; i++)
            foreach (int j in Nearest(Nodes[i], i, kNeighbors))
                if (!Edges[i].Contains(j) &&
                    PrmGeometry.CollisionFree(Nodes[i], Nodes[j], obstacles))
                {
                    Edges[i].Add(j);
                    Edges[j].Add(i);
                }
    }

    private List<int> Nearest(Point point, int exclude, int k) =>
        Enumerable.Range(0, Nodes.Count).Where(i => i != exclude)
            .OrderBy(i => PrmGeometry.Dist(point, Nodes[i])).Take(k).ToList();

    private int ConnectTempNode(Point point, int k = 5)
    {
        int idx = Nodes.Count;
        var neighbors = Nearest(point, idx, k);
        Nodes.Add(point);
        Edges.Add(new List<int>());
        foreach (int j in neighbors)
            if (PrmGeometry.CollisionFree(point, Nodes[j], _obstacles))
            {
                Edges[idx].Add(j);
                Edges[j].Add(idx);
            }
        return idx;
    }

    // スタート・ゴールをロードマップに接続し、幅優先探索で経路を求める
    public List<Point>? Query(Point start, Point goal)
    {
        int savedNodes = Nodes.Count;
        var savedEdges = Edges.Select(e => new List<int>(e)).ToList();
        int startIdx = ConnectTempNode(start), goalIdx = ConnectTempNode(goal);
        var parent = new Dictionary<int, int?> { [startIdx] = null };
        var queue = new Queue<int>();
        queue.Enqueue(startIdx);
        bool found = false;
        while (queue.Count > 0)
        {
            int cur = queue.Dequeue();
            if (cur == goalIdx) { found = true; break; }
            foreach (int nxt in Edges[cur])
                if (!parent.ContainsKey(nxt)) { parent[nxt] = cur; queue.Enqueue(nxt); }
        }
        List<Point>? path = null;
        if (found)
        {
            path = new List<Point>();
            int? idx = goalIdx;
            while (idx is not null) { path.Add(Nodes[idx.Value]); idx = parent[idx.Value]; }
            path.Reverse();
        }
        // 一時的に追加したスタート・ゴールのノードをロードマップから取り除く(再利用のため)
        Nodes.RemoveRange(savedNodes, Nodes.Count - savedNodes);
        Edges = savedEdges;
        return path;
    }
}
```
