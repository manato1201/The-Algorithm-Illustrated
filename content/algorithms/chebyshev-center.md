---
name: Chebyshev中心(最大内接円)
category: 計算幾何
subcategory: 凸包・多角形
complexity: O(n² log(1/ε))(素朴な逐次クリッピング+半径の二分探索)
summary: 凸多角形の中に入る最大の円の中心を求める問題で、施設配置や安全マージンの最大化に使われる。
---

## 概要

「この敷地の中で、境界から最も離れた場所はどこか」「壁にぶつからずに置ける最大の円形タンクはどこに置けるか」。こうした問いへの答えがChebyshev中心、すなわち凸領域に内接する最大の円の中心である。重心や外接円の中心とは違い、「最も近い境界までの距離」を最大化する点であり、ロボットの経路の安全マージンや、制約条件の中で最も余裕のある解を選ぶ場面で重要になる。

線形計画法の言葉では、半平面の共通部分に対して内接球の半径を最大化する問題として定式化できる。

## 仕組み

半径rを固定すれば、判定問題に帰着できるのがポイントである。

1. 中心は「各辺から内側へr以上離れた領域」になければならない。これは各辺を内側へrだけ平行移動した半平面の共通部分である
2. 半平面の共通部分は、凸多角形を1辺ずつクリッピング(Sutherland–Hodgman法)して求められる。空でなければ半径rの円が置ける
3. 「置ける/置けない」はrについて単調なので、rを二分探索して最大値を求める。最後に残った実行可能領域の任意の点(例えば重心)が中心になる

実装例は反時計回りの凸多角形を前提とする。

## 特性・トレードオフ

- **計算量**: 逐次クリッピングは1辺ごとに頂点数O(n)の多角形を走査するので判定1回でO(n²)かかり、二分探索の反復回数は精度εに対してO(log(1/ε))。合計O(n² log(1/ε))。半平面交差を専用手法で求めれば判定はO(n log n)やO(n)にできる
- **最適解の形**: 最大円は通常2〜3本の辺に接する。接する辺が2本だけの場合は中心が線分状に自由度を持つことがある
- **非凸領域では別問題**: 非凸多角形の最大内接円は、中心軸(骨格)上の候補を調べるなど別のアプローチが必要になる
- **使いどころ**: 施設配置、ロボットの安全な経路、線形計画の解析中心の近似、メッシュ生成の品質評価など

## 使うときの注意

入力多角形の頂点順序(反時計回りか時計回りか)を取り違えると、半平面の向きがすべて逆になり実行可能領域が空になる。符号付き面積で向きを確認してから使うこと。また二分探索の上限は多角形の外接矩形の対角線など、確実に「置けない」値に取る(実装例の上限1e4は座標スケールがそれ未満という前提の固定値である)。

## 実装例

```python
import math


def _feasible(polygon, r):
    # 各辺から内側へ r 以上離れた領域(半平面の共通部分)
    region = list(polygon)
    n = len(polygon)
    for i in range(n):
        if not region:
            break
        ax, ay = polygon[i]
        bx, by = polygon[(i + 1) % n]
        ex, ey = bx - ax, by - ay
        length = math.hypot(ex, ey)

        def value(p):
            return (ex * (p[1] - ay) - ey * (p[0] - ax)) / length

        nxt = []
        for j in range(len(region)):
            cur, prev = region[j], region[j - 1]
            vc, vp = value(cur) - r, value(prev) - r
            if vc >= 0:
                if vp < 0:
                    t = vp / (vp - vc)
                    nxt.append((prev[0] + (cur[0] - prev[0]) * t,
                                prev[1] + (cur[1] - prev[1]) * t))
                nxt.append(cur)
            elif vp >= 0:
                t = vp / (vp - vc)
                nxt.append((prev[0] + (cur[0] - prev[0]) * t,
                            prev[1] + (cur[1] - prev[1]) * t))
        region = nxt
    return region


def chebyshev_center(polygon, iterations=60):
    # 反時計回りの凸多角形に内接する最大円の (中心, 半径)
    lo, hi = 0.0, 1e4
    for _ in range(iterations):
        mid = (lo + hi) / 2
        if _feasible(polygon, mid):
            lo = mid
        else:
            hi = mid
    region = _feasible(polygon, lo)
    cx = sum(p[0] for p in region) / len(region)
    cy = sum(p[1] for p in region) / len(region)
    return (cx, cy), lo
```

