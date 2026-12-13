---
name: Annoy(Approximate Nearest Neighbors Oh Yeah)
category: 情報検索・ランキング
subcategory: 近似検索
complexity: O(log n)(木1本あたりの検索)
summary: ランダムな超平面で空間を再帰的に分割する木を複数本構築し、メモリマップで高速・省メモリな近似最近傍探索を実現する手法。
---

## 概要

Spotify社のErik Bernhardssonが開発した、音楽の推薦システム向けに設計された近似最近傍探索ライブラリ、およびそのアルゴリズム。**ランダム射影木(Random Projection Tree)の森(フォレスト)**を構築するのが基本アイデアで、木構造をディスク上にメモリマップ可能な形式で保存できるため、巨大なインデックスを複数のプロセスで共有しながら省メモリで扱えるという実務上の利点が特に評価され、多くの推薦システムで採用されてきた。

## 仕組み

1. データ点集合からランダムに2点を選び、その2点を分ける**超平面**(2点の垂直二等分面)を求める
2. その超平面を基準に、全データ点を「片側」と「もう片側」の2つのグループに再帰的に分割していく(kd-treeがある固定軸で分割するのに対し、Annoyはランダムな向きの超平面で分割する)
3. 各グループのサイズが一定の閾値以下になるまで分割を繰り返し、二分木を構築する
4. この木を複数本(独立にランダムな超平面選択で)構築し、**フォレスト**とする
5. 検索時には、クエリ点を各木でルートから辿り、到達した葉ノードの候補点を全ての木から集めて統合し、クエリとの実際の距離を計算して上位k件を返す
6. クエリ点が分割境界のすぐ近くにある場合、正しい葉に辿り着けないことがあるため、優先度付きキューで**近い境界の両側を探索する**(木を複数本使うことで、1本の木で境界を間違えても他の木でカバーされる確率を高める)

## 特性・トレードオフ

- **計算量**: 木の構築はO(n log n)、1本の木での検索はO(log n)。木の本数を増やすほど精度は上がるが、検索時間とメモリ使用量もほぼ線形に増える(精度とコストのトレードオフをユーザーが調整できる)
- **HNSWとの違い**: HNSWはグラフベースの探索で一般に高い再現率と速度を両立するが、メモリ使用量が大きくインデックス構築も重い。Annoyは木構造のシンプルさゆえに構築が高速で、メモリマップによる省メモリ・複数プロセス間共有が容易という運用上の利点がある
- **静的データセットへの適性**: 一度構築した木への要素追加は基本的にサポートされておらず、データが更新されるたびに再構築が必要になる(動的な追加に強いHNSWとの明確な違い)
- **使いどころ**: Spotifyの楽曲推薦システム、埋め込みベクトルの近似最近傍検索が必要で、かつメモリ効率・複数プロセス間でのインデックス共有を重視する推薦システム全般

## 実装例

```python
import random
import math


class AnnoyNode:
    def __init__(self) -> None:
        self.is_leaf = True
        self.points: list[int] = []
        self.normal: list[float] | None = None
        self.midpoint: list[float] | None = None
        self.left: "AnnoyNode | None" = None
        self.right: "AnnoyNode | None" = None


def _split(points: list[int], vectors: list[list[float]], leaf_size: int) -> AnnoyNode:
    node = AnnoyNode()
    if len(points) <= leaf_size:
        node.points = points
        return node

    a, b = random.sample(points, 2)
    dim = len(vectors[a])
    normal = [vectors[a][i] - vectors[b][i] for i in range(dim)]
    midpoint = [(vectors[a][i] + vectors[b][i]) / 2 for i in range(dim)]

    left_points, right_points = [], []
    for p in points:
        dot = sum(normal[i] * (vectors[p][i] - midpoint[i]) for i in range(dim))
        (left_points if dot >= 0 else right_points).append(p)

    node.is_leaf = False
    node.normal, node.midpoint = normal, midpoint
    node.left = _split(left_points or points[: len(points) // 2], vectors, leaf_size)
    node.right = _split(right_points or points[len(points) // 2 :], vectors, leaf_size)
    return node


def build_annoy_forest(
    vectors: list[list[float]], n_trees: int = 10, leaf_size: int = 10
) -> list[AnnoyNode]:
    points = list(range(len(vectors)))
    return [_split(points, vectors, leaf_size) for _ in range(n_trees)]


def _search_tree(node: AnnoyNode, query: list[float]) -> list[int]:
    if node.is_leaf:
        return node.points
    dot = sum(node.normal[i] * (query[i] - node.midpoint[i]) for i in range(len(query)))
    return _search_tree(node.left if dot >= 0 else node.right, query)


def annoy_search(
    forest: list[AnnoyNode], vectors: list[list[float]], query: list[float], k: int
) -> list[int]:
    candidates: set[int] = set()
    for tree in forest:
        candidates.update(_search_tree(tree, query))

    def dist2(p: int) -> float:
        return sum((vectors[p][i] - query[i]) ** 2 for i in range(len(query)))

    return sorted(candidates, key=dist2)[:k]
```

