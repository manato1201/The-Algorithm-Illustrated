---
name: Ritterのバウンディング球
category: CG・3Dレンダリング
subcategory: ジオメトリ処理
complexity: O(n)
summary: 点群を包む球を、最も離れた2点から始めて合計3回の線形走査で広げる近似法で高速に求める。
---

## 概要

3Dモデルを描画や衝突判定に使うとき、まず「全体を包む球」で大まかに判定してから詳細計算に入るのが定石である。その包む球は最小でなくてもよく、速く求まることが大事になる。Ritterの方法は、最小球の厳密計算を避け、数回の線形走査だけで「ほぼ最小」の球を得る近似アルゴリズムとして広く使われてきた。

ここでは説明のため2次元の円で示すが、手順はベクトル演算だけなので3次元の球でもそのまま使える。

## 仕組み

1. 任意の点から最も遠い点Aを探し、次にAから最も遠い点Bを探す。AとBは直径の両端の近似になる
2. ABを直径とする球(中心は中点、半径はAB/2)から始める
3. 全点を1回走査し、球の外にある点Pを見つけたら、中心をPの方向へ寄せながら半径を広げてPを取り込む。新しい半径は (r + |中心P|) / 2 で、反対側の球面が元の位置に残るよう中心を動かす

走査は合計3回で終わる。初期の直径の選び方を工夫する変種(各軸の最小・最大点から候補を選ぶなど)もある。

## 特性・トレードオフ

- **計算量**: O(n)。走査3回のみで、追加メモリもO(1)
- **近似の質**: 最小球より大きくなる(その割合は点配置と走査順に依存し、固定の%では言えない)が、衝突判定の前段フィルタとしては十分なことが多い
- **順序依存**: 点の走査順で結果が変わる。外側の点を先に処理すると無駄な拡大が減る
- **使いどころ**: バウンディングボリューム階層の葉、視錐台カリング、衝突判定のブロードフェーズなど

## 使うときの注意

「包む球が小さいほど良い」場面では、Ritter法の結果を初期値にして、球面上の点だけを対象に厳密な最小球(Welzl法など)を解く二段構えが有効である。また浮動小数点誤差で球面上の点がわずかにはみ出すことがあるため、用途に応じて半径に小さなマージンを足す。

## 実装例

```python
import math


def ritter_bounding_circle(points):
    # 点群を包む円の近似 (中心, 半径)。3次元でも同じ手順
    def farthest(from_point):
        return max(points, key=lambda p: math.dist(p, from_point))

    a = farthest(points[0])
    b = farthest(a)
    center = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]
    radius = math.dist(a, b) / 2
    for p in points:
        d = math.dist(center, p)
        if d > radius:
            # 中心を p へ寄せ、反対側の球面を残して半径を広げる
            new_radius = (radius + d) / 2
            t = (new_radius - radius) / d
            center[0] += (p[0] - center[0]) * t
            center[1] += (p[1] - center[1]) * t
            radius = new_radius
    return tuple(center), radius
```

```typescript
function ritterBoundingCircle(
  points: [number, number][],
): { center: [number, number]; radius: number } {
  // 点群を包む円の近似。3次元でも同じ手順
  const dist = (a: [number, number], b: [number, number]) =>
    Math.hypot(a[0] - b[0], a[1] - b[1]);
  const farthest = (from: [number, number]) =>
    points.reduce((best, p) => (dist(p, from) > dist(best, from) ? p : best));
  const a = farthest(points[0]);
  const b = farthest(a);
  const center: [number, number] = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  let radius = dist(a, b) / 2;
  for (const p of points) {
    const d = dist(center, p);
    if (d > radius) {
      // 中心を p へ寄せ、反対側の球面を残して半径を広げる
      const newRadius = (radius + d) / 2;
      const t = (newRadius - radius) / d;
      center[0] += (p[0] - center[0]) * t;
      center[1] += (p[1] - center[1]) * t;
      radius = newRadius;
    }
  }
  return { center, radius };
}
```

```cpp
#include <cmath>
#include <utility>
#include <vector>

using Pt = std::pair<double, double>;

// 点群を包む円の近似 (中心, 半径)。3次元でも同じ手順
std::pair<Pt, double> ritterBoundingCircle(const std::vector<Pt>& points) {
    auto dist = [](Pt a, Pt b) {
        return std::hypot(a.first - b.first, a.second - b.second);
    };
    auto farthest = [&](Pt from) {
        Pt best = points[0];
        for (Pt p : points)
            if (dist(p, from) > dist(best, from)) best = p;
        return best;
    };
    Pt a = farthest(points[0]);
    Pt b = farthest(a);
    Pt center{(a.first + b.first) / 2, (a.second + b.second) / 2};
    double radius = dist(a, b) / 2;
    for (Pt p : points) {
        double d = dist(center, p);
        if (d > radius) {
            // 中心を p へ寄せ、反対側の球面を残して半径を広げる
            double newRadius = (radius + d) / 2;
            double t = (newRadius - radius) / d;
            center.first += (p.first - center.first) * t;
            center.second += (p.second - center.second) * t;
            radius = newRadius;
        }
    }
    return {center, radius};
}
```

```rust
fn ritter_bounding_circle(points: &[(f64, f64)]) -> ((f64, f64), f64) {
    // 点群を包む円の近似 (中心, 半径)。3次元でも同じ手順
    let dist = |a: (f64, f64), b: (f64, f64)| (a.0 - b.0).hypot(a.1 - b.1);
    let farthest = |from: (f64, f64)| {
        *points
            .iter()
            .max_by(|a, b| dist(**a, from).partial_cmp(&dist(**b, from)).unwrap())
            .unwrap()
    };
    let a = farthest(points[0]);
    let b = farthest(a);
    let mut center = ((a.0 + b.0) / 2.0, (a.1 + b.1) / 2.0);
    let mut radius = dist(a, b) / 2.0;
    for &p in points {
        let d = dist(center, p);
        if d > radius {
            // 中心を p へ寄せ、反対側の球面を残して半径を広げる
            let new_radius = (radius + d) / 2.0;
            let t = (new_radius - radius) / d;
            center.0 += (p.0 - center.0) * t;
            center.1 += (p.1 - center.1) * t;
            radius = new_radius;
        }
    }
    (center, radius)
}
```

```csharp
static ((double x, double y) center, double radius) RitterBoundingCircle(
    List<(double x, double y)> points)
{
    // 点群を包む円の近似。3次元でも同じ手順
    static double Dist((double x, double y) a, (double x, double y) b) =>
        Math.Sqrt((a.x - b.x) * (a.x - b.x) + (a.y - b.y) * (a.y - b.y));
    (double x, double y) Farthest((double x, double y) from) =>
        points.MaxBy(p => Dist(p, from));
    var a = Farthest(points[0]);
    var b = Farthest(a);
    var center = (x: (a.x + b.x) / 2, y: (a.y + b.y) / 2);
    double radius = Dist(a, b) / 2;
    foreach (var p in points)
    {
        double d = Dist(center, p);
        if (d > radius)
        {
            // 中心を p へ寄せ、反対側の球面を残して半径を広げる
            double newRadius = (radius + d) / 2;
            double t = (newRadius - radius) / d;
            center.x += (p.x - center.x) * t;
            center.y += (p.y - center.y) * t;
            radius = newRadius;
        }
    }
    return (center, radius);
}
```