```typescript
type Pt = [number, number];

function feasibleRegion(polygon: Pt[], r: number): Pt[] {
  // 各辺から内側へ r 以上離れた領域(半平面の共通部分)
  let region = [...polygon];
  const n = polygon.length;
  for (let i = 0; i < n && region.length > 0; i++) {
    const [ax, ay] = polygon[i];
    const [bx, by] = polygon[(i + 1) % n];
    const ex = bx - ax;
    const ey = by - ay;
    const length = Math.hypot(ex, ey);
    const value = (p: Pt) => (ex * (p[1] - ay) - ey * (p[0] - ax)) / length;
    const next: Pt[] = [];
    for (let j = 0; j < region.length; j++) {
      const cur = region[j];
      const prev = region[(j + region.length - 1) % region.length];
      const vc = value(cur) - r;
      const vp = value(prev) - r;
      if (vc >= 0) {
        if (vp < 0) {
          const t = vp / (vp - vc);
          next.push([prev[0] + (cur[0] - prev[0]) * t, prev[1] + (cur[1] - prev[1]) * t]);
        }
        next.push(cur);
      } else if (vp >= 0) {
        const t = vp / (vp - vc);
        next.push([prev[0] + (cur[0] - prev[0]) * t, prev[1] + (cur[1] - prev[1]) * t]);
      }
    }
    region = next;
  }
  return region;
}

function chebyshevCenter(
  polygon: Pt[],
  iterations = 60,
): { center: Pt; radius: number } {
  // 反時計回りの凸多角形に内接する最大円
  let lo = 0;
  let hi = 1e4;
  for (let i = 0; i < iterations; i++) {
    const mid = (lo + hi) / 2;
    if (feasibleRegion(polygon, mid).length > 0) lo = mid;
    else hi = mid;
  }
  const region = feasibleRegion(polygon, lo);
  const cx = region.reduce((s, p) => s + p[0], 0) / region.length;
  const cy = region.reduce((s, p) => s + p[1], 0) / region.length;
  return { center: [cx, cy], radius: lo };
}
```

```cpp
#include <cmath>
#include <utility>
#include <vector>

using Pt = std::pair<double, double>;

// 各辺から内側へ r 以上離れた領域(半平面の共通部分)
std::vector<Pt> feasibleRegion(const std::vector<Pt>& polygon, double r) {
    std::vector<Pt> region = polygon;
    int n = static_cast<int>(polygon.size());
    for (int i = 0; i < n && !region.empty(); i++) {
        auto [ax, ay] = polygon[i];
        auto [bx, by] = polygon[(i + 1) % n];
        double ex = bx - ax, ey = by - ay;
        double length = std::hypot(ex, ey);
        auto value = [&](Pt p) {
            return (ex * (p.second - ay) - ey * (p.first - ax)) / length;
        };
        std::vector<Pt> next;
        int m = static_cast<int>(region.size());
        for (int j = 0; j < m; j++) {
            Pt cur = region[j];
            Pt prev = region[(j + m - 1) % m];
            double vc = value(cur) - r, vp = value(prev) - r;
            if (vc >= 0) {
                if (vp < 0) {
                    double t = vp / (vp - vc);
                    next.push_back({prev.first + (cur.first - prev.first) * t,
                                    prev.second + (cur.second - prev.second) * t});
                }
                next.push_back(cur);
            } else if (vp >= 0) {
                double t = vp / (vp - vc);
                next.push_back({prev.first + (cur.first - prev.first) * t,
                                prev.second + (cur.second - prev.second) * t});
            }
        }
        region = next;
    }
    return region;
}

// 反時計回りの凸多角形に内接する最大円の (中心, 半径)
std::pair<Pt, double> chebyshevCenter(const std::vector<Pt>& polygon,
                                      int iterations = 60) {
    double lo = 0.0, hi = 1e4;
    for (int i = 0; i < iterations; i++) {
        double mid = (lo + hi) / 2;
        if (!feasibleRegion(polygon, mid).empty()) lo = mid;
        else hi = mid;
    }
    auto region = feasibleRegion(polygon, lo);
    double cx = 0, cy = 0;
    for (auto p : region) {
        cx += p.first;
        cy += p.second;
    }
    return {{cx / region.size(), cy / region.size()}, lo};
}
```

