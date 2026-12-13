---
name: マーチングスクエア
category: CG・3Dレンダリング
subcategory: ジオメトリ処理
complexity: O(W H)(格子のセル数に比例)
summary: 格子上のスカラー場から、等値線をセルごとの符号パターンで引く。3次元のマーチングキューブの2次元版。
---

## 概要

地形図の等高線、気象図の等圧線、医用画像の臓器の輪郭。格子点で測った値から「値がちょうどcになる場所の線」を引きたい場面は多い。マーチングスクエアは、格子のセルを1つずつ「行進(marching)」しながら等値線の断片を決めていく手法である。

3次元に拡張したマーチングキューブは、ボリュームデータから等値面メッシュを作る標準手法として知られる。2次元版はその考え方を最も単純な形で示す。

## 仕組み

1. 各セルについて、4隅の値が等値以上か未満かを調べる。符号パターンは2^4=16通り
2. 符号が変わる辺の上には等値線との交点がある。交点の位置は、辺の両端の値を線形補間して決める
3. セル内の交点を結んで等値線の断片とする。交点が2個なら1本、4個(鞍点)なら2本の線分になる

隣のセルと辺を共有するため、断片同士は交点で自然につながり、全体として閉じた輪郭や開いた等値線になる。実装例は格子座標系での線分リストを返す。

## 特性・トレードオフ

- **計算量**: セル数に比例するO(W H)。セルごとに独立なので並列化しやすい
- **補間の効果**: 交点を補間で置くため、格子間隔より滑らかな線に見える。ただし場の変化が急な場所では線形補間の誤差が出る
- **鞍点の曖昧さ**: 対角の2隅だけが等値以上のパターンでは、線の結び方が2通りあり、場の中心値などで決める必要がある。実装例は固定の結び方を採用する
- **使いどころ**: 等高線描画、画像の輪郭抽出、メタボールの描画、3次元版は医用画像の表面抽出など

## 使うときの注意

鞍点パターンの結び方をセルごとにばらばらに決めると、輪郭が不自然に途切れたりつながったりする。双線形補間の鞍点の値で結び方を決める漸近的判定(asymptotic decider)を使うと、場の形に沿った結果になる(4隅の平均はその近似として使われることがある)。また等値ちょうどの格子点があると符号判定が不安定になるため、等値にわずかなオフセットを加えることがある。

## 実装例

```python
def marching_squares(values, iso):
    # values[y][x] の格子から等値 iso の線分リストを返す(格子座標系)
    segments = []
    height = len(values)
    width = len(values[0])
    for j in range(height - 1):
        for i in range(width - 1):
            corners = [
                ((i, j), values[j][i]),
                ((i + 1, j), values[j][i + 1]),
                ((i + 1, j + 1), values[j + 1][i + 1]),
                ((i, j + 1), values[j + 1][i]),
            ]
            hits = []
            for e in range(4):
                (ax, ay), va = corners[e]
                (bx, by), vb = corners[(e + 1) % 4]
                if (va >= iso) != (vb >= iso):
                    t = (iso - va) / (vb - va)  # 線形補間で交点位置を決める
                    hits.append((ax + (bx - ax) * t, ay + (by - ay) * t))
            if len(hits) == 2:
                segments.append((hits[0], hits[1]))
            elif len(hits) == 4:  # 鞍点: 固定の結び方
                segments.append((hits[0], hits[1]))
                segments.append((hits[2], hits[3]))
    return segments
```

```typescript
type Pt = [number, number];

function marchingSquares(values: number[][], iso: number): [Pt, Pt][] {
  // values[y][x] の格子から等値 iso の線分リストを返す(格子座標系)
  const segments: [Pt, Pt][] = [];
  const height = values.length;
  const width = values[0].length;
  for (let j = 0; j < height - 1; j++) {
    for (let i = 0; i < width - 1; i++) {
      const corners: [Pt, number][] = [
        [[i, j], values[j][i]],
        [[i + 1, j], values[j][i + 1]],
        [[i + 1, j + 1], values[j + 1][i + 1]],
        [[i, j + 1], values[j + 1][i]],
      ];
      const hits: Pt[] = [];
      for (let e = 0; e < 4; e++) {
        const [[ax, ay], va] = corners[e];
        const [[bx, by], vb] = corners[(e + 1) % 4];
        if (va >= iso !== vb >= iso) {
          const t = (iso - va) / (vb - va); // 線形補間で交点位置を決める
          hits.push([ax + (bx - ax) * t, ay + (by - ay) * t]);
        }
      }
      if (hits.length === 2) {
        segments.push([hits[0], hits[1]]);
      } else if (hits.length === 4) {
        // 鞍点: 固定の結び方
        segments.push([hits[0], hits[1]]);
        segments.push([hits[2], hits[3]]);
      }
    }
  }
  return segments;
}
```

