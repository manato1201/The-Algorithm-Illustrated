---
name: BVH構築(SAH)
category: CG・3Dレンダリング
subcategory: 可視性・最適化
complexity: ビン化SAHで各レベルO(n)、全体は木の深さに比例(バランスすればO(n log n))。素朴な全候補評価は各ノードでO(n^2)
summary: レイが当たる確率を箱の表面積で見積もり、交差判定の期待コストが最小になる分割を選んでBVHを構築する。
---

## 概要

レイトレーシングでは、レイと全物体の交差判定をそのまま行うと遅すぎるため、物体を箱で包んだ階層構造(BVH)で候補を絞る。問題は「どう分割すれば速くなるか」である。物体数を半分に分けるだけでは、空き空間の大きい箱が残ってレイが無駄に降りていく。

表面積ヒューリスティック(SAH)は、「レイが子の箱に当たる確率は表面積に比例する」という確率モデルから、分割の期待コストを数式で評価できるようにした考え方である。現代のレンダラのBVH構築は、ほぼこの評価関数を土台にしている。

## 仕組み

1. ノードの物体集合について、分割軸(x/y、3次元ではzも)と分割位置の候補を列挙する
2. 各候補のコストを SAHコスト = 表面積L × 個数L + 表面積R × 個数R で評価する(2次元では周長で代用)
3. コスト最小の分割を採用し、子ノードへ再帰する。分割しない方が安い場合や物体数が少ない場合は葉にする

実装例は全候補を評価する素朴版である。実務では軸方向をビンに区切って候補を絞る「ビン化SAH」が使われ、構築が大幅に速くなる。

## 特性・トレードオフ

- **計算量**: 素朴な全候補評価はノードごとにO(n^2)かかる。ビン化SAHでは1レベルあたりO(n)で、木がバランスすれば全体O(n log n)程度。分割が偏って深さが伸びればその分だけ増える
- **モデルの前提**: レイが一様に飛んでくるという仮定に基づく。実際のレイ分布が偏る場面では最適とは限らない
- **葉の大きさとのトレードオフ**: 葉を小さくすると走査は速いがメモリと構築時間が増える。交差判定コストと走査コストの比を係数で調整する
- **使いどころ**: レイトレーシング、衝突判定、近傍探索の空間階層など

## 使うときの注意

SAHコストの絶対値そのものに意味はなく、候補同士の比較にだけ使う。また物体の重心で分割する実装では、大きな物体が箱からはみ出して子の箱が重なり、コスト見積もりが崩れることがある。物体自体の境界箱で評価するのが原則である。なお実装例は物体を点(重心)で代表させ、葉にする判定も走査コストを含まない簡略版なので、実務のSAHの葉判定とは一致しない。

## 実装例

```python
def _bounds(points, indices):
    xs = [points[i][0] for i in indices]
    ys = [points[i][1] for i in indices]
    return (min(xs), min(ys)), (max(xs), max(ys))


def _perimeter(bounds):
    (x0, y0), (x1, y1) = bounds
    return 2 * ((x1 - x0) + (y1 - y0))


def build_bvh(points, indices=None, depth=0, max_depth=3):
    # SAHコスト最小の分割で再帰的にBVHを構築する(2次元版)
    if indices is None:
        indices = list(range(len(points)))
    node = {"bounds": _bounds(points, indices), "indices": indices, "children": []}
    if len(indices) <= 2 or depth >= max_depth:
        return node
    best = None
    for axis in (0, 1):
        ordered = sorted(indices, key=lambda i: points[i][axis])
        for k in range(1, len(ordered)):
            left, right = ordered[:k], ordered[k:]
            cost = (_perimeter(_bounds(points, left)) * len(left)
                    + _perimeter(_bounds(points, right)) * len(right))
            if best is None or cost < best[0]:
                best = (cost, left, right)
    if best is None or best[0] >= _perimeter(node["bounds"]) * len(indices):
        return node  # 分割しない方が安い
    node["children"] = [
        build_bvh(points, best[1], depth + 1, max_depth),
        build_bvh(points, best[2], depth + 1, max_depth),
    ]
    return node
```

