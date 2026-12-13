---
name: 二次誤差メトリクスによるメッシュ簡略化(QEM)
category: CG・3Dレンダリング
subcategory: ジオメトリ処理
complexity: 優先度付きキューを使う実装で、次数が有界ならおおむねO((n + m) log n)。実装例は毎回全辺を走査する
summary: 頂点ごとに接する面の平面への距離二乗和を二次形式で持ち、誤差の小さい辺から順に潰してメッシュを軽くする。
---

## 概要

高精細な3Dメッシュは描画にも転送にも重い。形をなるべく保ったまま三角形を減らすメッシュ簡略化は、LOD(詳細度切り替え)の基盤技術である。

二次誤差メトリクス(QEM)は、その代表的な手法である。各頂点について「元の面の平面からどれだけ離れたか」を二次形式で蓄積し、辺を潰すコストをその誤差で評価する。平らな場所の辺は誤差が小さく先に潰れ、稜線のような特徴は残りやすい。

## 仕組み

1. 各面の平面を単位法線nと定数dで表し、頂点ごとに二次形式Q=Σ p p^T(p=(n, d))を蓄積する。点vの誤差は v^T Q v で、元の平面群への距離二乗和になる
2. 各辺について、両端のQを足し、縮約先の点(実装例は中点)での誤差をコストとする
3. コスト最小の辺を潰し、新しい頂点のQは両端の和にする。影響を受ける辺のコストを再計算しながら繰り返す

縮約先を最適化する版では、二次形式の最小点を与える線形方程式を解く。中点配置はその簡略版である。

## 特性・トレードオフ

- **計算量**: 優先度付きキューで辺を選ぶ実装は、縮約ごとに影響する辺だけを更新すれば、次数が有界なメッシュでおおむねO((n + m) log n)。実装例は毎回全辺を走査する簡易版で、縮約回数×辺数に比例する
- **特徴の保存**: 平面への距離で評価するため、稜線や角は誤差が大きく残りやすい。ただし色やUVなどの属性誤差は別途加える必要がある
- **位相の破綻**: 辺の縮約で面が裏返ったり、非多様体になったりすることがある。実務では法線の反転チェックや境界の保護を加える
- **使いどころ**: LOD生成、点群・スキャンメッシュの軽量化、ゲームやWeb表示向けの最適化など

## 使うときの注意

境界の辺や、材質・UVの継ぎ目にある頂点を無条件に潰すと、輪郭が崩れたりテクスチャがずれたりする。境界頂点には大きな誤差を加算して保護するのが定石である。また二次形式が特異になる場合(平面が平行に揃う場合)は、最適点が求まらないため中点へフォールバックする。

## 実装例

```python
import math


def _plane_quadric(vertices, face):
    a, b, c = (vertices[i] for i in face)
    u = [b[k] - a[k] for k in range(3)]
    v = [c[k] - a[k] for k in range(3)]
    n = [u[1] * v[2] - u[2] * v[1],
         u[2] * v[0] - u[0] * v[2],
         u[0] * v[1] - u[1] * v[0]]
    length = math.sqrt(sum(t * t for t in n)) or 1.0
    n = [t / length for t in n]
    d = -sum(n[k] * a[k] for k in range(3))
    p = n + [d]
    return [[p[r] * p[c] for c in range(4)] for r in range(4)]


def _eval_quadric(q, point):
    h = list(point) + [1.0]
    return sum(q[r][c] * h[r] * h[c] for r in range(4) for c in range(4))


def simplify_mesh(vertices, faces, collapses):
    # 誤差最小の辺を中点へ潰す操作を collapses 回繰り返す
    vertices = [list(v) for v in vertices]
    faces = [list(f) for f in faces]
    quadrics = [[[0.0] * 4 for _ in range(4)] for _ in vertices]
    for face in faces:
        q = _plane_quadric(vertices, face)
        for idx in face:
            for r in range(4):
                for c in range(4):
                    quadrics[idx][r][c] += q[r][c]
    alive = [True] * len(vertices)
    for _ in range(collapses):
        edges = set()
        for f in faces:
            for e in range(3):
                edges.add(tuple(sorted((f[e], f[(e + 1) % 3]))))
        best = None
        for a, b in edges:
            mid = [(vertices[a][k] + vertices[b][k]) / 2 for k in range(3)]
            q_sum = [[quadrics[a][r][c] + quadrics[b][r][c]
                      for c in range(4)] for r in range(4)]
            cost = _eval_quadric(q_sum, mid)
            if best is None or cost < best[0]:
                best = (cost, a, b, mid)
        _, a, b, mid = best
        vertices[a] = mid
        for r in range(4):
            for c in range(4):
                quadrics[a][r][c] += quadrics[b][r][c]
        alive[b] = False
        faces = [[a if idx == b else idx for idx in f] for f in faces]
        faces = [f for f in faces if len(set(f)) == 3]
    remap = {}
    new_vertices = []
    for i, v in enumerate(vertices):
        if alive[i]:
            remap[i] = len(new_vertices)
            new_vertices.append(tuple(v))
    new_faces = [tuple(remap[idx] for idx in f) for f in faces]
    return new_vertices, new_faces
```