```typescript
interface AnnoyNode {
  isLeaf: boolean;
  points: number[];
  normal?: number[];
  midpoint?: number[];
  left?: AnnoyNode;
  right?: AnnoyNode;
}

function split(
  points: number[],
  vectors: number[][],
  leafSize: number,
): AnnoyNode {
  if (points.length <= leafSize) {
    return { isLeaf: true, points };
  }

  const shuffled = [...points].sort(() => Math.random() - 0.5);
  const [a, b] = shuffled;
  const dim = vectors[a].length;
  const normal = Array.from(
    { length: dim },
    (_, i) => vectors[a][i] - vectors[b][i],
  );
  const midpoint = Array.from(
    { length: dim },
    (_, i) => (vectors[a][i] + vectors[b][i]) / 2,
  );

  const leftPoints: number[] = [];
  const rightPoints: number[] = [];
  for (const p of points) {
    let dot = 0;
    for (let i = 0; i < dim; i++)
      dot += normal[i] * (vectors[p][i] - midpoint[i]);
    (dot >= 0 ? leftPoints : rightPoints).push(p);
  }

  return {
    isLeaf: false,
    points: [],
    normal,
    midpoint,
    left: split(
      leftPoints.length ? leftPoints : points.slice(0, points.length / 2),
      vectors,
      leafSize,
    ),
    right: split(
      rightPoints.length ? rightPoints : points.slice(points.length / 2),
      vectors,
      leafSize,
    ),
  };
}

function buildAnnoyForest(
  vectors: number[][],
  nTrees = 10,
  leafSize = 10,
): AnnoyNode[] {
  const points = Array.from({ length: vectors.length }, (_, i) => i);
  return Array.from({ length: nTrees }, () => split(points, vectors, leafSize));
}

function searchTree(node: AnnoyNode, query: number[]): number[] {
  if (node.isLeaf) return node.points;
  let dot = 0;
  for (let i = 0; i < query.length; i++)
    dot += node.normal![i] * (query[i] - node.midpoint![i]);
  return searchTree(dot >= 0 ? node.left! : node.right!, query);
}

function annoySearch(
  forest: AnnoyNode[],
  vectors: number[][],
  query: number[],
  k: number,
): number[] {
  const candidates = new Set<number>();
  for (const tree of forest) {
    for (const p of searchTree(tree, query)) candidates.add(p);
  }

  const dist2 = (p: number): number =>
    query.reduce((sum, q, i) => sum + (vectors[p][i] - q) ** 2, 0);

  return [...candidates].sort((a, b) => dist2(a) - dist2(b)).slice(0, k);
}
```

