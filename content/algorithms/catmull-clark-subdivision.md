---
name: Catmull-Clark細分割曲面
category: CG・3Dレンダリング
subcategory: ジオメトリ処理
complexity: O(F+E+V)(1回の細分割あたり、F=面数、E=辺数、V=頂点数)
summary: 粗いポリゴンメッシュに「面点・辺点・頂点の再配置」という3種類の規則的な操作を繰り返し適用することで、任意のメッシュを滑らかな曲面へ収束させる、CGの標準的な細分割曲面アルゴリズム。
---

## 概要

低ポリゴンのメッシュ(制御メッシュ)を、アーティストが直感的に編集しやすい粗い形状のまま扱いつつ、レンダリング時には滑らかな曲面として表示したい、という要求は3DCG制作の随所で生じる。Catmull-Clark細分割曲面は、1978年にエドウィン・キャットマルとジム・クラークが提案した手法で、任意の四角形(または多角形)メッシュに対して**「各面の中心に新しい点を打つ」「各辺の中点に新しい点を打つ」「元の頂点を周囲の点の加重平均で置き換える」**という3種類の操作を1回の細分割ステップとして定義する。この操作を繰り返し適用すると、ポリゴン数は指数的に増えながら、形状は数学的に厳密なスプライン曲面(境界のない領域ではB-スプライン曲面に一致する)へ収束していく。Pixarのレンダリングパイプライン(OpenSubdiv)をはじめ、映画・ゲームの3Dモデリングツールで標準的に使われている。

## 仕組み

1つの細分割ステップは、次の3種類の新しい点を計算することで構成される。

1. **面点(Face Point)**: 各面について、その面を構成する全頂点の平均座標を新しい点とする
2. **辺点(Edge Point)**: 各辺について、「辺の両端点」と「その辺を共有する2つの面の面点」、合計4点の平均座標を新しい点とする(境界の辺の場合は両端点の中点を使う)
3. **頂点の更新**: 元の各頂点`v`について、周囲の面点の平均`F`、周囲の辺の中点の平均`R`、頂点自身の位置`P`、隣接する面の数`n`を使い、`v' = (F + 2R + (n-3)P) / n`という加重平均で新しい位置を計算する
4. 新しく計算した面点・辺点・頂点を使い、元の各面を「面点を中心に、各辺点と元の頂点を結んで」複数の小さな四角形に分割する。四角形の面であれば4つの小さな四角形に、多角形であれば頂点数と同じ数の四角形に分割される
5. 1〜4を1回の細分割として、望む滑らかさが得られるまで繰り返す。理論的には無限回繰り返すと厳密な極限曲面に収束するが、実務では数回(2〜4回程度)の細分割で十分滑らかな見た目が得られる

## 特性・トレードオフ

- **任意のトポロジーに対応できる汎用性**: 三角形分割ベースの細分割曲面(ループ細分割など)とは異なり、Catmull-Clarkは四角形主体のメッシュ(モデリングで最も一般的)に対して自然に定義され、5本以上の辺が集まる特異点(Extraordinary Vertex)を含む任意のメッシュにも適用できる
- **制御メッシュと最終形状の分離**: アーティストは粗いポリゴン数の制御メッシュを直感的に編集し、実際のレンダリング(または[LOD](/algorithms/level-of-detail)の高精細版)では細分割後の滑らかな曲面を使うという役割分担ができる。制御メッシュを動かせば、細分割された曲面もそれに追従して変形する
- **細分割レベルと計算コストのトレードオフ**: 1回の細分割でポリゴン数はおよそ4倍に増える。レンダリング時にGPU上でリアルタイムに適応的な細分割レベルを計算する(画面上での見かけの大きさに応じて細分割回数を変える、[LOD](/algorithms/level-of-detail)の考え方に近い)ことで、必要な部分にだけ計算コストをかける最適化が実務では重要になる
- **使いどころ**: 映画・アニメーションのキャラクター・オブジェクトモデリング(Pixarの作品はほぼ全てCatmull-Clark曲面をベースにしている)、ゲームエンジンのハードウェアテッセレーション機能、3Dモデリングソフト(Blender、Mayaなど)の標準的なサブディビジョンサーフェスモディファイア

## 実装例

四角形メッシュに対する1回のCatmull-Clark細分割の核となる計算(面点・辺点・頂点更新)を示す。

