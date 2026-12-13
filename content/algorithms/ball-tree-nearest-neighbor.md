---
name: Ball Tree(球木)
category: 情報検索・ランキング
subcategory: 近似検索
complexity: O(log n)(平均、高次元では劣化)
summary: データ点を包む超球を再帰的に分割して木構造を構築し、三角不等式による枝刈りで最近傍探索を高速化する空間分割手法。
---

## 概要

高次元のデータ点集合を効率的に検索するための空間分割木構造の一つ。kd-treeが座標軸に沿った矩形(ハイパー直方体)で空間を分割するのに対し、Ball Treeは**データ点を包み込む超球(ボール)**で空間を再帰的に分割する。球という形状は座標軸の向きに依存しないため、kd-treeが苦手とする高次元データや、疎ではなく密に分布したデータに対しても比較的頑健に機能する。scikit-learnのNearestNeighborsやBallTreeクラスに実装されており、正確な(近似ではない)最近傍探索を高速化する目的でよく使われる。

## 仕組み

1. データ点集合全体を包み込む最小の超球(中心点と半径)を求める
2. その集合を2つのサブグループに分割する。典型的には、最も離れた2点を選び、各データ点をどちらの点に近いかで振り分ける
3. 各サブグループについて、それを包む超球を再帰的に求め、木のノードとして保持する。これをサブグループのサイズが閾値以下になるまで繰り返す
4. 検索時には、ルートから木を降りていくが、**「クエリ点から、ある球の中心までの距離 - その球の半径」が現在の最良候補との距離より大きければ、その球の中の点は絶対に最良候補になり得ない**という三角不等式に基づく枝刈りを行い、探索しなくてよい部分木を早期に除外する
5. この枝刈りにより、全データ点との総当たり比較を避けながら、正確な最近傍(または上位k件)を効率的に発見できる

## 特性・トレードオフ

- **計算量**: 木の構築はO(n log n)、検索は低〜中次元ではO(log n)程度だが、**次元の呪い**により次元数が増えるほど枝刈りが効きにくくなり、最悪ケースでは総当たり探索のO(n)に近づく
- **kd-treeとの違い**: kd-treeは座標軸に沿った分割のため軸に依存した偏りのあるデータに弱いが、Ball Treeは球による分割のため任意の分布形状によりよく適応する。一方、Ball Treeは球の中心・半径の計算コストがkd-treeの軸選択より若干高い
- **近似最近傍(ANN)手法との違い**: HNSWやLSHのような近似手法と異なり、Ball Treeは正確な最近傍を返すことを目指す(枝刈りは結果の正確性を損なわない)。そのため超高次元・超大規模データでは近似手法に速度で劣ることが多い
- **使いどころ**: 中程度の次元数(数十〜数百次元程度)のデータに対する正確なk近傍探索、scikit-learnなどの機械学習ライブラリにおけるKNN分類・回帰の内部実装、地理空間データの最近傍検索

## 実装例

```python
import math


class BallTreeNode:
    def __init__(self, points: list[int], vectors: list[list[float]]) -> None:
        self.points = points
        self.center = [
            sum(vectors[p][i] for p in points) / len(points) for i in range(len(vectors[0]))
        ]
        self.radius = max(_dist(self.center, vectors[p]) for p in points)
        self.left: "BallTreeNode | None" = None
        self.right: "BallTreeNode | None" = None


def _dist(a: list[float], b: list[float]) -> float:
    return math.sqrt(sum((a[i] - b[i]) ** 2 for i in range(len(a))))


def build_ball_tree(points: list[int], vectors: list[list[float]], leaf_size: int = 10) -> BallTreeNode:
    node = BallTreeNode(points, vectors)
    if len(points) <= leaf_size:
        return node

    # 中心から最も遠い点を軸とし、それに近いかどうかで2分する
    pivot = max(points, key=lambda p: _dist(node.center, vectors[p]))
    other = max(points, key=lambda p: _dist(vectors[pivot], vectors[p]))

    left_pts = [p for p in points if _dist(vectors[p], vectors[pivot]) <= _dist(vectors[p], vectors[other])]
    right_pts = [p for p in points if p not in left_pts]
    if not left_pts or not right_pts:
        return node

    node.left = build_ball_tree(left_pts, vectors, leaf_size)
    node.right = build_ball_tree(right_pts, vectors, leaf_size)
    return node


def ball_tree_knn(
    node: BallTreeNode, vectors: list[list[float]], query: list[float], k: int
) -> list[tuple[int, float]]:
    best: list[tuple[int, float]] = []

    def search(n: BallTreeNode) -> None:
        d_to_ball = _dist(query, n.center) - n.radius
        if len(best) >= k and d_to_ball > best[-1][1]:
            return  # 三角不等式による枝刈り: この球の中に、より良い候補は存在しない
        if n.left is None:
            for p in n.points:
                d = _dist(query, vectors[p])
                best.append((p, d))
            best.sort(key=lambda x: x[1])
            del best[k:]
        else:
            search(n.left)
            search(n.right)

    search(node)
    return best
```