```typescript
type Pt = [number, number];
type BvhNode = {
  bounds: [Pt, Pt];
  indices: number[];
  children: BvhNode[];
};

function boundsOf(points: Pt[], indices: number[]): [Pt, Pt] {
  const xs = indices.map((i) => points[i][0]);
  const ys = indices.map((i) => points[i][1]);
  return [
    [Math.min(...xs), Math.min(...ys)],
    [Math.max(...xs), Math.max(...ys)],
  ];
}
function perimeter(bounds: [Pt, Pt]): number {
  return 2 * (bounds[1][0] - bounds[0][0] + bounds[1][1] - bounds[0][1]);
}

function buildBvh(
  points: Pt[],
  indices: number[] = points.map((_, i) => i),
  depth = 0,
  maxDepth = 3,
): BvhNode {
  // SAHコスト最小の分割で再帰的にBVHを構築する(2次元版)
  const node: BvhNode = { bounds: boundsOf(points, indices), indices, children: [] };
  if (indices.length <= 2 || depth >= maxDepth) return node;
  let best: { cost: number; left: number[]; right: number[] } | null = null;
  for (const axis of [0, 1] as const) {
    const ordered = [...indices].sort((a, b) => points[a][axis] - points[b][axis]);
    for (let k = 1; k < ordered.length; k++) {
      const left = ordered.slice(0, k);
      const right = ordered.slice(k);
      const cost =
        perimeter(boundsOf(points, left)) * left.length +
        perimeter(boundsOf(points, right)) * right.length;
      if (best === null || cost < best.cost) best = { cost, left, right };
    }
  }
  if (best === null || best.cost >= perimeter(node.bounds) * indices.length) {
    return node; // 分割しない方が安い
  }
  node.children = [
    buildBvh(points, best.left, depth + 1, maxDepth),
    buildBvh(points, best.right, depth + 1, maxDepth),
  ];
  return node;
}
```

```cpp
#include <algorithm>
#include <utility>
#include <vector>

using Pt = std::pair<double, double>;

struct BvhNode {
    Pt min, max;
    std::vector<int> indices;
    std::vector<BvhNode> children;
};

static std::pair<Pt, Pt> boundsOf(const std::vector<Pt>& points,
                                  const std::vector<int>& indices) {
    Pt mn = points[indices[0]], mx = points[indices[0]];
    for (int i : indices) {
        mn.first = std::min(mn.first, points[i].first);
        mn.second = std::min(mn.second, points[i].second);
        mx.first = std::max(mx.first, points[i].first);
        mx.second = std::max(mx.second, points[i].second);
    }
    return {mn, mx};
}
static double perimeter(std::pair<Pt, Pt> b) {
    return 2 * (b.second.first - b.first.first + b.second.second - b.first.second);
}

// SAHコスト最小の分割で再帰的にBVHを構築する(2次元版)
BvhNode buildBvh(const std::vector<Pt>& points, std::vector<int> indices,
                 int depth = 0, int maxDepth = 3) {
    auto [mn, mx] = boundsOf(points, indices);
    BvhNode node{mn, mx, indices, {}};
    if (indices.size() <= 2 || depth >= maxDepth) return node;
    double bestCost = -1;
    std::vector<int> bestLeft, bestRight;
    for (int axis = 0; axis < 2; axis++) {
        std::vector<int> ordered = indices;
        std::sort(ordered.begin(), ordered.end(), [&](int a, int b) {
            return (axis == 0 ? points[a].first : points[a].second) <
                   (axis == 0 ? points[b].first : points[b].second);
        });
        for (size_t k = 1; k < ordered.size(); k++) {
            std::vector<int> left(ordered.begin(), ordered.begin() + k);
            std::vector<int> right(ordered.begin() + k, ordered.end());
            double cost = perimeter(boundsOf(points, left)) * left.size() +
                          perimeter(boundsOf(points, right)) * right.size();
            if (bestCost < 0 || cost < bestCost) {
                bestCost = cost;
                bestLeft = left;
                bestRight = right;
            }
        }
    }
    if (bestCost >= perimeter({mn, mx}) * indices.size()) return node;
    node.children.push_back(buildBvh(points, bestLeft, depth + 1, maxDepth));
    node.children.push_back(buildBvh(points, bestRight, depth + 1, maxDepth));
    return node;
}
```