```python
Vec3 = tuple[float, float, float]

def add(a: Vec3, b: Vec3) -> Vec3:
    return (a[0] + b[0], a[1] + b[1], a[2] + b[2])

def scale(a: Vec3, s: float) -> Vec3:
    return (a[0] * s, a[1] * s, a[2] * s)

def average(points: list[Vec3]) -> Vec3:
    n = len(points)
    total = (0.0, 0.0, 0.0)
    for p in points:
        total = add(total, p)
    return scale(total, 1.0 / n)

def catmull_clark_step(
    vertices: list[Vec3], faces: list[list[int]],
) -> tuple[list[Vec3], list[list[int]]]:
    """閉じた(縁のない)メッシュを1回細分化し、(新しい頂点, 四角形だけの面) を返す"""
    face_points = [average([vertices[i] for i in face]) for face in faces]

    # 辺(頂点番号の小さい順の組) -> その辺を共有する面
    edge_faces: dict[tuple[int, int], list[int]] = {}
    for fi, face in enumerate(faces):
        for i, a in enumerate(face):
            b = face[(i + 1) % len(face)]
            edge_faces.setdefault((min(a, b), max(a, b)), []).append(fi)
    edge_index = {edge: k for k, edge in enumerate(edge_faces)}

    # 辺の点 = 両端の頂点と、両側の面の点の平均
    edge_points = [
        average([vertices[a], vertices[b]] + [face_points[fi] for fi in adjacent])
        for (a, b), adjacent in edge_faces.items()
    ]

    # 元の頂点を (F + 2R + (n-3)P) / n へ動かす(F: 周りの面の点の平均、R: 周りの辺の中点の平均)
    moved = []
    for v, pos in enumerate(vertices):
        around = [face_points[fi] for fi, face in enumerate(faces) if v in face]
        middles = [average([vertices[a], vertices[b]]) for a, b in edge_faces if v in (a, b)]
        n = len(around)
        if n == 0:
            moved.append(pos)
            continue
        total = add(add(average(around), scale(average(middles), 2.0)), scale(pos, n - 3))
        moved.append(scale(total, 1.0 / n))

    # 面の角ごとに [頂点, 次の辺の点, 面の点, 前の辺の点] の四角形を1枚作る
    face_base, edge_base = len(vertices), len(vertices) + len(faces)
    new_faces = []
    for fi, face in enumerate(faces):
        for i, v in enumerate(face):
            following, previous = face[(i + 1) % len(face)], face[i - 1]
            new_faces.append([
                v,
                edge_base + edge_index[(min(v, following), max(v, following))],
                face_base + fi,
                edge_base + edge_index[(min(v, previous), max(v, previous))],
            ])
    return moved + face_points + edge_points, new_faces
```

```typescript
type Vec3 = [number, number, number];

function add(a: Vec3, b: Vec3): Vec3 {
  return [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
}
function scale(a: Vec3, s: number): Vec3 {
  return [a[0] * s, a[1] * s, a[2] * s];
}
function average(points: Vec3[]): Vec3 {
  const total = points.reduce((acc, p) => add(acc, p), [0, 0, 0] as Vec3);
  return scale(total, 1 / points.length);
}

function facePoints(vertices: Vec3[], faces: number[][]): Vec3[] {
  return faces.map((face) => average(face.map((i) => vertices[i])));
}

// 閉じた(縁のない)メッシュを1回細分化し、[新しい頂点, 四角形だけの面] を返す
function catmullClarkStep(vertices: Vec3[], faces: number[][]): [Vec3[], number[][]] {
  const facePts = facePoints(vertices, faces);
  const key = (a: number, b: number) => `${Math.min(a, b)}-${Math.max(a, b)}`;

  // 辺 -> その辺を共有する面
  const edges = new Map<string, { a: number; b: number; index: number; faces: number[] }>();
  faces.forEach((face, fi) => {
    face.forEach((a, i) => {
      const b = face[(i + 1) % face.length];
      const k = key(a, b);
      if (!edges.has(k)) edges.set(k, { a, b, index: edges.size, faces: [] });
      edges.get(k)!.faces.push(fi);
    });
  });

  // 辺の点 = 両端の頂点と、両側の面の点の平均
  const edgePts = [...edges.values()].map((e) =>
    average([vertices[e.a], vertices[e.b], ...e.faces.map((fi) => facePts[fi])]),
  );

  // 元の頂点を (F + 2R + (n-3)P) / n へ動かす(F: 周りの面の点の平均、R: 周りの辺の中点の平均)
  const moved = vertices.map((pos, v): Vec3 => {
    const around = facePts.filter((_, fi) => faces[fi].includes(v));
    const middles = [...edges.values()]
      .filter((e) => e.a === v || e.b === v)
      .map((e) => average([vertices[e.a], vertices[e.b]]));
    const n = around.length;
    if (n === 0) return pos;
    const total = add(add(average(around), scale(average(middles), 2)), scale(pos, n - 3));
    return scale(total, 1 / n);
  });

  // 面の角ごとに [頂点, 次の辺の点, 面の点, 前の辺の点] の四角形を1枚作る
  const faceBase = vertices.length;
  const edgeBase = faceBase + faces.length;
  const newFaces = faces.flatMap((face, fi) =>
    face.map((v, i) => {
      const next = face[(i + 1) % face.length];
      const prev = face[(i + face.length - 1) % face.length];
      return [v, edgeBase + edges.get(key(v, next))!.index, faceBase + fi, edgeBase + edges.get(key(prev, v))!.index];
    }),
  );
  return [[...moved, ...facePts, ...edgePts], newFaces];
}
```