```typescript
type Vec3 = [number, number, number];
type Quadric = number[][]; // 4x4

function planeQuadric(vertices: Vec3[], face: [number, number, number]): Quadric {
  const [a, b, c] = face.map((i) => vertices[i]);
  const u = b.map((v, k) => v - a[k]);
  const v = c.map((w, k) => w - a[k]);
  let n = [
    u[1] * v[2] - u[2] * v[1],
    u[2] * v[0] - u[0] * v[2],
    u[0] * v[1] - u[1] * v[0],
  ];
  const length = Math.hypot(...n) || 1;
  n = n.map((t) => t / length);
  const d = -(n[0] * a[0] + n[1] * a[1] + n[2] * a[2]);
  const p = [...n, d];
  return p.map((pr) => p.map((pc) => pr * pc));
}

function evalQuadric(q: Quadric, point: Vec3): number {
  const h = [...point, 1];
  let sum = 0;
  for (let r = 0; r < 4; r++)
    for (let c = 0; c < 4; c++) sum += q[r][c] * h[r] * h[c];
  return sum;
}

function simplifyMesh(
  inputVertices: Vec3[],
  inputFaces: [number, number, number][],
  collapses: number,
): { vertices: Vec3[]; faces: [number, number, number][] } {
  // 誤差最小の辺を中点へ潰す操作を繰り返す
  const vertices = inputVertices.map((v) => [...v] as Vec3);
  let faces = inputFaces.map((f) => [...f] as [number, number, number]);
  const quadrics: Quadric[] = vertices.map(() =>
    Array.from({ length: 4 }, () => new Array<number>(4).fill(0)),
  );
  for (const face of faces) {
    const q = planeQuadric(vertices, face);
    for (const idx of face)
      for (let r = 0; r < 4; r++)
        for (let c = 0; c < 4; c++) quadrics[idx][r][c] += q[r][c];
  }
  const alive = vertices.map(() => true);
  for (let step = 0; step < collapses; step++) {
    const edgeKeys = new Set<string>();
    let best: { cost: number; a: number; b: number; mid: Vec3 } | null = null;
    for (const f of faces) {
      for (let e = 0; e < 3; e++) {
        const a = Math.min(f[e], f[(e + 1) % 3]);
        const b = Math.max(f[e], f[(e + 1) % 3]);
        const key = `${a}|${b}`;
        if (edgeKeys.has(key)) continue;
        edgeKeys.add(key);
        const mid = vertices[a].map(
          (w, k) => (w + vertices[b][k]) / 2,
        ) as Vec3;
        const qSum = quadrics[a].map((row, r) =>
          row.map((w, c) => w + quadrics[b][r][c]),
        );
        const cost = evalQuadric(qSum, mid);
        if (best === null || cost < best.cost) best = { cost, a, b, mid };
      }
    }
    const { a, b, mid } = best!;
    vertices[a] = mid;
    for (let r = 0; r < 4; r++)
      for (let c = 0; c < 4; c++) quadrics[a][r][c] += quadrics[b][r][c];
    alive[b] = false;
    faces = faces
      .map((f) => f.map((idx) => (idx === b ? a : idx)) as [number, number, number])
      .filter((f) => new Set(f).size === 3);
  }
  const remap = new Map<number, number>();
  const newVertices: Vec3[] = [];
  vertices.forEach((v, i) => {
    if (alive[i]) {
      remap.set(i, newVertices.length);
      newVertices.push(v);
    }
  });
  const newFaces = faces.map(
    (f) => f.map((idx) => remap.get(idx)!) as [number, number, number],
  );
  return { vertices: newVertices, faces: newFaces };
}
```

