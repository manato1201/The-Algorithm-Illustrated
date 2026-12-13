---
name: 有向バウンディングボックス(OBB)
category: CG・3Dレンダリング
subcategory: ジオメトリ処理
complexity: O(n log n + h n)(hは凸包の頂点数)
summary: 点群を包む最小面積の向き付き長方形を求める。斜めに伸びた形状では軸平行な箱より大幅に小さくなる。
---

## 概要

軸平行なバウンディングボックス(AABB)は計算が簡単だが、斜めに伸びた物体では無駄な空きが大きく、衝突判定の前段フィルタとして効きが悪い。向き自体を最適化した有向バウンディングボックス(OBB)は、その無駄を削るために生まれた。

2次元では「最小面積の包む長方形は、凸包のどれかの辺に接する」という性質があるため、候補の向きは凸包の辺の向きだけに絞れる。3次元では事情が複雑になり、主成分分析(PCA)で向きを決める近似がよく使われる。

## 仕組み

1. 点群の凸包を求める(内側の点は箱の大きさに影響しない)
2. 凸包の各辺について、その辺の向きを箱の1辺の向きとする候補を作る
3. 全点を候補の向きの2軸へ射影し、射影の最小・最大から箱の範囲と面積を求める
4. 面積が最小の候補を選ぶ

回転キャリパー法を使うと、辺を1周させる間に射影の端点を単調に進められるため、候補ごとの全点走査を避けてO(h)で評価できる。実装例は分かりやすさ優先で候補ごとに全点を射影する。

## 特性・トレードオフ

- **計算量**: 凸包がO(n log n)、候補評価は素朴にO(h n)、回転キャリパー法でO(h)
- **AABBとの比較**: 斜めの形状では面積が半分以下になることもあるが、箱同士の重なり判定は分離軸定理が必要でAABBより重い
- **3次元では近似が主流**: 最小体積のOBBの厳密計算は高価なため、PCAや凸包の面の向きを候補にする近似が一般的
- **使いどころ**: 衝突判定の階層構造、物体の姿勢推定、点群の正規化など

## 使うときの注意

面積最小の箱が「見た目に自然な向き」とは限らない。ほぼ正方形に近い点群では、わずかな点の追加で最適な向きが大きく跳ぶことがある。安定した向きが必要な場合はPCAベースの向きと比較して選ぶこと。

## 実装例

```python
import math


def _convex_hull(points):
    pts = sorted(set(points))

    def cross(o, a, b):
        return (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0])

    def build(seq):
        hull = []
        for p in seq:
            while len(hull) >= 2 and cross(hull[-2], hull[-1], p) <= 0:
                hull.pop()
            hull.append(p)
        return hull

    lower = build(pts)
    upper = build(reversed(pts))
    return lower[:-1] + upper[:-1]


def oriented_bounding_box(points):
    # 最小面積の有向長方形の (4隅, 面積) を返す
    hull = _convex_hull(points)
    best = None
    for i in range(len(hull)):
        ax, ay = hull[i]
        bx, by = hull[(i + 1) % len(hull)]
        angle = math.atan2(by - ay, bx - ax)
        ux, uy = math.cos(angle), math.sin(angle)
        vx, vy = -uy, ux
        us = [x * ux + y * uy for x, y in points]
        vs = [x * vx + y * vy for x, y in points]
        area = (max(us) - min(us)) * (max(vs) - min(vs))
        if best is None or area < best[1]:
            corners = [
                (ux * u + vx * v, uy * u + vy * v)
                for u, v in [(min(us), min(vs)), (max(us), min(vs)),
                             (max(us), max(vs)), (min(us), max(vs))]
            ]
            best = (corners, area)
    return best
```

