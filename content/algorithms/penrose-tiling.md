---
name: ペンローズタイル
category: ゲーム
subcategory: 手続き型コンテンツ生成
complexity: O(N)(Nは最終的な三角形の数、細分化ごとに約2.6倍)
summary: 2種類の三角形の細分化を繰り返して得られる、並進対称性を持たない非周期タイリング。
---

## 概要

タイルを敷き詰めるとき、通常は周期的な繰り返しになる。では、決して周期的に繰り返さない敷き詰めは作れるのか。ペンローズタイルはその問いへの答えとして知られる非周期タイリングで、2種類のタイル(凧と矢、あるいは菱形2種)だけで平面を埋められるのに、全体をずらして重ねる並進対称性を持たない。

準結晶の構造とも関係が深く、数学と物理の両方で取り上げられる。生成方法はいくつかあるが、ここではRobinson三角形と呼ばれる細い三角形・太い三角形の細分化を使う。

## 仕組み

2種類の三角形は、辺を黄金比φ=(1+√5)/2で割ることで、より小さい同じ2種類の三角形へ分割できる。

1. 正十角形を10個の細い三角形で埋めた状態から始める
2. 細い三角形は細い三角形1個と太い三角形1個へ、太い三角形は太い三角形2個と細い三角形1個へ分割する
3. 分割を繰り返すと三角形は小さくなり、全体のパターンは非周期的な構造を持つ

分割の際、隣り合う三角形同士で辺の分割点が一致するため、隙間も重なりも生じない。実装例は三角形のリスト(種類と3頂点)を返す。

## 特性・トレードオフ

- **計算量**: 細分化1回で三角形の数は約2.6倍になる。生成は最終個数に比例する
- **非周期性**: 局所的には同じ模様が何度も現れるが、全体を平行移動して重ねることはできない。初期配置の正十角形から作る有限パッチ自体は回転対称に保たれるが、平面全体を埋める無限タイリングには並進対称性がない、というのが非周期性の主張である
- **黄金比の役割**: 2種類の三角形の個数の比は細分化を重ねると黄金比に近づく。辺の分割比がφであることが、分割点の一致を保証する
- **使いどころ**: 非周期パターンの生成、準結晶の可視化、装飾デザインなど

## 使うときの注意

細分化を重ねると三角形の数が指数的に増えるため、描画解像度に合わせて回数を決める。また浮動小数点で頂点を共有判定する場合は、座標の丸め誤差で同じ点が別点に見えることがある。辺を描くだけなら重複描画で済むが、タイルとして扱う場合は許容誤差付きの同一視が必要になる。

## 実装例

```python
import math

PHI = (1 + math.sqrt(5)) / 2


def _subdivide(triangles):
    # 三角形は (種類, A, B, C)。0=細い型, 1=太い型
    out = []
    for color, a, b, c in triangles:
        if color == 0:
            p = (a[0] + (b[0] - a[0]) / PHI, a[1] + (b[1] - a[1]) / PHI)
            out.append((0, c, p, b))
            out.append((1, p, c, a))
        else:
            q = (b[0] + (a[0] - b[0]) / PHI, b[1] + (a[1] - b[1]) / PHI)
            r = (b[0] + (c[0] - b[0]) / PHI, b[1] + (c[1] - b[1]) / PHI)
            out.append((1, r, c, a))
            out.append((1, q, r, b))
            out.append((0, r, q, a))
    return out


def penrose_tiling(iterations):
    # 正十角形から始めて iterations 回細分化した三角形リストを返す
    triangles = []
    for i in range(10):
        b = (math.cos(i * math.pi / 5), math.sin(i * math.pi / 5))
        c = (math.cos((i + 1) * math.pi / 5), math.sin((i + 1) * math.pi / 5))
        if i % 2 == 0:
            b, c = c, b
        triangles.append((0, (0.0, 0.0), b, c))
    for _ in range(iterations):
        triangles = _subdivide(triangles)
    return triangles
```

```typescript
type Pt = [number, number];
type PenTri = { color: 0 | 1; a: Pt; b: Pt; c: Pt };

const PHI = (1 + Math.sqrt(5)) / 2;
const lerp = (a: Pt, b: Pt, t: number): Pt =>
  [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

function subdivide(triangles: PenTri[]): PenTri[] {
  const out: PenTri[] = [];
  for (const { color, a, b, c } of triangles) {
    if (color === 0) {
      const p = lerp(a, b, 1 / PHI);
      out.push({ color: 0, a: c, b: p, c: b });
      out.push({ color: 1, a: p, b: c, c: a });
    } else {
      const q = lerp(b, a, 1 / PHI);
      const r = lerp(b, c, 1 / PHI);
      out.push({ color: 1, a: r, b: c, c: a });
      out.push({ color: 1, a: q, b: r, c: b });
      out.push({ color: 0, a: r, b: q, c: a });
    }
  }
  return out;
}

function penroseTiling(iterations: number): PenTri[] {
  // 正十角形から始めて細分化した三角形リストを返す
  let triangles: PenTri[] = [];
  for (let i = 0; i < 10; i++) {
    let b: Pt = [Math.cos((i * Math.PI) / 5), Math.sin((i * Math.PI) / 5)];
    let c: Pt = [
      Math.cos(((i + 1) * Math.PI) / 5),
      Math.sin(((i + 1) * Math.PI) / 5),
    ];
    if (i % 2 === 0) [b, c] = [c, b];
    triangles.push({ color: 0, a: [0, 0], b, c });
  }
  for (let i = 0; i < iterations; i++) triangles = subdivide(triangles);
  return triangles;
}
```

