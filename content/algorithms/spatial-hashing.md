---
name: 空間ハッシュ
category: データ構造
subcategory: 空間分割構造
complexity: 構築O(n)、近傍クエリは平均O(候補数)
summary: 空間を格子セルに切り、セル番号をハッシュキーにして点や物体を登録することで近傍探索を局所化する。
---

## 概要

粒子シミュレーションや群衆シミュレーションでは、「近くにいる相手」だけと相互作用させたい場面が多い。全ペア距離を計算するO(n^2)は粒子の数が増えるとすぐに破綻する。

空間ハッシュは、空間を一定幅の格子に切り、各粒子を自分のいるセルへ登録するだけの単純な仕組みである。木構造のような階層を持たない代わりに、登録も検索もハッシュ表へのアクセスだけで済み、毎フレーム全粒子が動くような場面でも構築し直しが安い。

## 仕組み

1. セル幅を相互作用半径以上に取る。点(x, y)のセル番号は (⌊x/セル幅⌋, ⌊y/セル幅⌋)
2. セル番号をキーとしてハッシュ表に点のリストを登録する。空間が無限でも、点のあるセルだけが表に現れる
3. クエリ点のセルと周囲8セル(3次元では26セル)だけを調べ、候補に正確な距離計算を行う

セル幅が半径以上なら、半径以内の点は必ず周囲のセルに入るため漏れがない。

## 特性・トレードオフ

- **計算量**: 構築O(n)。クエリは候補数に比例し、1セルあたりの点数が有界に保たれる分布なら平均O(1)程度(固定範囲に点を増やせば一様分布でも候補は増える)
- **セル幅の選び方**: 半径より小さいと調べるセル数が増え、大きすぎると1セル内の候補が増える。半径と同程度が目安
- **分布の偏りに弱い**: 点が1セルに集中すると、そのセルの候補走査がO(n)に戻る。偏りが激しい場合は木構造の方が安定する
- **使いどころ**: 粒子法・流体シミュレーション、衝突判定のブロードフェーズ、近傍探索の前処理など

## 使うときの注意

負の座標では、切り捨て除算と床関数でセル番号がずれる言語がある。C++やRustの整数除算は0方向への切り捨てなので、負座標ではfloor相当の計算を明示すること。また大きな物体を登録する場合は、物体がまたがる全セルへ登録するか、中心セルだけに登録して検索範囲を広げるかの設計が必要になる。実装例は3×3セルだけを調べるため、セル幅が半径以上であることが前提で、それより小さいと半径内の点を取りこぼす。

## 実装例

```python
import math


def spatial_hash_query(points, query, radius, cell_size):
    # 半径 radius 以内にある点のインデックスを返す
    table = {}
    for i, (x, y) in enumerate(points):
        key = (math.floor(x / cell_size), math.floor(y / cell_size))
        table.setdefault(key, []).append(i)
    qx = math.floor(query[0] / cell_size)
    qy = math.floor(query[1] / cell_size)
    hits = []
    for dx in (-1, 0, 1):
        for dy in (-1, 0, 1):
            for i in table.get((qx + dx, qy + dy), []):
                if math.dist(points[i], query) <= radius:
                    hits.append(i)
    return hits
```

```typescript
function spatialHashQuery(
  points: [number, number][],
  query: [number, number],
  radius: number,
  cellSize: number,
): number[] {
  // 半径 radius 以内にある点のインデックスを返す
  const table = new Map<string, number[]>();
  points.forEach(([x, y], i) => {
    const key = `${Math.floor(x / cellSize)},${Math.floor(y / cellSize)}`;
    const list = table.get(key);
    if (list) list.push(i);
    else table.set(key, [i]);
  });
  const qx = Math.floor(query[0] / cellSize);
  const qy = Math.floor(query[1] / cellSize);
  const hits: number[] = [];
  for (let dx = -1; dx <= 1; dx++) {
    for (let dy = -1; dy <= 1; dy++) {
      for (const i of table.get(`${qx + dx},${qy + dy}`) ?? []) {
        const d = Math.hypot(points[i][0] - query[0], points[i][1] - query[1]);
        if (d <= radius) hits.push(i);
      }
    }
  }
  return hits;
}
```