```cpp
#include <algorithm>
#include <cstdint>
#include <memory>
#include <set>
#include <utility>
#include <vector>

struct AnnoyNode {
    bool is_leaf = true;
    std::vector<int> points;
    std::vector<double> normal;
    std::vector<double> midpoint;
    std::unique_ptr<AnnoyNode> left;
    std::unique_ptr<AnnoyNode> right;
};

namespace {
// 固定シードの小さな自前乱数(xorshift64)。再現できるよう乱数はこれだけを使う
struct Rng {
    uint64_t state = 42;
    uint64_t next() {
        state ^= state >> 12;
        state ^= state << 25;
        state ^= state >> 27;
        return state * 0x2545F4914F6CDD1DULL;
    }
    size_t below(size_t n) { return static_cast<size_t>(next() % n); }
};

std::unique_ptr<AnnoyNode> split(std::vector<int> points,
                                 const std::vector<std::vector<double>>& vectors,
                                 int leaf_size, Rng& rng) {
    auto node = std::make_unique<AnnoyNode>();
    if (static_cast<int>(points.size()) <= leaf_size) {
        node->points = points;
        return node;
    }
    // ランダムな2点の垂直二等分面で分割する
    int a = points[rng.below(points.size())];
    int b = a;
    while (b == a) b = points[rng.below(points.size())];
    size_t dim = vectors[a].size();
    std::vector<double> normal(dim), midpoint(dim);
    for (size_t i = 0; i < dim; ++i) {
        normal[i] = vectors[a][i] - vectors[b][i];
        midpoint[i] = (vectors[a][i] + vectors[b][i]) / 2;
    }
    std::vector<int> left_points, right_points;
    for (int p : points) {
        double dot = 0;
        for (size_t i = 0; i < dim; ++i) dot += normal[i] * (vectors[p][i] - midpoint[i]);
        (dot >= 0 ? left_points : right_points).push_back(p);
    }
    if (left_points.empty() || right_points.empty()) {
        // 片側が空(重複点など)なら半分に割る。無限再帰を避けるため
        size_t half = points.size() / 2;
        left_points.assign(points.begin(), points.begin() + half);
        right_points.assign(points.begin() + half, points.end());
    }
    node->is_leaf = false;
    node->normal = normal;
    node->midpoint = midpoint;
    node->left = split(left_points, vectors, leaf_size, rng);
    node->right = split(right_points, vectors, leaf_size, rng);
    return node;
}

const std::vector<int>& search_tree(const AnnoyNode& node,
                                    const std::vector<double>& query) {
    if (node.is_leaf) return node.points;
    double dot = 0;
    for (size_t i = 0; i < query.size(); ++i) {
        dot += node.normal[i] * (query[i] - node.midpoint[i]);
    }
    return search_tree(dot >= 0 ? *node.left : *node.right, query);
}
}  // namespace

std::vector<std::unique_ptr<AnnoyNode>> build_annoy_forest(
    const std::vector<std::vector<double>>& vectors, int n_trees = 10, int leaf_size = 10) {
    std::vector<int> points(vectors.size());
    for (size_t i = 0; i < vectors.size(); ++i) points[i] = static_cast<int>(i);
    Rng rng;
    std::vector<std::unique_ptr<AnnoyNode>> forest;
    for (int t = 0; t < n_trees; ++t) forest.push_back(split(points, vectors, leaf_size, rng));
    return forest;
}

std::vector<int> annoy_search(const std::vector<std::unique_ptr<AnnoyNode>>& forest,
                              const std::vector<std::vector<double>>& vectors,
                              const std::vector<double>& query, int k) {
    std::set<int> candidates;
    for (const auto& tree : forest) {
        for (int p : search_tree(*tree, query)) candidates.insert(p);
    }
    auto dist2 = [&](int p) {
        double sum = 0;
        for (size_t i = 0; i < query.size(); ++i) {
            double d = vectors[p][i] - query[i];
            sum += d * d;
        }
        return sum;
    };
    std::vector<int> result(candidates.begin(), candidates.end());
    // 距離の昇順。同距離では番号の小さい順にして結果を安定させる
    std::sort(result.begin(), result.end(), [&](int x, int y) {
        return dist2(x) != dist2(y) ? dist2(x) < dist2(y) : x < y;
    });
    if (static_cast<int>(result.size()) > k) result.resize(k);
    return result;
}
```