```cpp
#include <array>
#include <vector>
#include <algorithm>
#include <map>
#include <utility>

using Vec3 = std::array<double, 3>;

Vec3 add(const Vec3& a, const Vec3& b) { return {a[0] + b[0], a[1] + b[1], a[2] + b[2]}; }
Vec3 scale(const Vec3& a, double s) { return {a[0] * s, a[1] * s, a[2] * s}; }

Vec3 average(const std::vector<Vec3>& points) {
    Vec3 total = {0, 0, 0};
    for (auto& p : points) total = add(total, p);
    return scale(total, 1.0 / points.size());
}

std::vector<Vec3> facePoints(const std::vector<Vec3>& vertices, const std::vector<std::vector<int>>& faces) {
    std::vector<Vec3> result;
    for (auto& face : faces) {
        std::vector<Vec3> pts;
        for (int i : face) pts.push_back(vertices[i]);
        result.push_back(average(pts));
    }
    return result;
}

// 閉じた(縁のない)メッシュを1回細分化し、(新しい頂点, 四角形だけの面) を返す
std::pair<std::vector<Vec3>, std::vector<std::vector<int>>> catmullClarkStep(
    const std::vector<Vec3>& vertices, const std::vector<std::vector<int>>& faces) {
    struct Edge { int a, b; std::vector<int> faces; };
    auto facePts = facePoints(vertices, faces);

    // 辺 -> その辺を共有する面
    std::vector<Edge> edges;
    std::map<std::pair<int, int>, int> edgeIndex;
    for (int fi = 0; fi < static_cast<int>(faces.size()); fi++) {
        const auto& face = faces[fi];
        for (size_t i = 0; i < face.size(); i++) {
            std::pair<int, int> key = std::minmax({face[i], face[(i + 1) % face.size()]});
            auto [it, added] = edgeIndex.try_emplace(key, static_cast<int>(edges.size()));
            if (added) edges.push_back({key.first, key.second, {}});
            edges[it->second].faces.push_back(fi);
        }
    }

    // 辺の点 = 両端の頂点と、両側の面の点の平均
    std::vector<Vec3> edgePts;
    for (const auto& e : edges) {
        std::vector<Vec3> pts = {vertices[e.a], vertices[e.b]};
        for (int fi : e.faces) pts.push_back(facePts[fi]);
        edgePts.push_back(average(pts));
    }

    // 元の頂点を (F + 2R + (n-3)P) / n へ動かす(F: 周りの面の点の平均、R: 周りの辺の中点の平均)
    std::vector<Vec3> result = vertices;
    for (int v = 0; v < static_cast<int>(vertices.size()); v++) {
        std::vector<Vec3> around, middles;
        for (size_t fi = 0; fi < faces.size(); fi++)
            if (std::find(faces[fi].begin(), faces[fi].end(), v) != faces[fi].end()) around.push_back(facePts[fi]);
        for (const auto& e : edges)
            if (e.a == v || e.b == v) middles.push_back(average({vertices[e.a], vertices[e.b]}));
        if (around.empty()) continue;
        double n = static_cast<double>(around.size());
        Vec3 total = add(add(average(around), scale(average(middles), 2.0)), scale(vertices[v], n - 3));
        result[v] = scale(total, 1.0 / n);
    }

    // 面の角ごとに [頂点, 次の辺の点, 面の点, 前の辺の点] の四角形を1枚作る
    int faceBase = static_cast<int>(vertices.size()), edgeBase = faceBase + static_cast<int>(faces.size());
    std::vector<std::vector<int>> newFaces;
    for (int fi = 0; fi < static_cast<int>(faces.size()); fi++) {
        const auto& face = faces[fi];
        size_t m = face.size();
        for (size_t i = 0; i < m; i++) {
            int next = edgeIndex.at(std::minmax({face[i], face[(i + 1) % m]}));
            int prev = edgeIndex.at(std::minmax({face[i], face[(i + m - 1) % m]}));
            newFaces.push_back({face[i], edgeBase + next, faceBase + fi, edgeBase + prev});
        }
    }
    result.insert(result.end(), facePts.begin(), facePts.end());
    result.insert(result.end(), edgePts.begin(), edgePts.end());
    return {result, newFaces};
}
```