```cpp
#include <algorithm>
#include <array>
#include <cmath>
#include <set>
#include <utility>
#include <vector>

using Vec3 = std::array<double, 3>;
using Face = std::array<int, 3>;
using Quadric = std::array<std::array<double, 4>, 4>;

static Quadric planeQuadric(const std::vector<Vec3>& vertices, const Face& face) {
    Vec3 a = vertices[face[0]], b = vertices[face[1]], c = vertices[face[2]];
    Vec3 u, v;
    for (int k = 0; k < 3; k++) {
        u[k] = b[k] - a[k];
        v[k] = c[k] - a[k];
    }
    Vec3 n{u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2],
           u[0] * v[1] - u[1] * v[0]};
    double length = std::sqrt(n[0] * n[0] + n[1] * n[1] + n[2] * n[2]);
    if (length == 0) length = 1;
    for (int k = 0; k < 3; k++) n[k] /= length;
    double d = -(n[0] * a[0] + n[1] * a[1] + n[2] * a[2]);
    std::array<double, 4> p{n[0], n[1], n[2], d};
    Quadric q{};
    for (int r = 0; r < 4; r++)
        for (int c = 0; c < 4; c++) q[r][c] = p[r] * p[c];
    return q;
}

static double evalQuadric(const Quadric& q, const Vec3& point) {
    std::array<double, 4> h{point[0], point[1], point[2], 1.0};
    double sum = 0;
    for (int r = 0; r < 4; r++)
        for (int c = 0; c < 4; c++) sum += q[r][c] * h[r] * h[c];
    return sum;
}

// 誤差最小の辺を中点へ潰す操作を collapses 回繰り返す
std::pair<std::vector<Vec3>, std::vector<Face>> simplifyMesh(
    std::vector<Vec3> vertices, std::vector<Face> faces, int collapses) {
    std::vector<Quadric> quadrics(vertices.size());
    for (auto& q : quadrics) q = Quadric{};
    for (const auto& face : faces) {
        Quadric q = planeQuadric(vertices, face);
        for (int idx : face)
            for (int r = 0; r < 4; r++)
                for (int c = 0; c < 4; c++) quadrics[idx][r][c] += q[r][c];
    }
    std::vector<bool> alive(vertices.size(), true);
    for (int step = 0; step < collapses; step++) {
        std::set<std::pair<int, int>> edges;
        for (const auto& f : faces)
            for (int e = 0; e < 3; e++)
                edges.insert(std::minmax(f[e], f[(e + 1) % 3]));
        double bestCost = -1;
        int bestA = 0, bestB = 0;
        Vec3 bestMid{};
        for (auto [a, b] : edges) {
            Vec3 mid;
            for (int k = 0; k < 3; k++)
                mid[k] = (vertices[a][k] + vertices[b][k]) / 2;
            Quadric qSum{};
            for (int r = 0; r < 4; r++)
                for (int c = 0; c < 4; c++)
                    qSum[r][c] = quadrics[a][r][c] + quadrics[b][r][c];
            double cost = evalQuadric(qSum, mid);
            if (bestCost < 0 || cost < bestCost) {
                bestCost = cost;
                bestA = a;
                bestB = b;
                bestMid = mid;
            }
        }
        vertices[bestA] = bestMid;
        for (int r = 0; r < 4; r++)
            for (int c = 0; c < 4; c++)
                quadrics[bestA][r][c] += quadrics[bestB][r][c];
        alive[bestB] = false;
        std::vector<Face> next;
        for (auto f : faces) {
            for (int& idx : f)
                if (idx == bestB) idx = bestA;
            if (f[0] != f[1] && f[1] != f[2] && f[2] != f[0]) next.push_back(f);
        }
        faces = next;
    }
    std::vector<int> remap(vertices.size(), -1);
    std::vector<Vec3> newVertices;
    for (size_t i = 0; i < vertices.size(); i++) {
        if (alive[i]) {
            remap[i] = static_cast<int>(newVertices.size());
            newVertices.push_back(vertices[i]);
        }
    }
    std::vector<Face> newFaces;
    for (const auto& f : faces)
        newFaces.push_back({remap[f[0]], remap[f[1]], remap[f[2]]});
    return {newVertices, newFaces};
}
```