```rust
type Pt = (f64, f64);

struct BvhNode {
    min: Pt,
    max: Pt,
    indices: Vec<usize>,
    children: Vec<BvhNode>,
}

fn bounds_of(points: &[Pt], indices: &[usize]) -> (Pt, Pt) {
    let mut mn = points[indices[0]];
    let mut mx = points[indices[0]];
    for &i in indices {
        mn.0 = mn.0.min(points[i].0);
        mn.1 = mn.1.min(points[i].1);
        mx.0 = mx.0.max(points[i].0);
        mx.1 = mx.1.max(points[i].1);
    }
    (mn, mx)
}
fn perimeter(b: (Pt, Pt)) -> f64 {
    2.0 * (b.1.0 - b.0.0 + b.1.1 - b.0.1)
}

// SAHコスト最小の分割で再帰的にBVHを構築する(2次元版)
fn build_bvh(points: &[Pt], indices: Vec<usize>, depth: usize, max_depth: usize) -> BvhNode {
    let (mn, mx) = bounds_of(points, &indices);
    let mut node = BvhNode { min: mn, max: mx, indices: indices.clone(), children: Vec::new() };
    if indices.len() <= 2 || depth >= max_depth {
        return node;
    }
    let mut best: Option<(f64, Vec<usize>, Vec<usize>)> = None;
    for axis in 0..2 {
        let mut ordered = indices.clone();
        ordered.sort_by(|&a, &b| {
            let (pa, pb) = if axis == 0 { (points[a].0, points[b].0) } else { (points[a].1, points[b].1) };
            pa.partial_cmp(&pb).unwrap()
        });
        for k in 1..ordered.len() {
            let left: Vec<usize> = ordered[..k].to_vec();
            let right: Vec<usize> = ordered[k..].to_vec();
            let cost = perimeter(bounds_of(points, &left)) * left.len() as f64
                + perimeter(bounds_of(points, &right)) * right.len() as f64;
            if best.is_none() || cost < best.as_ref().unwrap().0 {
                best = Some((cost, left, right));
            }
        }
    }
    let (cost, left, right) = best.unwrap();
    if cost >= perimeter((mn, mx)) * indices.len() as f64 {
        return node; // 分割しない方が安い
    }
    node.children.push(build_bvh(points, left, depth + 1, max_depth));
    node.children.push(build_bvh(points, right, depth + 1, max_depth));
    node
}
```

```csharp
using Pt = (double x, double y);

class BvhNode
{
    public Pt Min, Max;
    public List<int> Indices = new();
    public List<BvhNode> Children = new();
}

static (Pt min, Pt max) BoundsOf(List<Pt> points, List<int> indices) =>
    ((indices.Min(i => points[i].x), indices.Min(i => points[i].y)),
     (indices.Max(i => points[i].x), indices.Max(i => points[i].y)));

static double Perimeter((Pt min, Pt max) b) =>
    2 * (b.max.x - b.min.x + b.max.y - b.min.y);

// SAHコスト最小の分割で再帰的にBVHを構築する(2次元版)
static BvhNode BuildBvh(List<Pt> points, List<int> indices, int depth = 0, int maxDepth = 3)
{
    var (mn, mx) = BoundsOf(points, indices);
    var node = new BvhNode { Min = mn, Max = mx, Indices = indices };
    if (indices.Count <= 2 || depth >= maxDepth) return node;
    (double cost, List<int> left, List<int> right)? best = null;
    for (int axis = 0; axis < 2; axis++)
    {
        var ordered = indices
            .OrderBy(i => axis == 0 ? points[i].x : points[i].y).ToList();
        for (int k = 1; k < ordered.Count; k++)
        {
            var left = ordered.Take(k).ToList();
            var right = ordered.Skip(k).ToList();
            double cost = Perimeter(BoundsOf(points, left)) * left.Count
                        + Perimeter(BoundsOf(points, right)) * right.Count;
            if (best is null || cost < best.Value.cost) best = (cost, left, right);
        }
    }
    if (best!.Value.cost >= Perimeter((mn, mx)) * indices.Count) return node;
    node.Children.Add(BuildBvh(points, best.Value.left, depth + 1, maxDepth));
    node.Children.Add(BuildBvh(points, best.Value.right, depth + 1, maxDepth));
    return node;
}
```