```typescript
interface BallTreeNode {
  points: number[];
  center: number[];
  radius: number;
  left?: BallTreeNode;
  right?: BallTreeNode;
}

function dist(a: number[], b: number[]): number {
  let sum = 0;
  for (let i = 0; i < a.length; i++) sum += (a[i] - b[i]) ** 2;
  return Math.sqrt(sum);
}

function buildBallTree(
  points: number[],
  vectors: number[][],
  leafSize = 10,
): BallTreeNode {
  const dim = vectors[0].length;
  const center = Array.from(
    { length: dim },
    (_, i) => points.reduce((sum, p) => sum + vectors[p][i], 0) / points.length,
  );
  const radius = Math.max(...points.map((p) => dist(center, vectors[p])));
  const node: BallTreeNode = { points, center, radius };

  if (points.length <= leafSize) return node;

  const pivot = points.reduce((best, p) =>
    dist(center, vectors[p]) > dist(center, vectors[best]) ? p : best,
  );
  const other = points.reduce((best, p) =>
    dist(vectors[pivot], vectors[p]) > dist(vectors[pivot], vectors[best])
      ? p
      : best,
  );

  const leftPts = points.filter(
    (p) => dist(vectors[p], vectors[pivot]) <= dist(vectors[p], vectors[other]),
  );
  const rightPts = points.filter((p) => !leftPts.includes(p));
  if (leftPts.length === 0 || rightPts.length === 0) return node;

  node.left = buildBallTree(leftPts, vectors, leafSize);
  node.right = buildBallTree(rightPts, vectors, leafSize);
  return node;
}

function ballTreeKnn(
  node: BallTreeNode,
  vectors: number[][],
  query: number[],
  k: number,
): [number, number][] {
  const best: [number, number][] = [];

  function search(n: BallTreeNode): void {
    const dToBall = dist(query, n.center) - n.radius;
    if (best.length >= k && dToBall > best[best.length - 1][1]) return; // 三角不等式による枝刈り

    if (!n.left) {
      for (const p of n.points) best.push([p, dist(query, vectors[p])]);
      best.sort((a, b) => a[1] - b[1]);
      best.length = Math.min(best.length, k);
    } else {
      search(n.left);
      search(n.right!);
    }
  }

  search(node);
  return best;
}
```

