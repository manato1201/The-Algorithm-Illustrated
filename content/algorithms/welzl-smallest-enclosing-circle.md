---
name: ウェルツル法(最小包含円)
category: 計算幾何
subcategory: 分割統治・走査
complexity: 期待 O(n)(点をランダムな順に並べた場合)
summary: 平面上の点をすべて含む最小の円を、点を1つずつ加えながら「円の周上に必ず来る点」を絞り込んで求める。期待線形時間のランダム化アルゴリズム。
---

## 概要

点の集合を覆う最小の円(最小包含円)は、衝突判定のための境界円、配置の中心の決定、施設の最適な立地(どこに置けば最遠の顧客までの距離が最小か)、ゲームのバウンディングスフィアなどに使われる。素朴には「周上に来る2点または3点のすべての組」を試せば求まるが、O(n⁴) かかる。

ウェルツル(Emo Welzl、1991年)は、次の観察で期待線形時間のアルゴリズムを示した。**点 `p` が、他の点で作った最小包含円の外にあるなら、全体の最小包含円の周上には必ず `p` が乗る**。この性質で、周上に乗ることが確定した点の集合を増やしながら、問題を小さく分解していける。点の処理順をランダムにしておけば、「円を作り直す」ことが起きる回数の期待値が小さくなり、全体で期待 O(n) になる。

## 仕組み

点を乱順にして、次の入れ子のループで円 `C` を更新する(周上の点を2個まで確定させる反復版)。

1. 点 `p₁, p₂, ..., pₙ` を順に見る。`pᵢ` が現在の円の内側(境界を含む)なら何もしない
2. `pᵢ` が外側なら、`pᵢ` は最小円の周上にある。`C` を「`pᵢ` だけの円(半径0)」にして、`p₁..pᵢ₋₁` を見直す
   - `pⱼ`(`j < i`)が `C` の外なら、`pᵢ` と `pⱼ` は両方とも周上にある。`C` を「`pᵢ` と `pⱼ` を直径とする円」にして、`p₁..pⱼ₋₁` を見直す
     - `pₖ`(`k < j`)が `C` の外なら、3点 `pᵢ, pⱼ, pₖ` が周上にある。`C` を「3点を通る円(外接円)」にする
3. 最後に得られた `C` が全点を含む最小の円

3点が一直線上にあるときは外接円が定義できないので、この場合は3点のうち最も離れた2点を直径とする円を使う。

## 特性・トレードオフ

- **期待線形時間**: 最悪は O(n³) 相当だが、ランダムに並べ直せば、円の更新が起きる確率が `3/i` 程度に抑えられ、期待で O(n)。並べ替えを省くと、整列された入力などで性能が崩れる
- **一意性**: 最小包含円は常にただ1つ。2点または3点が周上で決まる
- **次元の一般化**: 同じ発想が、d 次元の最小包含球に拡張できる(周上の点は最大 d+1 個)。実装は円より複雑になる
- **浮動小数点の注意**: 「円の内側」の判定に許容誤差(epsilon)が要る。外接円の中心の計算は、3点が一直線に近いと数値的に不安定になる
- **使いどころ**: バウンディングサークル・スフィアの生成、配置問題(1-センター問題)、データの外れ値を含む範囲の可視化

## 実装例

```python
import random
from math import dist, hypot


def circle_from_two(a, b):
    c = ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2)
    return c, dist(a, b) / 2


def circle_from_three(a, b, c):
    bx, by = b[0] - a[0], b[1] - a[1]
    cx, cy = c[0] - a[0], c[1] - a[1]
    d = 2 * (bx * cy - by * cx)
    if abs(d) < 1e-12:  # ほぼ一直線: 最も離れた2点を直径にする
        return max((circle_from_two(a, b), circle_from_two(a, c), circle_from_two(b, c)), key=lambda t: t[1])
    ux = (cy * (bx * bx + by * by) - by * (cx * cx + cy * cy)) / d
    uy = (bx * (cx * cx + cy * cy) - cx * (bx * bx + by * by)) / d
    return (a[0] + ux, a[1] + uy), hypot(ux, uy)


def inside(circle, p, eps=1e-9):
    return dist(circle[0], p) <= circle[1] + eps


def smallest_enclosing_circle(points, seed=0):
    pts = list(points)
    random.Random(seed).shuffle(pts)
    c = None
    for i, p in enumerate(pts):
        if c is None or not inside(c, p):
            c = (p, 0.0)
            for j in range(i):
                if not inside(c, pts[j]):
                    c = circle_from_two(p, pts[j])
                    for k in range(j):
                        if not inside(c, pts[k]):
                            c = circle_from_three(p, pts[j], pts[k])
    return c


center, radius = smallest_enclosing_circle([(0, 0), (4, 0), (0, 3), (1, 1), (2, 2)])
print(center, radius)  # (2.0, 1.5) 2.5
```