```typescript
type Pt = [number, number];

function convexHull(points: Pt[]): Pt[] {
  const pts = [...points].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cross = (o: Pt, a: Pt, b: Pt) =>
    (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const build = (seq: Pt[]): Pt[] => {
    const hull: Pt[] = [];
    for (const p of seq) {
      while (
        hull.length >= 2 &&
        cross(hull[hull.length - 2], hull[hull.length - 1], p) <= 0
      ) {
        hull.pop();
      }
      hull.push(p);
    }
    return hull;
  };
  const lower = build(pts);
  const upper = build([...pts].reverse());
  return [...lower.slice(0, -1), ...upper.slice(0, -1)];
}

function orientedBoundingBox(points: Pt[]): { corners: Pt[]; area: number } {
  // 最小面積の有向長方形
  const hull = convexHull(points);
  let best: { corners: Pt[]; area: number } | null = null;
  for (let i = 0; i < hull.length; i++) {
    const [ax, ay] = hull[i];
    const [bx, by] = hull[(i + 1) % hull.length];
    const angle = Math.atan2(by - ay, bx - ax);
    const ux = Math.cos(angle);
    const uy = Math.sin(angle);
    const vx = -uy;
    const vy = ux;
    const us = points.map(([x, y]) => x * ux + y * uy);
    const vs = points.map(([x, y]) => x * vx + y * vy);
    const u0 = Math.min(...us);
    const u1 = Math.max(...us);
    const v0 = Math.min(...vs);
    const v1 = Math.max(...vs);
    const area = (u1 - u0) * (v1 - v0);
    if (best === null || area < best.area) {
      const corner = (u: number, v: number): Pt => [ux * u + vx * v, uy * u + vy * v];
      best = { corners: [corner(u0, v0), corner(u1, v0), corner(u1, v1), corner(u0, v1)], area };
    }
  }
  return best!;
}
```

```cpp
#include <algorithm>
#include <cmath>
#include <utility>
#include <vector>

using Pt = std::pair<double, double>;

std::vector<Pt> convexHull(std::vector<Pt> pts) {
    std::sort(pts.begin(), pts.end());
    pts.erase(std::unique(pts.begin(), pts.end()), pts.end());
    auto cross = [](Pt o, Pt a, Pt b) {
        return (a.first - o.first) * (b.second - o.second) -
               (a.second - o.second) * (b.first - o.first);
    };
    auto build = [&](const std::vector<Pt>& seq) {
        std::vector<Pt> hull;
        for (Pt p : seq) {
            while (hull.size() >= 2 &&
                   cross(hull[hull.size() - 2], hull.back(), p) <= 0)
                hull.pop_back();
            hull.push_back(p);
        }
        return hull;
    };
    auto lower = build(pts);
    std::reverse(pts.begin(), pts.end());
    auto upper = build(pts);
    lower.pop_back();
    upper.pop_back();
    lower.insert(lower.end(), upper.begin(), upper.end());
    return lower;
}

// 最小面積の有向長方形の (4隅, 面積)
std::pair<std::vector<Pt>, double> orientedBoundingBox(
    const std::vector<Pt>& points) {
    auto hull = convexHull(points);
    std::vector<Pt> bestCorners;
    double bestArea = -1;
    int h = static_cast<int>(hull.size());
    for (int i = 0; i < h; i++) {
        auto [ax, ay] = hull[i];
        auto [bx, by] = hull[(i + 1) % h];
        double angle = std::atan2(by - ay, bx - ax);
        double ux = std::cos(angle), uy = std::sin(angle);
        double vx = -uy, vy = ux;
        double u0 = 1e100, u1 = -1e100, v0 = 1e100, v1 = -1e100;
        for (auto [x, y] : points) {
            double u = x * ux + y * uy, v = x * vx + y * vy;
            u0 = std::min(u0, u); u1 = std::max(u1, u);
            v0 = std::min(v0, v); v1 = std::max(v1, v);
        }
        double area = (u1 - u0) * (v1 - v0);
        if (bestArea < 0 || area < bestArea) {
            bestArea = area;
            bestCorners.clear();
            for (auto [u, v] : {std::pair{u0, v0}, {u1, v0}, {u1, v1}, {u0, v1}})
                bestCorners.push_back({ux * u + vx * v, uy * u + vy * v});
        }
    }
    return {bestCorners, bestArea};
}
```