```cpp
#include <algorithm>
#include <cmath>
#include <functional>
#include <memory>
#include <utility>
#include <vector>

double ball_dist(const std::vector<double>& a, const std::vector<double>& b) {
    double sum = 0;
    for (size_t i = 0; i < a.size(); ++i) sum += (a[i] - b[i]) * (a[i] - b[i]);
    return std::sqrt(sum);
}

struct BallTreeNode {
    std::vector<int> points;
    std::vector<double> center;
    double radius;
    std::unique_ptr<BallTreeNode> left;
    std::unique_ptr<BallTreeNode> right;

    BallTreeNode(std::vector<int> pts, const std::vector<std::vector<double>>& vectors)
        : points(std::move(pts)) {
        center.assign(vectors[0].size(), 0.0);
        for (int p : points) {
            for (size_t i = 0; i < center.size(); ++i) center[i] += vectors[p][i];
        }
        for (double& c : center) c /= static_cast<double>(points.size());
        radius = 0;
        for (int p : points) radius = std::max(radius, ball_dist(center, vectors[p]));
    }
};

std::unique_ptr<BallTreeNode> build_ball_tree(
    std::vector<int> points, const std::vector<std::vector<double>>& vectors,
    int leaf_size = 10) {
    auto node = std::make_unique<BallTreeNode>(points, vectors);
    if (static_cast<int>(points.size()) <= leaf_size) return node;

    // 中心から最も遠い点を軸とし、それに近いかどうかで2分する
    int pivot = *std::max_element(points.begin(), points.end(), [&](int x, int y) {
        return ball_dist(node->center, vectors[x]) < ball_dist(node->center, vectors[y]);
    });
    int other = *std::max_element(points.begin(), points.end(), [&](int x, int y) {
        return ball_dist(vectors[pivot], vectors[x]) <
               ball_dist(vectors[pivot], vectors[y]);
    });
    std::vector<int> left_pts, right_pts;
    for (int p : points) {
        if (ball_dist(vectors[p], vectors[pivot]) <= ball_dist(vectors[p], vectors[other])) {
            left_pts.push_back(p);
        } else {
            right_pts.push_back(p);
        }
    }
    if (left_pts.empty() || right_pts.empty()) return node;

    node->left = build_ball_tree(left_pts, vectors, leaf_size);
    node->right = build_ball_tree(right_pts, vectors, leaf_size);
    return node;
}

std::vector<std::pair<int, double>> ball_tree_knn(
    const BallTreeNode& node, const std::vector<std::vector<double>>& vectors,
    const std::vector<double>& query, int k) {
    std::vector<std::pair<int, double>> best;
    std::function<void(const BallTreeNode&)> search = [&](const BallTreeNode& n) {
        double d_to_ball = ball_dist(query, n.center) - n.radius;
        if (static_cast<int>(best.size()) >= k && d_to_ball > best.back().second) {
            return;  // 三角不等式による枝刈り: この球の中により良い候補は存在しない
        }
        if (!n.left) {
            for (int p : n.points) best.push_back({p, ball_dist(query, vectors[p])});
            std::stable_sort(best.begin(), best.end(),
                             [](const auto& x, const auto& y) { return x.second < y.second; });
            if (static_cast<int>(best.size()) > k) best.resize(k);
        } else {
            search(*n.left);
            search(*n.right);
        }
    };
    if (k > 0) search(node);
    return best;
}
```

```rust
struct BallTreeNode {
    points: Vec<usize>,
    center: Vec<f64>,
    radius: f64,
    left: Option<Box<BallTreeNode>>,
    right: Option<Box<BallTreeNode>>,
}

fn dist(a: &[f64], b: &[f64]) -> f64 {
    a.iter().zip(b).map(|(x, y)| (x - y).powi(2)).sum::<f64>().sqrt()
}

impl BallTreeNode {
    fn new(points: Vec<usize>, vectors: &[Vec<f64>]) -> Self {
        let dim = vectors[0].len();
        let mut center = vec![0.0; dim];
        for &p in &points {
            for i in 0..dim {
                center[i] += vectors[p][i];
            }
        }
        for c in &mut center {
            *c /= points.len() as f64;
        }
        let radius = points
            .iter()
            .map(|&p| dist(&center, &vectors[p]))
            .fold(0.0, f64::max);
        BallTreeNode { points, center, radius, left: None, right: None }
    }
}

fn build_ball_tree(
    points: Vec<usize>,
    vectors: &[Vec<f64>],
    leaf_size: usize,
) -> BallTreeNode {
    let mut node = BallTreeNode::new(points.clone(), vectors);
    if points.len() <= leaf_size {
        return node;
    }
    // 中心から最も遠い点を軸とし、それに近いかどうかで2分する
    let farthest = |from: &[f64]| -> usize {
        *points
            .iter()
            .max_by(|&&x, &&y| {
                dist(from, &vectors[x]).partial_cmp(&dist(from, &vectors[y])).unwrap()
            })
            .unwrap()
    };
    let pivot = farthest(&node.center);
    let other = farthest(&vectors[pivot]);
    let (mut left_pts, mut right_pts) = (Vec::new(), Vec::new());
    for &p in &points {
        if dist(&vectors[p], &vectors[pivot]) <= dist(&vectors[p], &vectors[other]) {
            left_pts.push(p);
        } else {
            right_pts.push(p);
        }
    }
    if left_pts.is_empty() || right_pts.is_empty() {
        return node;
    }
    node.left = Some(Box::new(build_ball_tree(left_pts, vectors, leaf_size)));
    node.right = Some(Box::new(build_ball_tree(right_pts, vectors, leaf_size)));
    node
}

fn search_ball(
    node: &BallTreeNode,
    vectors: &[Vec<f64>],
    query: &[f64],
    k: usize,
    best: &mut Vec<(usize, f64)>,
) {
    let d_to_ball = dist(query, &node.center) - node.radius;
    if best.len() >= k && d_to_ball > best.last().unwrap().1 {
        return; // 三角不等式による枝刈り: この球の中により良い候補は存在しない
    }
    match (&node.left, &node.right) {
        (Some(left), Some(right)) => {
            search_ball(left, vectors, query, k, best);
            search_ball(right, vectors, query, k, best);
        }
        _ => {
            for &p in &node.points {
                best.push((p, dist(query, &vectors[p])));
            }
            best.sort_by(|x, y| x.1.partial_cmp(&y.1).unwrap());
            best.truncate(k);
        }
    }
}

fn ball_tree_knn(
    node: &BallTreeNode,
    vectors: &[Vec<f64>],
    query: &[f64],
    k: usize,
) -> Vec<(usize, f64)> {
    let mut best = Vec::new();
    if k > 0 {
        search_ball(node, vectors, query, k, &mut best);
    }
    best
}
```