```typescript
type Pt = [number, number];
type Circle = { c: Pt; r: number };

const d2 = (a: Pt, b: Pt): number => Math.hypot(a[0] - b[0], a[1] - b[1]);
const fromTwo = (a: Pt, b: Pt): Circle => ({
  c: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2],
  r: d2(a, b) / 2,
});

function fromThree(a: Pt, b: Pt, c: Pt): Circle {
  const bx = b[0] - a[0],
    by = b[1] - a[1];
  const cx = c[0] - a[0],
    cy = c[1] - a[1];
  const d = 2 * (bx * cy - by * cx);
  if (Math.abs(d) < 1e-12) {
    return [fromTwo(a, b), fromTwo(a, c), fromTwo(b, c)].reduce((x, y) =>
      y.r > x.r ? y : x,
    );
  }
  const ux = (cy * (bx * bx + by * by) - by * (cx * cx + cy * cy)) / d;
  const uy = (bx * (cx * cx + cy * cy) - cx * (bx * bx + by * by)) / d;
  return { c: [a[0] + ux, a[1] + uy], r: Math.hypot(ux, uy) };
}

const inside = (c: Circle, p: Pt): boolean => d2(c.c, p) <= c.r + 1e-9;

function smallestEnclosingCircle(points: Pt[]): Circle {
  const pts = [...points];
  let seed = 12345; // 固定シードの簡易乱数で並べ替える
  for (let i = pts.length - 1; i > 0; i--) {
    seed = (Math.imul(1103515245, seed) + 12345) & 0x7fffffff;
    const j = seed % (i + 1);
    [pts[i], pts[j]] = [pts[j], pts[i]];
  }
  let c: Circle | null = null;
  for (let i = 0; i < pts.length; i++) {
    if (c === null || !inside(c, pts[i])) {
      c = { c: pts[i], r: 0 };
      for (let j = 0; j < i; j++) {
        if (!inside(c, pts[j])) {
          c = fromTwo(pts[i], pts[j]);
          for (let k = 0; k < j; k++) {
            if (!inside(c, pts[k])) c = fromThree(pts[i], pts[j], pts[k]);
          }
        }
      }
    }
  }
  return c!;
}

console.log(
  smallestEnclosingCircle([
    [0, 0],
    [4, 0],
    [0, 3],
    [1, 1],
    [2, 2],
  ]),
); // { c: [2, 1.5], r: 2.5 }
```

```cpp
#include <cmath>
#include <optional>
#include <utility>
#include <vector>

using Point = std::pair<double, double>;
struct Circle {
    Point center;
    double radius;
};

static double dist(const Point& a, const Point& b) {
    return std::hypot(a.first - b.first, a.second - b.second);
}

Circle circleFromTwo(const Point& a, const Point& b) {
    return {{(a.first + b.first) / 2, (a.second + b.second) / 2}, dist(a, b) / 2};
}

Circle circleFromThree(const Point& a, const Point& b, const Point& c) {
    double bx = b.first - a.first, by = b.second - a.second;
    double cx = c.first - a.first, cy = c.second - a.second;
    double d = 2 * (bx * cy - by * cx);
    if (std::abs(d) < 1e-12) {  // ほぼ一直線: 最も離れた2点を直径にする
        Circle best = circleFromTwo(a, b);
        for (Circle cand : {circleFromTwo(a, c), circleFromTwo(b, c)})
            if (cand.radius > best.radius) best = cand;
        return best;
    }
    double ux = (cy * (bx * bx + by * by) - by * (cx * cx + cy * cy)) / d;
    double uy = (bx * (cx * cx + cy * cy) - cx * (bx * bx + by * by)) / d;
    return {{a.first + ux, a.second + uy}, std::hypot(ux, uy)};
}

bool inside(const Circle& circle, const Point& p, double eps = 1e-9) {
    return dist(circle.center, p) <= circle.radius + eps;
}

std::optional<Circle> smallestEnclosingCircle(const std::vector<Point>& points, long seed = 0) {
    std::vector<Point> pts = points;
    // 固定シードの簡易乱数(線形合同法)で並べ替える
    for (int i = static_cast<int>(pts.size()) - 1; i > 0; i--) {
        seed = (1103515245L * seed + 12345) & 0x7fffffffL;
        std::swap(pts[i], pts[seed % (i + 1)]);
    }
    std::optional<Circle> c;
    for (int i = 0; i < static_cast<int>(pts.size()); i++) {
        if (!c || !inside(*c, pts[i])) {
            c = Circle{pts[i], 0.0};
            for (int j = 0; j < i; j++) {
                if (!inside(*c, pts[j])) {
                    c = circleFromTwo(pts[i], pts[j]);
                    for (int k = 0; k < j; k++)
                        if (!inside(*c, pts[k])) c = circleFromThree(pts[i], pts[j], pts[k]);
                }
            }
        }
    }
    return c;
}
```