```rust
use std::collections::HashMap;

type Vec3 = [f64; 3];

fn add(a: Vec3, b: Vec3) -> Vec3 {
    [a[0] + b[0], a[1] + b[1], a[2] + b[2]]
}
fn scale(a: Vec3, s: f64) -> Vec3 {
    [a[0] * s, a[1] * s, a[2] * s]
}
fn average(points: &[Vec3]) -> Vec3 {
    let total = points.iter().fold([0.0, 0.0, 0.0], |acc, &p| add(acc, p));
    scale(total, 1.0 / points.len() as f64)
}

fn face_points(vertices: &[Vec3], faces: &[Vec<usize>]) -> Vec<Vec3> {
    faces
        .iter()
        .map(|face| {
            let pts: Vec<Vec3> = face.iter().map(|&i| vertices[i]).collect();
            average(&pts)
        })
        .collect()
}

/// 閉じた(縁のない)メッシュを1回細分化し、(新しい頂点, 四角形だけの面) を返す
fn catmull_clark_step(vertices: &[Vec3], faces: &[Vec<usize>]) -> (Vec<Vec3>, Vec<Vec<usize>>) {
    let face_pts = face_points(vertices, faces);
    let key = |a: usize, b: usize| (a.min(b), a.max(b));

    // 辺 -> その辺を共有する面
    let mut edges: Vec<((usize, usize), Vec<usize>)> = Vec::new();
    let mut edge_index: HashMap<(usize, usize), usize> = HashMap::new();
    for (fi, face) in faces.iter().enumerate() {
        for (i, &a) in face.iter().enumerate() {
            let k = key(a, face[(i + 1) % face.len()]);
            let index = *edge_index.entry(k).or_insert_with(|| {
                edges.push((k, Vec::new()));
                edges.len() - 1
            });
            edges[index].1.push(fi);
        }
    }

    // 辺の点 = 両端の頂点と、両側の面の点の平均
    let edge_pts: Vec<Vec3> = edges
        .iter()
        .map(|((a, b), adjacent)| {
            let mut pts = vec![vertices[*a], vertices[*b]];
            pts.extend(adjacent.iter().map(|&fi| face_pts[fi]));
            average(&pts)
        })
        .collect();

    // 元の頂点を (F + 2R + (n-3)P) / n へ動かす(F: 周りの面の点の平均、R: 周りの辺の中点の平均)
    let mut result: Vec<Vec3> = Vec::new();
    for (v, &pos) in vertices.iter().enumerate() {
        let around: Vec<Vec3> = (0..faces.len()).filter(|&fi| faces[fi].contains(&v)).map(|fi| face_pts[fi]).collect();
        let middles: Vec<Vec3> = edges
            .iter()
            .filter(|((a, b), _)| *a == v || *b == v)
            .map(|((a, b), _)| average(&[vertices[*a], vertices[*b]]))
            .collect();
        if around.is_empty() {
            result.push(pos);
            continue;
        }
        let n = around.len() as f64;
        let total = add(add(average(&around), scale(average(&middles), 2.0)), scale(pos, n - 3.0));
        result.push(scale(total, 1.0 / n));
    }

    // 面の角ごとに [頂点, 次の辺の点, 面の点, 前の辺の点] の四角形を1枚作る
    let (face_base, edge_base) = (vertices.len(), vertices.len() + faces.len());
    let mut new_faces = Vec::new();
    for (fi, face) in faces.iter().enumerate() {
        let m = face.len();
        for (i, &v) in face.iter().enumerate() {
            let next = edge_index[&key(v, face[(i + 1) % m])];
            let prev = edge_index[&key(v, face[(i + m - 1) % m])];
            new_faces.push(vec![v, edge_base + next, face_base + fi, edge_base + prev]);
        }
    }
    result.extend(face_pts);
    result.extend(edge_pts);
    (result, new_faces)
}
```