```csharp
using System;
using System.Collections.Generic;
using System.Linq;

class BallTreeNode
{
    public List<int> Points { get; }
    public double[] Center { get; }
    public double Radius { get; }
    public BallTreeNode? Left;
    public BallTreeNode? Right;

    public BallTreeNode(List<int> points, List<double[]> vectors)
    {
        Points = points;
        Center = new double[vectors[0].Length];
        foreach (int p in points)
            for (int i = 0; i < Center.Length; i++) Center[i] += vectors[p][i];
        for (int i = 0; i < Center.Length; i++) Center[i] /= points.Count;
        Radius = points.Max(p => BallTree.Dist(Center, vectors[p]));
    }
}

static class BallTree
{
    public static double Dist(double[] a, double[] b) =>
        Math.Sqrt(a.Zip(b, (x, y) => (x - y) * (x - y)).Sum());

    public static BallTreeNode BuildBallTree(
        List<int> points, List<double[]> vectors, int leafSize = 10)
    {
        var node = new BallTreeNode(points, vectors);
        if (points.Count <= leafSize) return node;

        // 中心から最も遠い点を軸とし、それに近いかどうかで2分する
        int pivot = points.MaxBy(p => Dist(node.Center, vectors[p]));
        int other = points.MaxBy(p => Dist(vectors[pivot], vectors[p]));
        var leftPts = points
            .Where(p => Dist(vectors[p], vectors[pivot]) <= Dist(vectors[p], vectors[other]))
            .ToList();
        var rightPts = points.Except(leftPts).ToList();
        if (leftPts.Count == 0 || rightPts.Count == 0) return node;

        node.Left = BuildBallTree(leftPts, vectors, leafSize);
        node.Right = BuildBallTree(rightPts, vectors, leafSize);
        return node;
    }

    public static List<(int, double)> BallTreeKnn(
        BallTreeNode node, List<double[]> vectors, double[] query, int k)
    {
        var best = new List<(int, double)>();

        void Search(BallTreeNode n)
        {
            double dToBall = Dist(query, n.Center) - n.Radius;
            if (best.Count >= k && dToBall > best[^1].Item2)
                return; // 三角不等式による枝刈り: この球の中により良い候補は存在しない
            if (n.Left == null)
            {
                foreach (int p in n.Points) best.Add((p, Dist(query, vectors[p])));
                best = best.OrderBy(x => x.Item2).Take(k).ToList();
            }
            else
            {
                Search(n.Left);
                Search(n.Right!);
            }
        }

        if (k > 0) Search(node);
        return best;
    }
}
```