```cpp
#include <cmath>
#include <utility>
#include <vector>
#include <numbers>

using Pt = std::pair<double, double>;
struct PenTri {
    int color;  // 0=細い型, 1=太い型
    Pt a, b, c;
};

static const double PHI = (1 + std::sqrt(5.0)) / 2;
static Pt lerp(Pt a, Pt b, double t) {
    return {a.first + (b.first - a.first) * t,
            a.second + (b.second - a.second) * t};
}

static std::vector<PenTri> subdivide(const std::vector<PenTri>& triangles) {
    std::vector<PenTri> out;
    for (const auto& t : triangles) {
        if (t.color == 0) {
            Pt p = lerp(t.a, t.b, 1 / PHI);
            out.push_back({0, t.c, p, t.b});
            out.push_back({1, p, t.c, t.a});
        } else {
            Pt q = lerp(t.b, t.a, 1 / PHI);
            Pt r = lerp(t.b, t.c, 1 / PHI);
            out.push_back({1, r, t.c, t.a});
            out.push_back({1, q, r, t.b});
            out.push_back({0, r, q, t.a});
        }
    }
    return out;
}

// 正十角形から始めて細分化した三角形リストを返す
std::vector<PenTri> penroseTiling(int iterations) {
    std::vector<PenTri> triangles;
    for (int i = 0; i < 10; i++) {
        Pt b{std::cos(i * std::numbers::pi / 5), std::sin(i * std::numbers::pi / 5)};
        Pt c{std::cos((i + 1) * std::numbers::pi / 5), std::sin((i + 1) * std::numbers::pi / 5)};
        if (i % 2 == 0) std::swap(b, c);
        triangles.push_back({0, {0, 0}, b, c});
    }
    for (int i = 0; i < iterations; i++) triangles = subdivide(triangles);
    return triangles;
}
```

```rust
type Pt = (f64, f64);

#[derive(Clone, Copy)]
struct PenTri {
    color: u8, // 0=細い型, 1=太い型
    a: Pt,
    b: Pt,
    c: Pt,
}

fn lerp(a: Pt, b: Pt, t: f64) -> Pt {
    (a.0 + (b.0 - a.0) * t, a.1 + (b.1 - a.1) * t)
}

fn subdivide(triangles: &[PenTri]) -> Vec<PenTri> {
    let phi = (1.0 + 5.0f64.sqrt()) / 2.0;
    let mut out = Vec::new();
    for t in triangles {
        if t.color == 0 {
            let p = lerp(t.a, t.b, 1.0 / phi);
            out.push(PenTri { color: 0, a: t.c, b: p, c: t.b });
            out.push(PenTri { color: 1, a: p, b: t.c, c: t.a });
        } else {
            let q = lerp(t.b, t.a, 1.0 / phi);
            let r = lerp(t.b, t.c, 1.0 / phi);
            out.push(PenTri { color: 1, a: r, b: t.c, c: t.a });
            out.push(PenTri { color: 1, a: q, b: r, c: t.b });
            out.push(PenTri { color: 0, a: r, b: q, c: t.a });
        }
    }
    out
}

// 正十角形から始めて細分化した三角形リストを返す
fn penrose_tiling(iterations: usize) -> Vec<PenTri> {
    let mut triangles = Vec::new();
    for i in 0..10 {
        let angle_b = i as f64 * std::f64::consts::PI / 5.0;
        let angle_c = (i + 1) as f64 * std::f64::consts::PI / 5.0;
        let mut b = (angle_b.cos(), angle_b.sin());
        let mut c = (angle_c.cos(), angle_c.sin());
        if i % 2 == 0 {
            std::mem::swap(&mut b, &mut c);
        }
        triangles.push(PenTri { color: 0, a: (0.0, 0.0), b, c });
    }
    for _ in 0..iterations {
        triangles = subdivide(&triangles);
    }
    triangles
}
```

```csharp
using Pt = (double x, double y);

record PenTri(int Color, Pt A, Pt B, Pt C); // Color: 0=細い型, 1=太い型

static readonly double Phi = (1 + Math.Sqrt(5)) / 2;
static Pt Lerp(Pt a, Pt b, double t) =>
    (a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t);

static List<PenTri> Subdivide(List<PenTri> triangles)
{
    var outList = new List<PenTri>();
    foreach (var (color, a, b, c) in triangles)
    {
        if (color == 0)
        {
            var p = Lerp(a, b, 1 / Phi);
            outList.Add(new PenTri(0, c, p, b));
            outList.Add(new PenTri(1, p, c, a));
        }
        else
        {
            var q = Lerp(b, a, 1 / Phi);
            var r = Lerp(b, c, 1 / Phi);
            outList.Add(new PenTri(1, r, c, a));
            outList.Add(new PenTri(1, q, r, b));
            outList.Add(new PenTri(0, r, q, a));
        }
    }
    return outList;
}

// 正十角形から始めて細分化した三角形リストを返す
static List<PenTri> PenroseTiling(int iterations)
{
    var triangles = new List<PenTri>();
    for (int i = 0; i < 10; i++)
    {
        Pt b = (Math.Cos(i * Math.PI / 5), Math.Sin(i * Math.PI / 5));
        Pt c = (Math.Cos((i + 1) * Math.PI / 5), Math.Sin((i + 1) * Math.PI / 5));
        if (i % 2 == 0) (b, c) = (c, b);
        triangles.Add(new PenTri(0, (0, 0), b, c));
    }
    for (int i = 0; i < iterations; i++) triangles = Subdivide(triangles);
    return triangles;
}
```