```rust
type Vec3 = [f64; 3];
type Face = [usize; 3];
type Quadric = [[f64; 4]; 4];

fn plane_quadric(vertices: &[Vec3], face: &Face) -> Quadric {
    let (a, b, c) = (vertices[face[0]], vertices[face[1]], vertices[face[2]]);
    let u: Vec3 = std::array::from_fn(|k| b[k] - a[k]);
    let v: Vec3 = std::array::from_fn(|k| c[k] - a[k]);
    let mut n = [
        u[1] * v[2] - u[2] * v[1],
        u[2] * v[0] - u[0] * v[2],
        u[0] * v[1] - u[1] * v[0],
    ];
    let length = (n[0] * n[0] + n[1] * n[1] + n[2] * n[2]).sqrt();
    let length = if length == 0.0 { 1.0 } else { length };
    for t in &mut n {
        *t /= length;
    }
    let d = -(n[0] * a[0] + n[1] * a[1] + n[2] * a[2]);
    let p = [n[0], n[1], n[2], d];
    std::array::from_fn(|r| std::array::from_fn(|c| p[r] * p[c]))
}

fn eval_quadric(q: &Quadric, point: &Vec3) -> f64 {
    let h = [point[0], point[1], point[2], 1.0];
    let mut sum = 0.0;
    for r in 0..4 {
        for c in 0..4 {
            sum += q[r][c] * h[r] * h[c];
        }
    }
    sum
}

// 誤差最小の辺を中点へ潰す操作を collapses 回繰り返す
fn simplify_mesh(
    input_vertices: &[Vec3],
    input_faces: &[Face],
    collapses: usize,
) -> (Vec<Vec3>, Vec<Face>) {
    let mut vertices: Vec<Vec3> = input_vertices.to_vec();
    let mut faces: Vec<Face> = input_faces.to_vec();
    let mut quadrics: Vec<Quadric> = vec![[[0.0; 4]; 4]; vertices.len()];
    for face in &faces {
        let q = plane_quadric(&vertices, face);
        for &idx in face {
            for r in 0..4 {
                for c in 0..4 {
                    quadrics[idx][r][c] += q[r][c];
                }
            }
        }
    }
    let mut alive = vec![true; vertices.len()];
    for _ in 0..collapses {
        let mut edges = std::collections::BTreeSet::new();
        for f in &faces {
            for e in 0..3 {
                edges.insert((f[e].min(f[(e + 1) % 3]), f[e].max(f[(e + 1) % 3])));
            }
        }
        let mut best: Option<(f64, usize, usize, Vec3)> = None;
        for &(a, b) in &edges {
            let mid: Vec3 =
                std::array::from_fn(|k| (vertices[a][k] + vertices[b][k]) / 2.0);
            let q_sum: Quadric = std::array::from_fn(|r| {
                std::array::from_fn(|c| quadrics[a][r][c] + quadrics[b][r][c])
            });
            let cost = eval_quadric(&q_sum, &mid);
            if best.is_none() || cost < best.unwrap().0 {
                best = Some((cost, a, b, mid));
            }
        }
        let (_, a, b, mid) = best.unwrap();
        vertices[a] = mid;
        for r in 0..4 {
            for c in 0..4 {
                quadrics[a][r][c] += quadrics[b][r][c];
            }
        }
        alive[b] = false;
        faces = faces
            .iter()
            .map(|f| f.map(|idx| if idx == b { a } else { idx }))
            .filter(|f| f[0] != f[1] && f[1] != f[2] && f[2] != f[0])
            .collect();
    }
    let mut remap = vec![usize::MAX; vertices.len()];
    let mut new_vertices = Vec::new();
    for (i, v) in vertices.iter().enumerate() {
        if alive[i] {
            remap[i] = new_vertices.len();
            new_vertices.push(*v);
        }
    }
    let new_faces = faces.iter().map(|f| f.map(|idx| remap[idx])).collect();
    (new_vertices, new_faces)
}
```