```rust
use std::collections::HashSet;

struct AnnoyNode {
    is_leaf: bool,
    points: Vec<usize>,
    normal: Vec<f64>,
    midpoint: Vec<f64>,
    left: Option<Box<AnnoyNode>>,
    right: Option<Box<AnnoyNode>>,
}

// 固定シードの小さな自前乱数(xorshift64)。再現できるよう乱数はこれだけを使う
struct Rng {
    state: u64,
}

impl Rng {
    fn next(&mut self) -> u64 {
        self.state ^= self.state >> 12;
        self.state ^= self.state << 25;
        self.state ^= self.state >> 27;
        self.state.wrapping_mul(0x2545F4914F6CDD1D)
    }
    fn below(&mut self, n: usize) -> usize {
        (self.next() % n as u64) as usize
    }
}

fn split(points: Vec<usize>, vectors: &[Vec<f64>],
         leaf_size: usize, rng: &mut Rng) -> AnnoyNode {
    if points.len() <= leaf_size {
        return AnnoyNode { is_leaf: true, points, normal: Vec::new(),
                           midpoint: Vec::new(), left: None, right: None };
    }
    // ランダムな2点の垂直二等分面で分割する
    let a = points[rng.below(points.len())];
    let mut b = a;
    while b == a {
        b = points[rng.below(points.len())];
    }
    let dim = vectors[a].len();
    let normal: Vec<f64> = (0..dim).map(|i| vectors[a][i] - vectors[b][i]).collect();
    let midpoint: Vec<f64> =
        (0..dim).map(|i| (vectors[a][i] + vectors[b][i]) / 2.0).collect();
    let (mut left_points, mut right_points) = (Vec::new(), Vec::new());
    for &p in &points {
        let dot: f64 = (0..dim).map(|i| normal[i] * (vectors[p][i] - midpoint[i])).sum();
        if dot >= 0.0 {
            left_points.push(p);
        } else {
            right_points.push(p);
        }
    }
    if left_points.is_empty() || right_points.is_empty() {
        // 片側が空(重複点など)なら半分に割る。無限再帰を避けるため
        let half = points.len() / 2;
        left_points = points[..half].to_vec();
        right_points = points[half..].to_vec();
    }
    AnnoyNode {
        is_leaf: false,
        points: Vec::new(),
        normal,
        midpoint,
        left: Some(Box::new(split(left_points, vectors, leaf_size, rng))),
        right: Some(Box::new(split(right_points, vectors, leaf_size, rng))),
    }
}

fn build_annoy_forest(vectors: &[Vec<f64>], n_trees: usize,
                      leaf_size: usize) -> Vec<AnnoyNode> {
    let points: Vec<usize> = (0..vectors.len()).collect();
    let mut rng = Rng { state: 42 };
    (0..n_trees)
        .map(|_| split(points.clone(), vectors, leaf_size, &mut rng))
        .collect()
}

fn search_tree<'a>(node: &'a AnnoyNode, query: &[f64]) -> &'a Vec<usize> {
    if node.is_leaf {
        return &node.points;
    }
    let dot: f64 =
        (0..query.len()).map(|i| node.normal[i] * (query[i] - node.midpoint[i])).sum();
    search_tree(
        if dot >= 0.0 { node.left.as_ref().unwrap() } else { node.right.as_ref().unwrap() },
        query,
    )
}

fn annoy_search(forest: &[AnnoyNode], vectors: &[Vec<f64>],
                query: &[f64], k: usize) -> Vec<usize> {
    let mut candidates: HashSet<usize> = HashSet::new();
    for tree in forest {
        candidates.extend(search_tree(tree, query).iter().copied());
    }
    let dist2 = |p: usize| -> f64 {
        (0..query.len()).map(|i| (vectors[p][i] - query[i]).powi(2)).sum()
    };
    let mut scored: Vec<(f64, usize)> =
        candidates.into_iter().map(|p| (dist2(p), p)).collect();
    // 距離の昇順。同距離では番号の小さい順にして結果を安定させる
    scored.sort_by(|x, y| x.0.partial_cmp(&y.0).unwrap().then(x.1.cmp(&y.1)));
    scored.into_iter().take(k).map(|(_, p)| p).collect()
}
```

