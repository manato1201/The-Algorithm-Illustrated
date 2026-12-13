---
name: KD-Tree近似最近傍探索(Approximate Nearest Neighbor with KD-Tree)
category: 情報検索・ランキング
subcategory: 近似検索
complexity: O(log n)(近似探索、探索打ち切りあり)
summary: 座標軸に沿って空間を再帰的に分割するkd-treeを、探索するノード数に上限を設けて打ち切ることで高速な近似最近傍探索に転用する手法。
---

## 概要

kd-tree(k-dimensional tree)は1975年にJon Bentleyが考案した古典的な空間分割データ構造で、本来は正確な最近傍探索のために設計された。しかし高次元データでは**次元の呪い**により、正確な探索がほぼ総当たりに近い計算量まで劣化してしまう。そこで実務では、探索を打ち切る**バックトラック回数の上限(または優先度探索の予算)**を設けることで、多少の精度を犠牲にする代わりに大幅な高速化を実現する「近似最近傍探索」としてkd-treeを使う手法が広く採用されている。FLANNライブラリのkd-treeベースの近似探索や、OpenCVの特徴点マッチングなどで実用化されている。

## 仕組み

1. データ点集合を、分散が最大の座標軸を基準に中央値で2分割し、これを再帰的に繰り返して二分木を構築する(各ノードは分割軸と分割値を持つ)
2. 検索時には、クエリ点に対してルートから木を降り、クエリ点がどちら側にあるかに従って葉ノードまで到達する(この葉に含まれる点が第一候補)
3. 葉に到達したら、優先度付きキューに「まだ探索していない兄弟部分木」を、クエリ点から分割境界までの距離が近い順に積んでおく
4. **正確な最近傍探索**では、キューにある全ての有望な部分木を探索し尽くすまで続けるが、**近似探索**では、探索したノード数(またはバックトラック回数)があらかじめ決めた上限に達した時点で打ち切り、その時点での最良候補を近似解として返す
5. 複数のkd-treeをランダムな軸選択で構築し(ランダム化kd-forest)、それらを並行して探索することで、1本の木の探索精度の限界を補い、近似精度を高める手法もよく併用される

## 特性・トレードオフ

- **計算量**: 木の構築はO(n log n)。探索は打ち切り上限を固定すればO(上限)、つまり事実上O(log n)〜定数時間に近い挙動になるが、精度とのトレードオフになる
- **正確な最近傍探索との違い**: 打ち切りなしの正確な探索は低次元では高速だが、高次元(数十次元以上)では総当たりに近い計算量まで劣化する。近似探索は打ち切りによってこの劣化を回避する代わりに、正解を見逃すリスクを許容する
- **HNSWとの違い**: HNSWは多層グラフで探索するのに対し、kd-treeは軸に沿った空間分割木である。一般に高次元・大規模データではHNSWの方が再現率と速度のバランスに優れるが、kd-treeは実装がシンプルで低〜中次元データでは依然として実用的
- **使いどころ**: 画像特徴点(SIFT/ORBなど)のマッチング、低〜中次元(数十次元程度)の埋め込みベクトル検索、FLANNライブラリを用いたコンピュータビジョン応用

## 実装例

```python
import math
from dataclasses import dataclass


@dataclass
class KdNode:
    point: int
    axis: int
    left: "KdNode | None" = None
    right: "KdNode | None" = None


def build_kd_tree(points: list[int], vectors: list[list[float]], depth: int = 0) -> KdNode | None:
    if not points:
        return None
    dim = len(vectors[0])
    axis = depth % dim
    points_sorted = sorted(points, key=lambda p: vectors[p][axis])
    mid = len(points_sorted) // 2

    node = KdNode(point=points_sorted[mid], axis=axis)
    node.left = build_kd_tree(points_sorted[:mid], vectors, depth + 1)
    node.right = build_kd_tree(points_sorted[mid + 1 :], vectors, depth + 1)
    return node


def approximate_nn_search(
    root: KdNode, vectors: list[list[float]], query: list[float], max_visits: int = 50
) -> tuple[int, float] | None:
    """探索ノード数に上限を設け、打ち切ることで近似最近傍を高速に求める。"""
    best: tuple[int, float] | None = None
    visits = 0

    def dist(p: int) -> float:
        return math.sqrt(sum((vectors[p][i] - query[i]) ** 2 for i in range(len(query))))

    def search(node: KdNode | None) -> None:
        nonlocal best, visits
        if node is None or visits >= max_visits:
            return
        visits += 1

        d = dist(node.point)
        if best is None or d < best[1]:
            best = (node.point, d)

        diff = query[node.axis] - vectors[node.point][node.axis]
        near, far = (node.left, node.right) if diff < 0 else (node.right, node.left)
        search(near)
        # 分割境界までの距離が現在の最良より近い場合のみ、反対側も探索する
        if best is None or abs(diff) < best[1]:
            search(far)

    search(root)
    return best
```