```rust
type Point = (f64, f64);

#[derive(Clone, Copy)]
struct Circle {
    center: Point,
    radius: f64,
}

fn dist(a: Point, b: Point) -> f64 {
    (a.0 - b.0).hypot(a.1 - b.1)
}

fn circle_from_two(a: Point, b: Point) -> Circle {
    Circle {
        center: ((a.0 + b.0) / 2.0, (a.1 + b.1) / 2.0),
        radius: dist(a, b) / 2.0,
    }
}

fn circle_from_three(a: Point, b: Point, c: Point) -> Circle {
    let (bx, by) = (b.0 - a.0, b.1 - a.1);
    let (cx, cy) = (c.0 - a.0, c.1 - a.1);
    let d = 2.0 * (bx * cy - by * cx);
    if d.abs() < 1e-12 {
        // ほぼ一直線: 最も離れた2点を直径にする
        let mut best = circle_from_two(a, b);
        for cand in [circle_from_two(a, c), circle_from_two(b, c)] {
            if cand.radius > best.radius {
                best = cand;
            }
        }
        return best;
    }
    let ux = (cy * (bx * bx + by * by) - by * (cx * cx + cy * cy)) / d;
    let uy = (bx * (cx * cx + cy * cy) - cx * (bx * bx + by * by)) / d;
    Circle {
        center: (a.0 + ux, a.1 + uy),
        radius: ux.hypot(uy),
    }
}

fn inside(circle: &Circle, p: Point) -> bool {
    dist(circle.center, p) <= circle.radius + 1e-9
}

fn smallest_enclosing_circle(points: &[Point], seed: i64) -> Option<Circle> {
    let mut pts = points.to_vec();
    let mut seed = seed;
    // 固定シードの簡易乱数(線形合同法)で並べ替える
    for i in (1..pts.len()).rev() {
        seed = (1103515245i64.wrapping_mul(seed) + 12345) & 0x7fff_ffff;
        pts.swap(i, (seed % (i as i64 + 1)) as usize);
    }
    let mut c: Option<Circle> = None;
    for i in 0..pts.len() {
        if c.map_or(true, |c| !inside(&c, pts[i])) {
            c = Some(Circle { center: pts[i], radius: 0.0 });
            for j in 0..i {
                if !inside(&c.unwrap(), pts[j]) {
                    c = Some(circle_from_two(pts[i], pts[j]));
                    for k in 0..j {
                        if !inside(&c.unwrap(), pts[k]) {
                            c = Some(circle_from_three(pts[i], pts[j], pts[k]));
                        }
                    }
                }
            }
        }
    }
    c
}
```

```csharp
using System;
using System.Collections.Generic;

using Point = (double X, double Y);
using Circle = ((double X, double Y) Center, double Radius);


static double Dist(Point a, Point b) =>
    Math.Sqrt((a.X - b.X) * (a.X - b.X) + (a.Y - b.Y) * (a.Y - b.Y));

static Circle CircleFromTwo(Point a, Point b) =>
    (((a.X + b.X) / 2, (a.Y + b.Y) / 2), Dist(a, b) / 2);

static Circle CircleFromThree(Point a, Point b, Point c)
{
    double bx = b.X - a.X, by = b.Y - a.Y;
    double cx = c.X - a.X, cy = c.Y - a.Y;
    double d = 2 * (bx * cy - by * cx);
    if (Math.Abs(d) < 1e-12)  // ほぼ一直線: 最も離れた2点を直径にする
    {
        var best = CircleFromTwo(a, b);
        foreach (var cand in new[] { CircleFromTwo(a, c), CircleFromTwo(b, c) })
            if (cand.Radius > best.Radius) best = cand;
        return best;
    }
    double ux = (cy * (bx * bx + by * by) - by * (cx * cx + cy * cy)) / d;
    double uy = (bx * (cx * cx + cy * cy) - cx * (bx * bx + by * by)) / d;
    return ((a.X + ux, a.Y + uy), Math.Sqrt(ux * ux + uy * uy));
}

static bool Inside(Circle circle, Point p) => Dist(circle.Center, p) <= circle.Radius + 1e-9;

static Circle? SmallestEnclosingCircle(List<Point> points, long seed = 0)
{
    var pts = new List<Point>(points);
    // 固定シードの簡易乱数(線形合同法)で並べ替える
    for (int i = pts.Count - 1; i > 0; i--)
    {
        seed = (1103515245L * seed + 12345) & 0x7fffffffL;
        int j = (int)(seed % (i + 1));
        (pts[i], pts[j]) = (pts[j], pts[i]);
    }
    Circle? c = null;
    for (int i = 0; i < pts.Count; i++)
    {
        if (c is null || !Inside(c.Value, pts[i]))
        {
            c = (pts[i], 0.0);
            for (int j = 0; j < i; j++)
            {
                if (!Inside(c.Value, pts[j]))
                {
                    c = CircleFromTwo(pts[i], pts[j]);
                    for (int k = 0; k < j; k++)
                        if (!Inside(c.Value, pts[k])) c = CircleFromThree(pts[i], pts[j], pts[k]);
                }
            }
        }
    }
    return c;
}
```