```csharp
using System;
using System.Collections.Generic;
using System.Linq;

class AnnoyNode
{
    public bool IsLeaf = true;
    public List<int> Points = new();
    public double[]? Normal;
    public double[]? Midpoint;
    public AnnoyNode? Left;
    public AnnoyNode? Right;
}

static class Annoy
{
    // 固定シードの小さな自前乱数(xorshift64)。再現できるよう乱数はこれだけを使う
    private class Rng
    {
        private ulong _state = 42;
        public ulong Next()
        {
            _state ^= _state >> 12;
            _state ^= _state << 25;
            _state ^= _state >> 27;
            return _state * 0x2545F4914F6CDD1DUL;
        }
        public int Below(int n) => (int)(Next() % (ulong)n);
    }

    private static AnnoyNode Split(
        List<int> points, List<double[]> vectors, int leafSize, Rng rng)
    {
        if (points.Count <= leafSize)
            return new AnnoyNode { Points = points };

        // ランダムな2点の垂直二等分面で分割する
        int a = points[rng.Below(points.Count)];
        int b = a;
        while (b == a) b = points[rng.Below(points.Count)];
        int dim = vectors[a].Length;
        var normal = new double[dim];
        var midpoint = new double[dim];
        for (int i = 0; i < dim; i++)
        {
            normal[i] = vectors[a][i] - vectors[b][i];
            midpoint[i] = (vectors[a][i] + vectors[b][i]) / 2;
        }
        var leftPoints = new List<int>();
        var rightPoints = new List<int>();
        foreach (int p in points)
        {
            double dot = 0;
            for (int i = 0; i < dim; i++)
                dot += normal[i] * (vectors[p][i] - midpoint[i]);
            (dot >= 0 ? leftPoints : rightPoints).Add(p);
        }
        if (leftPoints.Count == 0 || rightPoints.Count == 0)
        {
            // 片側が空(重複点など)なら半分に割る。無限再帰を避けるため
            int half = points.Count / 2;
            leftPoints = points.Take(half).ToList();
            rightPoints = points.Skip(half).ToList();
        }
        return new AnnoyNode
        {
            IsLeaf = false,
            Normal = normal,
            Midpoint = midpoint,
            Left = Split(leftPoints, vectors, leafSize, rng),
            Right = Split(rightPoints, vectors, leafSize, rng),
        };
    }

    public static List<AnnoyNode> BuildAnnoyForest(
        List<double[]> vectors, int nTrees = 10, int leafSize = 10)
    {
        var points = Enumerable.Range(0, vectors.Count).ToList();
        var rng = new Rng();
        return Enumerable.Range(0, nTrees)
            .Select(_ => Split(points, vectors, leafSize, rng)).ToList();
    }

    private static List<int> SearchTree(AnnoyNode node, double[] query)
    {
        if (node.IsLeaf) return node.Points;
        double dot = 0;
        for (int i = 0; i < query.Length; i++)
            dot += node.Normal![i] * (query[i] - node.Midpoint![i]);
        return SearchTree(dot >= 0 ? node.Left! : node.Right!, query);
    }

    public static List<int> AnnoySearch(
        List<AnnoyNode> forest, List<double[]> vectors, double[] query, int k)
    {
        var candidates = new HashSet<int>();
        foreach (var tree in forest)
            foreach (int p in SearchTree(tree, query)) candidates.Add(p);

        double Dist2(int p) =>
            query.Select((q, i) => (vectors[p][i] - q) * (vectors[p][i] - q)).Sum();

        // 距離の昇順。同距離では番号の小さい順にして結果を安定させる
        return candidates.OrderBy(Dist2).ThenBy(p => p).Take(k).ToList();
    }
}
```