```typescript
interface KdNode {
  point: number;
  axis: number;
  left?: KdNode;
  right?: KdNode;
}

function buildKdTree(points: number[], vectors: number[][], depth = 0): KdNode | undefined {
  if (points.length === 0) return undefined;
  const dim = vectors[0].length;
  const axis = depth % dim;
  const sorted = [...points].sort((a, b) => vectors[a][axis] - vectors[b][axis]);
  const mid = Math.floor(sorted.length / 2);

  return {
    point: sorted[mid],
    axis,
    left: buildKdTree(sorted.slice(0, mid), vectors, depth + 1),
    right: buildKdTree(sorted.slice(mid + 1), vectors, depth + 1),
  };
}

function approximateNnSearch(
  root: KdNode,
  vectors: number[][],
  query: number[],
  maxVisits = 50,
): [number, number] | null {
  let best: [number, number] | null = null;
  let visits = 0;

  const dist = (p: number): number => {
    let sum = 0;
    for (let i = 0; i < query.length; i++) sum += (vectors[p][i] - query[i]) ** 2;
    return Math.sqrt(sum);
  };

  function search(node: KdNode | undefined): void {
    if (!node || visits >= maxVisits) return;
    visits++;

    const d = dist(node.point);
    if (!best || d < best[1]) best = [node.point, d];

    const diff = query[node.axis] - vectors[node.point][node.axis];
    const [near, far] = diff < 0 ? [node.left, node.right] : [node.right, node.left];
    search(near);
    // 分割境界までの距離が現在の最良より近い場合のみ、反対側も探索する
    if (!best || Math.abs(diff) < best[1]) search(far);
  }

  search(root);
  return best;
}
```

```cpp
#include <algorithm>
#include <cmath>
#include <functional>
#include <memory>
#include <optional>
#include <utility>
#include <vector>

struct KdNode {
    int point;
    int axis;
    std::unique_ptr<KdNode> left;
    std::unique_ptr<KdNode> right;
};

std::unique_ptr<KdNode> buildKdTree(
    std::vector<int> points,
    const std::vector<std::vector<double>>& vectors,
    int depth = 0) {
    if (points.empty()) return nullptr;
    const int dim = static_cast<int>(vectors[0].size());
    const int axis = depth % dim;
    // 同値の順序をPython版に合わせるため安定ソートを使う
    std::stable_sort(points.begin(), points.end(), [&](int a, int b) {
        return vectors[a][axis] < vectors[b][axis];
    });
    const std::size_t mid = points.size() / 2;

    auto node = std::make_unique<KdNode>(KdNode{points[mid], axis, nullptr, nullptr});
    node->left = buildKdTree(
        std::vector<int>(points.begin(), points.begin() + mid), vectors, depth + 1);
    node->right = buildKdTree(
        std::vector<int>(points.begin() + mid + 1, points.end()), vectors, depth + 1);
    return node;
}

// 探索ノード数に上限を設け、打ち切ることで近似最近傍を高速に求める
std::optional<std::pair<int, double>> approximateNnSearch(
    const KdNode* root,
    const std::vector<std::vector<double>>& vectors,
    const std::vector<double>& query,
    int maxVisits = 50) {
    std::optional<std::pair<int, double>> best;
    int visits = 0;

    auto dist = [&](int p) {
        double sum = 0.0;
        for (std::size_t i = 0; i < query.size(); ++i) {
            double diff = vectors[p][i] - query[i];
            sum += diff * diff;
        }
        return std::sqrt(sum);
    };

    std::function<void(const KdNode*)> search = [&](const KdNode* node) {
        if (node == nullptr || visits >= maxVisits) return;
        ++visits;

        double d = dist(node->point);
        if (!best || d < best->second) best = std::make_pair(node->point, d);

        double diff = query[node->axis] - vectors[node->point][node->axis];
        const KdNode* nearSide = diff < 0 ? node->left.get() : node->right.get();
        const KdNode* farSide = diff < 0 ? node->right.get() : node->left.get();
        search(nearSide);
        // 分割境界までの距離が現在の最良より近い場合のみ、反対側も探索する
        if (!best || std::abs(diff) < best->second) search(farSide);
    };

    search(root);
    return best;
}
```