```csharp
static double[] Add(double[] a, double[] b) => new[] { a[0] + b[0], a[1] + b[1], a[2] + b[2] };
static double[] Scale(double[] a, double s) => new[] { a[0] * s, a[1] * s, a[2] * s };

static double[] Average(List<double[]> points)
{
    var total = new double[] { 0, 0, 0 };
    foreach (var p in points) total = Add(total, p);
    return Scale(total, 1.0 / points.Count);
}

static List<double[]> FacePoints(List<double[]> vertices, List<List<int>> faces)
{
    var result = new List<double[]>();
    foreach (var face in faces)
    {
        var pts = face.Select(i => vertices[i]).ToList();
        result.Add(Average(pts));
    }
    return result;
}

// 閉じた(縁のない)メッシュを1回細分化し、(新しい頂点, 四角形だけの面) を返す
static (List<double[]> vertices, List<List<int>> faces) CatmullClarkStep(List<double[]> vertices, List<List<int>> faces)
{
    var facePts = FacePoints(vertices, faces);
    static (int, int) Key(int a, int b) => (Math.Min(a, b), Math.Max(a, b));

    // 辺 -> その辺を共有する面
    var edges = new List<(int a, int b, List<int> faces)>();
    var edgeIndex = new Dictionary<(int, int), int>();
    for (int fi = 0; fi < faces.Count; fi++)
    {
        var face = faces[fi];
        for (int i = 0; i < face.Count; i++)
        {
            var key = Key(face[i], face[(i + 1) % face.Count]);
            if (edgeIndex.TryAdd(key, edges.Count)) edges.Add((key.Item1, key.Item2, new List<int>()));
            edges[edgeIndex[key]].faces.Add(fi);
        }
    }

    // 辺の点 = 両端の頂点と、両側の面の点の平均
    var edgePts = edges.Select(e =>
        Average(new List<double[]> { vertices[e.a], vertices[e.b] }.Concat(e.faces.Select(fi => facePts[fi])).ToList())).ToList();

    // 元の頂点を (F + 2R + (n-3)P) / n へ動かす(F: 周りの面の点の平均、R: 周りの辺の中点の平均)
    var result = new List<double[]>();
    for (int v = 0; v < vertices.Count; v++)
    {
        var around = facePts.Where((_, fi) => faces[fi].Contains(v)).ToList();
        var middles = edges.Where(e => e.a == v || e.b == v)
            .Select(e => Average(new List<double[]> { vertices[e.a], vertices[e.b] })).ToList();
        int n = around.Count;
        if (n == 0) { result.Add(vertices[v]); continue; }
        var total = Add(Add(Average(around), Scale(Average(middles), 2)), Scale(vertices[v], n - 3));
        result.Add(Scale(total, 1.0 / n));
    }

    // 面の角ごとに [頂点, 次の辺の点, 面の点, 前の辺の点] の四角形を1枚作る
    int faceBase = vertices.Count, edgeBase = vertices.Count + faces.Count;
    var newFaces = new List<List<int>>();
    for (int fi = 0; fi < faces.Count; fi++)
    {
        var face = faces[fi];
        int m = face.Count;
        for (int i = 0; i < m; i++)
        {
            int next = edgeIndex[Key(face[i], face[(i + 1) % m])];
            int prev = edgeIndex[Key(face[i], face[(i + m - 1) % m])];
            newFaces.Add(new List<int> { face[i], edgeBase + next, faceBase + fi, edgeBase + prev });
        }
    }
    result.AddRange(facePts);
    result.AddRange(edgePts);
    return (result, newFaces);
}
```