```rust
type Pt = (f64, f64);

fn convex_hull(points: &[Pt]) -> Vec<Pt> {
    let mut pts: Vec<Pt> = points.to_vec();
    pts.sort_by(|a, b| a.0.partial_cmp(&b.0).unwrap().then(a.1.partial_cmp(&b.1).unwrap()));
    pts.dedup();
    let cross = |o: Pt, a: Pt, b: Pt| {
        (a.0 - o.0) * (b.1 - o.1) - (a.1 - o.1) * (b.0 - o.0)
    };
    let build = |seq: &[Pt]| {
        let mut hull: Vec<Pt> = Vec::new();
        for &p in seq {
            while hull.len() >= 2
                && cross(hull[hull.len() - 2], hull[hull.len() - 1], p) <= 0.0
            {
                hull.pop();
            }
            hull.push(p);
        }
        hull
    };
    let lower = build(&pts);
    pts.reverse();
    let upper = build(&pts);
    [lower[..lower.len() - 1].to_vec(), upper[..upper.len() - 1].to_vec()].concat()
}

// 最小面積の有向長方形の (4隅, 面積)
fn oriented_bounding_box(points: &[Pt]) -> (Vec<Pt>, f64) {
    let hull = convex_hull(points);
    let mut best: Option<(Vec<Pt>, f64)> = None;
    for i in 0..hull.len() {
        let (ax, ay) = hull[i];
        let (bx, by) = hull[(i + 1) % hull.len()];
        let angle = (by - ay).atan2(bx - ax);
        let (ux, uy) = (angle.cos(), angle.sin());
        let (vx, vy) = (-uy, ux);
        let (mut u0, mut u1, mut v0, mut v1) =
            (f64::INFINITY, f64::NEG_INFINITY, f64::INFINITY, f64::NEG_INFINITY);
        for &(x, y) in points {
            let u = x * ux + y * uy;
            let v = x * vx + y * vy;
            u0 = u0.min(u);
            u1 = u1.max(u);
            v0 = v0.min(v);
            v1 = v1.max(v);
        }
        let area = (u1 - u0) * (v1 - v0);
        if best.is_none() || area < best.as_ref().unwrap().1 {
            let corners = [(u0, v0), (u1, v0), (u1, v1), (u0, v1)]
                .iter()
                .map(|&(u, v)| (ux * u + vx * v, uy * u + vy * v))
                .collect();
            best = Some((corners, area));
        }
    }
    best.unwrap()
}
```

```csharp
using Pt = (double x, double y);

static List<Pt> ConvexHull(List<Pt> points)
{
    var pts = points.Distinct().OrderBy(p => p.x).ThenBy(p => p.y).ToList();
    static double Cross(Pt o, Pt a, Pt b) =>
        (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x);
    List<Pt> Build(IEnumerable<Pt> seq)
    {
        var hull = new List<Pt>();
        foreach (var p in seq)
        {
            while (hull.Count >= 2 && Cross(hull[^2], hull[^1], p) <= 0)
                hull.RemoveAt(hull.Count - 1);
            hull.Add(p);
        }
        return hull;
    }
    var lower = Build(pts);
    var upper = Build(pts.AsEnumerable().Reverse());
    return lower.SkipLast(1).Concat(upper.SkipLast(1)).ToList();
}

// 最小面積の有向長方形の (4隅, 面積)
static (List<Pt> corners, double area) OrientedBoundingBox(List<Pt> points)
{
    var hull = ConvexHull(points);
    (List<Pt> corners, double area)? best = null;
    for (int i = 0; i < hull.Count; i++)
    {
        var (ax, ay) = hull[i];
        var (bx, by) = hull[(i + 1) % hull.Count];
        double angle = Math.Atan2(by - ay, bx - ax);
        double ux = Math.Cos(angle), uy = Math.Sin(angle);
        double vx = -uy, vy = ux;
        var us = points.Select(p => p.x * ux + p.y * uy).ToList();
        var vs = points.Select(p => p.x * vx + p.y * vy).ToList();
        double area = (us.Max() - us.Min()) * (vs.Max() - vs.Min());
        if (best is null || area < best.Value.area)
        {
            Pt Corner(double u, double v) => (ux * u + vx * v, uy * u + vy * v);
            var corners = new List<Pt>
            {
                Corner(us.Min(), vs.Min()), Corner(us.Max(), vs.Min()),
                Corner(us.Max(), vs.Max()), Corner(us.Min(), vs.Max()),
            };
            best = (corners, area);
        }
    }
    return best!.Value;
}
```