```rust
struct KdNode {
    point: usize,
    axis: usize,
    left: Option<Box<KdNode>>,
    right: Option<Box<KdNode>>,
}

fn build_kd_tree(
    points: &[usize],
    vectors: &[Vec<f64>],
    depth: usize,
) -> Option<Box<KdNode>> {
    if points.is_empty() {
        return None;
    }
    let dim = vectors[0].len();
    let axis = depth % dim;
    let mut sorted = points.to_vec();
    // sort_byは安定ソートなので、同値の順序がPython版とそろう
    sorted.sort_by(|&a, &b| vectors[a][axis].partial_cmp(&vectors[b][axis]).unwrap());
    let mid = sorted.len() / 2;

    Some(Box::new(KdNode {
        point: sorted[mid],
        axis,
        left: build_kd_tree(&sorted[..mid], vectors, depth + 1),
        right: build_kd_tree(&sorted[mid + 1..], vectors, depth + 1),
    }))
}

// 探索ノード数に上限を設け、打ち切ることで近似最近傍を高速に求める
fn approximate_nn_search(
    root: &KdNode,
    vectors: &[Vec<f64>],
    query: &[f64],
    max_visits: usize,
) -> Option<(usize, f64)> {
    fn search(
        node: Option<&KdNode>,
        vectors: &[Vec<f64>],
        query: &[f64],
        max_visits: usize,
        best: &mut Option<(usize, f64)>,
        visits: &mut usize,
    ) {
        let node = match node {
            Some(node) if *visits < max_visits => node,
            _ => return,
        };
        *visits += 1;

        let d = vectors[node.point]
            .iter()
            .zip(query)
            .map(|(x, q)| (x - q) * (x - q))
            .sum::<f64>()
            .sqrt();
        if best.is_none() || d < best.unwrap().1 {
            *best = Some((node.point, d));
        }

        let diff = query[node.axis] - vectors[node.point][node.axis];
        let (near, far) = if diff < 0.0 {
            (node.left.as_deref(), node.right.as_deref())
        } else {
            (node.right.as_deref(), node.left.as_deref())
        };
        search(near, vectors, query, max_visits, best, visits);
        // 分割境界までの距離が現在の最良より近い場合のみ、反対側も探索する
        if best.is_none() || diff.abs() < best.unwrap().1 {
            search(far, vectors, query, max_visits, best, visits);
        }
    }

    let mut best = None;
    let mut visits = 0;
    search(Some(root), vectors, query, max_visits, &mut best, &mut visits);
    best
}
```

```csharp
using System;
using System.Collections.Generic;
using System.Linq;

class KdNode
{
    public int Point;
    public int Axis;
    public KdNode? Left;
    public KdNode? Right;
    public KdNode(int point, int axis) { Point = point; Axis = axis; }
}

static KdNode? BuildKdTree(
    List<int> points, List<List<double>> vectors, int depth = 0)
{
    if (points.Count == 0) return null;
    int dim = vectors[0].Count;
    int axis = depth % dim;
    // OrderByは安定ソートなので、同値の順序がPython版とそろう
    var sorted = points.OrderBy(p => vectors[p][axis]).ToList();
    int mid = sorted.Count / 2;

    return new KdNode(sorted[mid], axis)
    {
        Left = BuildKdTree(sorted.Take(mid).ToList(), vectors, depth + 1),
        Right = BuildKdTree(sorted.Skip(mid + 1).ToList(), vectors, depth + 1),
    };
}

// 探索ノード数に上限を設け、打ち切ることで近似最近傍を高速に求める
static (int, double)? ApproximateNnSearch(
    KdNode root, List<List<double>> vectors, List<double> query,
    int maxVisits = 50)
{
    (int, double)? best = null;
    int visits = 0;

    double Dist(int p) => Math.Sqrt(
        vectors[p].Zip(query, (x, q) => (x - q) * (x - q)).Sum());

    void Search(KdNode? node)
    {
        if (node == null || visits >= maxVisits) return;
        visits++;

        double d = Dist(node.Point);
        if (best == null || d < best.Value.Item2) best = (node.Point, d);

        double diff = query[node.Axis] - vectors[node.Point][node.Axis];
        var (near, far) = diff < 0
            ? (node.Left, node.Right)
            : (node.Right, node.Left);
        Search(near);
        // 分割境界までの距離が現在の最良より近い場合のみ、反対側も探索する
        if (best == null || Math.Abs(diff) < best.Value.Item2) Search(far);
    }

    Search(root);
    return best;
}
```