```cpp
#include <utility>
#include <vector>

using Pt = std::pair<double, double>;

// values[y][x] の格子から等値 iso の線分リストを返す(格子座標系)
std::vector<std::pair<Pt, Pt>> marchingSquares(
    const std::vector<std::vector<double>>& values, double iso) {
    std::vector<std::pair<Pt, Pt>> segments;
    int height = static_cast<int>(values.size());
    int width = static_cast<int>(values[0].size());
    for (int j = 0; j < height - 1; j++) {
        for (int i = 0; i < width - 1; i++) {
            std::pair<Pt, double> corners[4] = {
                {{i, j}, values[j][i]},
                {{i + 1, j}, values[j][i + 1]},
                {{i + 1, j + 1}, values[j + 1][i + 1]},
                {{i, j + 1}, values[j + 1][i]},
            };
            std::vector<Pt> hits;
            for (int e = 0; e < 4; e++) {
                auto [a, va] = corners[e];
                auto [b, vb] = corners[(e + 1) % 4];
                if ((va >= iso) != (vb >= iso)) {
                    double t = (iso - va) / (vb - va);  // 線形補間
                    hits.push_back({a.first + (b.first - a.first) * t,
                                    a.second + (b.second - a.second) * t});
                }
            }
            if (hits.size() == 2) {
                segments.push_back({hits[0], hits[1]});
            } else if (hits.size() == 4) {  // 鞍点: 固定の結び方
                segments.push_back({hits[0], hits[1]});
                segments.push_back({hits[2], hits[3]});
            }
        }
    }
    return segments;
}
```

```rust
type Pt = (f64, f64);

// values[y][x] の格子から等値 iso の線分リストを返す(格子座標系)
fn marching_squares(values: &[Vec<f64>], iso: f64) -> Vec<(Pt, Pt)> {
    let mut segments = Vec::new();
    let height = values.len();
    let width = values[0].len();
    for j in 0..height - 1 {
        for i in 0..width - 1 {
            let corners: [(Pt, f64); 4] = [
                ((i as f64, j as f64), values[j][i]),
                (((i + 1) as f64, j as f64), values[j][i + 1]),
                (((i + 1) as f64, (j + 1) as f64), values[j + 1][i + 1]),
                ((i as f64, (j + 1) as f64), values[j + 1][i]),
            ];
            let mut hits: Vec<Pt> = Vec::new();
            for e in 0..4 {
                let (a, va) = corners[e];
                let (b, vb) = corners[(e + 1) % 4];
                if (va >= iso) != (vb >= iso) {
                    let t = (iso - va) / (vb - va); // 線形補間
                    hits.push((a.0 + (b.0 - a.0) * t, a.1 + (b.1 - a.1) * t));
                }
            }
            if hits.len() == 2 {
                segments.push((hits[0], hits[1]));
            } else if hits.len() == 4 {
                // 鞍点: 固定の結び方
                segments.push((hits[0], hits[1]));
                segments.push((hits[2], hits[3]));
            }
        }
    }
    segments
}
```

```csharp
using Pt = (double x, double y);

// values[y][x] の格子から等値 iso の線分リストを返す(格子座標系)
static List<(Pt, Pt)> MarchingSquares(List<List<double>> values, double iso)
{
    var segments = new List<(Pt, Pt)>();
    int height = values.Count;
    int width = values[0].Count;
    for (int j = 0; j < height - 1; j++)
    {
        for (int i = 0; i < width - 1; i++)
        {
            var corners = new (Pt p, double v)[]
            {
                ((i, j), values[j][i]),
                ((i + 1, j), values[j][i + 1]),
                ((i + 1, j + 1), values[j + 1][i + 1]),
                ((i, j + 1), values[j + 1][i]),
            };
            var hits = new List<Pt>();
            for (int e = 0; e < 4; e++)
            {
                var (a, va) = corners[e];
                var (b, vb) = corners[(e + 1) % 4];
                if ((va >= iso) != (vb >= iso))
                {
                    double t = (iso - va) / (vb - va); // 線形補間
                    hits.Add((a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t));
                }
            }
            if (hits.Count == 2)
            {
                segments.Add((hits[0], hits[1]));
            }
            else if (hits.Count == 4) // 鞍点: 固定の結び方
            {
                segments.Add((hits[0], hits[1]));
                segments.Add((hits[2], hits[3]));
            }
        }
    }
    return segments;
}
```