```cpp
#include <cmath>
#include <unordered_map>
#include <utility>
#include <vector>

// 半径 radius 以内にある点のインデックスを返す
std::vector<int> spatialHashQuery(
    const std::vector<std::pair<double, double>>& points,
    std::pair<double, double> query, double radius, double cellSize) {
    auto cellOf = [&](double v) {
        return static_cast<long long>(std::floor(v / cellSize));
    };
    std::unordered_map<long long, std::vector<int>> table;
    auto keyOf = [](long long cx, long long cy) {
        // セル番号のペアを1つの整数キーへ詰める
        return (cx + 1000003LL) * 2000003LL + (cy + 1000003LL);
    };
    for (int i = 0; i < static_cast<int>(points.size()); i++) {
        long long key = keyOf(cellOf(points[i].first), cellOf(points[i].second));
        table[key].push_back(i);
    }
    long long qx = cellOf(query.first), qy = cellOf(query.second);
    std::vector<int> hits;
    for (long long dx = -1; dx <= 1; dx++) {
        for (long long dy = -1; dy <= 1; dy++) {
            auto it = table.find(keyOf(qx + dx, qy + dy));
            if (it == table.end()) continue;
            for (int i : it->second) {
                double d = std::hypot(points[i].first - query.first,
                                      points[i].second - query.second);
                if (d <= radius) hits.push_back(i);
            }
        }
    }
    return hits;
}
```

```rust
use std::collections::HashMap;

// 半径 radius 以内にある点のインデックスを返す
fn spatial_hash_query(
    points: &[(f64, f64)],
    query: (f64, f64),
    radius: f64,
    cell_size: f64,
) -> Vec<usize> {
    let cell_of = |v: f64| (v / cell_size).floor() as i64;
    let mut table: HashMap<(i64, i64), Vec<usize>> = HashMap::new();
    for (i, &(x, y)) in points.iter().enumerate() {
        table.entry((cell_of(x), cell_of(y))).or_default().push(i);
    }
    let (qx, qy) = (cell_of(query.0), cell_of(query.1));
    let mut hits = Vec::new();
    for dx in -1..=1 {
        for dy in -1..=1 {
            if let Some(list) = table.get(&(qx + dx, qy + dy)) {
                for &i in list {
                    let d = (points[i].0 - query.0).hypot(points[i].1 - query.1);
                    if d <= radius {
                        hits.push(i);
                    }
                }
            }
        }
    }
    hits
}
```

```csharp
// 半径 radius 以内にある点のインデックスを返す
static List<int> SpatialHashQuery(
    List<(double x, double y)> points,
    (double x, double y) query, double radius, double cellSize)
{
    long CellOf(double v) => (long)Math.Floor(v / cellSize);
    var table = new Dictionary<(long, long), List<int>>();
    for (int i = 0; i < points.Count; i++)
    {
        var key = (CellOf(points[i].x), CellOf(points[i].y));
        if (!table.TryGetValue(key, out var list)) table[key] = list = new();
        list.Add(i);
    }
    long qx = CellOf(query.x), qy = CellOf(query.y);
    var hits = new List<int>();
    for (long dx = -1; dx <= 1; dx++)
    {
        for (long dy = -1; dy <= 1; dy++)
        {
            if (!table.TryGetValue((qx + dx, qy + dy), out var list)) continue;
            foreach (int i in list)
            {
                double d = Math.Sqrt(
                    Math.Pow(points[i].x - query.x, 2) +
                    Math.Pow(points[i].y - query.y, 2));
                if (d <= radius) hits.Add(i);
            }
        }
    }
    return hits;
}
```