```csharp
using Vec3 = double[];
using Face = int[];

static double[,] PlaneQuadric(List<Vec3> vertices, Face face)
{
    var a = vertices[face[0]];
    var b = vertices[face[1]];
    var c = vertices[face[2]];
    var u = Enumerable.Range(0, 3).Select(k => b[k] - a[k]).ToArray();
    var v = Enumerable.Range(0, 3).Select(k => c[k] - a[k]).ToArray();
    var n = new[]
    {
        u[1] * v[2] - u[2] * v[1],
        u[2] * v[0] - u[0] * v[2],
        u[0] * v[1] - u[1] * v[0],
    };
    double length = Math.Sqrt(n.Sum(t => t * t));
    if (length == 0) length = 1;
    n = n.Select(t => t / length).ToArray();
    double d = -(n[0] * a[0] + n[1] * a[1] + n[2] * a[2]);
    var p = new[] { n[0], n[1], n[2], d };
    var q = new double[4, 4];
    for (int r = 0; r < 4; r++)
        for (int col = 0; col < 4; col++) q[r, col] = p[r] * p[col];
    return q;
}

static double EvalQuadric(double[,] q, Vec3 point)
{
    var h = new[] { point[0], point[1], point[2], 1.0 };
    double sum = 0;
    for (int r = 0; r < 4; r++)
        for (int c = 0; c < 4; c++) sum += q[r, c] * h[r] * h[c];
    return sum;
}

// 誤差最小の辺を中点へ潰す操作を collapses 回繰り返す
static (List<Vec3> vertices, List<Face> faces) SimplifyMesh(
    List<Vec3> inputVertices, List<Face> inputFaces, int collapses)
{
    var vertices = inputVertices.Select(v => (Vec3)v.Clone()).ToList();
    var faces = inputFaces.Select(f => (Face)f.Clone()).ToList();
    var quadrics = vertices.Select(_ => new double[4, 4]).ToList();
    foreach (var face in faces)
    {
        var q = PlaneQuadric(vertices, face);
        foreach (int idx in face)
            for (int r = 0; r < 4; r++)
                for (int c = 0; c < 4; c++) quadrics[idx][r, c] += q[r, c];
    }
    var alive = vertices.Select(_ => true).ToArray();
    for (int step = 0; step < collapses; step++)
    {
        var edges = new HashSet<(int, int)>();
        foreach (var f in faces)
            for (int e = 0; e < 3; e++)
                edges.Add((Math.Min(f[e], f[(e + 1) % 3]),
                           Math.Max(f[e], f[(e + 1) % 3])));
        (double cost, int a, int b, Vec3 mid)? best = null;
        foreach (var (a, b) in edges)
        {
            var mid = Enumerable.Range(0, 3)
                .Select(k => (vertices[a][k] + vertices[b][k]) / 2).ToArray();
            var qSum = new double[4, 4];
            for (int r = 0; r < 4; r++)
                for (int c = 0; c < 4; c++)
                    qSum[r, c] = quadrics[a][r, c] + quadrics[b][r, c];
            double cost = EvalQuadric(qSum, mid);
            if (best is null || cost < best.Value.cost) best = (cost, a, b, mid);
        }
        var (_, ba, bb, bmid) = best!.Value;
        vertices[ba] = bmid;
        for (int r = 0; r < 4; r++)
            for (int c = 0; c < 4; c++) quadrics[ba][r, c] += quadrics[bb][r, c];
        alive[bb] = false;
        faces = faces
            .Select(f => f.Select(idx => idx == bb ? ba : idx).ToArray())
            .Where(f => f.Distinct().Count() == 3)
            .ToList();
    }
    var remap = new Dictionary<int, int>();
    var newVertices = new List<Vec3>();
    for (int i = 0; i < vertices.Count; i++)
    {
        if (alive[i])
        {
            remap[i] = newVertices.Count;
            newVertices.Add(vertices[i]);
        }
    }
    var newFaces = faces.Select(f => f.Select(idx => remap[idx]).ToArray()).ToList();
    return (newVertices, newFaces);
}
```