```rust
type Pt = (f64, f64);

// 各辺から内側へ r 以上離れた領域(半平面の共通部分)
fn feasible_region(polygon: &[Pt], r: f64) -> Vec<Pt> {
    let mut region: Vec<Pt> = polygon.to_vec();
    let n = polygon.len();
    for i in 0..n {
        if region.is_empty() {
            break;
        }
        let (ax, ay) = polygon[i];
        let (bx, by) = polygon[(i + 1) % n];
        let (ex, ey) = (bx - ax, by - ay);
        let length = ex.hypot(ey);
        let value = |p: Pt| (ex * (p.1 - ay) - ey * (p.0 - ax)) / length;
        let mut next = Vec::new();
        let m = region.len();
        for j in 0..m {
            let cur = region[j];
            let prev = region[(j + m - 1) % m];
            let vc = value(cur) - r;
            let vp = value(prev) - r;
            if vc >= 0.0 {
                if vp < 0.0 {
                    let t = vp / (vp - vc);
                    next.push((prev.0 + (cur.0 - prev.0) * t,
                               prev.1 + (cur.1 - prev.1) * t));
                }
                next.push(cur);
            } else if vp >= 0.0 {
                let t = vp / (vp - vc);
                next.push((prev.0 + (cur.0 - prev.0) * t,
                           prev.1 + (cur.1 - prev.1) * t));
            }
        }
        region = next;
    }
    region
}

// 反時計回りの凸多角形に内接する最大円の (中心, 半径)
fn chebyshev_center(polygon: &[Pt], iterations: usize) -> (Pt, f64) {
    let (mut lo, mut hi) = (0.0, 1e4);
    for _ in 0..iterations {
        let mid = (lo + hi) / 2.0;
        if !feasible_region(polygon, mid).is_empty() {
            lo = mid;
        } else {
            hi = mid;
        }
    }
    let region = feasible_region(polygon, lo);
    let cx = region.iter().map(|p| p.0).sum::<f64>() / region.len() as f64;
    let cy = region.iter().map(|p| p.1).sum::<f64>() / region.len() as f64;
    ((cx, cy), lo)
}
```

```csharp
using Pt = (double x, double y);

// 各辺から内側へ r 以上離れた領域(半平面の共通部分)
static List<Pt> FeasibleRegion(List<Pt> polygon, double r)
{
    var region = new List<Pt>(polygon);
    int n = polygon.Count;
    for (int i = 0; i < n && region.Count > 0; i++)
    {
        var (ax, ay) = polygon[i];
        var (bx, by) = polygon[(i + 1) % n];
        double ex = bx - ax, ey = by - ay;
        double length = Math.Sqrt(ex * ex + ey * ey);
        double Value(Pt p) => (ex * (p.y - ay) - ey * (p.x - ax)) / length;
        var next = new List<Pt>();
        int m = region.Count;
        for (int j = 0; j < m; j++)
        {
            var cur = region[j];
            var prev = region[(j + m - 1) % m];
            double vc = Value(cur) - r, vp = Value(prev) - r;
            if (vc >= 0)
            {
                if (vp < 0)
                {
                    double t = vp / (vp - vc);
                    next.Add((prev.x + (cur.x - prev.x) * t,
                              prev.y + (cur.y - prev.y) * t));
                }
                next.Add(cur);
            }
            else if (vp >= 0)
            {
                double t = vp / (vp - vc);
                next.Add((prev.x + (cur.x - prev.x) * t,
                          prev.y + (cur.y - prev.y) * t));
            }
        }
        region = next;
    }
    return region;
}

// 反時計回りの凸多角形に内接する最大円の (中心, 半径)
static (Pt center, double radius) ChebyshevCenter(List<Pt> polygon, int iterations = 60)
{
    double lo = 0, hi = 1e4;
    for (int i = 0; i < iterations; i++)
    {
        double mid = (lo + hi) / 2;
        if (FeasibleRegion(polygon, mid).Count > 0) lo = mid;
        else hi = mid;
    }
    var region = FeasibleRegion(polygon, lo);
    double cx = region.Average(p => p.x);
    double cy = region.Average(p => p.y);
    return ((cx, cy), lo);
}
```
