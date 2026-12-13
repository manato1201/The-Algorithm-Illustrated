---
name: OPTICSクラスタリング
category: 機械学習
subcategory: 教師なし学習
complexity: 近傍探索は素朴な実装で O(n²)(点数 n)。実装例は種リストの線形走査を含むため最悪 O(n³)。索引と優先度付きキューで速くなる
summary: 密度ベースクラスタリングの結果を1つの分割ではなく「到達可能性距離の小さい順の点の順序」として出力し、密度の違う切り分けを後から取り出せるようにした方法。
---

## 概要

DBSCANのような密度ベースのクラスタリングは、密度のパラメータ(半径 ε と最小点数)を1つ決めると分割が1つ決まる。しかし現実のデータでは、密な集まりと疎な集まりが混在し、単一の密度ではどちらかが潰れてしまうことがある。

OPTICSは、分割そのものではなく**点を到達可能性距離の小さい順に並べた順序表**を出力する。順序表の「谷」が密な集まりに対応し、閾値を変えることで密度の違う切り分けを同じ結果から取り出せる。

## 仕組み

各点について、自分を含む ε 近傍に minPts 個以上の点がある場合、その点はコア点で、**コア距離**は「自分を含めて minPts 個目に近い点」までの距離である(自分を除けば minPts-1 番目の近傍)。

- **到達可能性距離**: コア点 p から点 q へは `max(コア距離(p), dist(p, q))`。未処理の点の中で到達可能性距離が最小のものを次に取り出す、という順序で全点を並べる
- 順序表を横軸に到達可能性距離を描くと、密な集まりは谷、集まりの境界や孤立点は山になる
- 閾値 ε'≦ε を決めて順序表を走査すれば(到達可能性距離が ε' を超えた点は、コア距離が ε' 以下なら新クラスタの起点、そうでなければノイズ)、その密度でのクラスタとノイズが取り出せる。ε より疎な(半径の大きい)切り分けは取り出せない

実装例は点の順序と到達可能性距離を返す。

## 特性・トレードオフ

- **密度の階層が見える**: 1回の実行で、異なる密度の集まりの構造を順序表から読み取れる
- **パラメータの感度が下がる**: ε は「最大でどこまで見るか」の上限になり、DBSCANほど結果が ε に振り回されない
- **解釈の手間**: 分割が直接得られるわけではなく、閾値や谷の検出による取り出しが要る
- **使いどころ**: 密度のばらつく地理データやセンサデータの集まりの探索

## 使うときの注意

- minPts の数え方(自分を含むかどうか)でコア距離の定義が変わる。実装例は自分を含む数え方である
- 到達可能性距離が無限大の点は、集まりの起点か孤立点である。取り出し時の扱いを決めておく

## 実装例

```python
import math


def optics(points: list[tuple[float, float]], eps: float, min_pts: int):
    # (到達可能性距離の小さい順の点の順序, 各点の到達可能性距離) を返す
    n = len(points)
    dist = [[math.hypot(p[0] - q[0], p[1] - q[1]) for q in points]
            for p in points]
    neighbors = [[j for j in range(n) if dist[i][j] <= eps] for i in range(n)]
    core = [sorted(dist[i][j] for j in neighbors[i])[min_pts - 1]
            if len(neighbors[i]) >= min_pts else math.inf for i in range(n)]
    reach = [math.inf] * n
    processed = [False] * n
    order = []
    for start in range(n):
        if processed[start]:
            continue
        seeds = [start]
        while seeds:
            cur = min(seeds, key=lambda x: (reach[x], x))
            seeds.remove(cur)
            if processed[cur]:
                continue
            processed[cur] = True
            order.append(cur)
            if core[cur] < math.inf:
                for j in neighbors[cur]:
                    if not processed[j]:
                        reach[j] = min(reach[j], max(core[cur], dist[cur][j]))
                        if j not in seeds:
                            seeds.append(j)
    return order, reach
```

```typescript
function optics(
  points: [number, number][], eps: number, minPts: number,
): [number[], number[]] {
  // (到達可能性距離の小さい順の点の順序, 各点の到達可能性距離) を返す
  const n = points.length;
  const dist = points.map((p) =>
    points.map((q) => Math.hypot(p[0] - q[0], p[1] - q[1])),
  );
  const neighbors = points.map((_, i) =>
    points.map((_, j) => j).filter((j) => dist[i][j] <= eps),
  );
  const core = points.map((_, i) =>
    neighbors[i].length >= minPts
      ? neighbors[i].map((j) => dist[i][j]).sort((x, y) => x - y)[minPts - 1]
      : Infinity,
  );
  const reach = new Array<number>(n).fill(Infinity);
  const processed = new Array<boolean>(n).fill(false);
  const order: number[] = [];
  for (let start = 0; start < n; start++) {
    if (processed[start]) continue;
    const seeds = [start];
    while (seeds.length > 0) {
      seeds.sort((x, y) => reach[x] - reach[y] || x - y);
      const cur = seeds.shift() as number;
      if (processed[cur]) continue;
      processed[cur] = true;
      order.push(cur);
      if (core[cur] < Infinity) {
        for (const j of neighbors[cur]) {
          if (processed[j]) continue;
          reach[j] = Math.min(reach[j], Math.max(core[cur], dist[cur][j]));
          if (!seeds.includes(j)) seeds.push(j);
        }
      }
    }
  }
  return [order, reach];
}
```

```cpp
#include <algorithm>
#include <cmath>
#include <limits>
#include <utility>
#include <vector>
using namespace std;

pair<vector<int>, vector<double>> optics(
    const vector<pair<double, double>>& points, double eps, int minPts) {
    // (到達可能性距離の小さい順の点の順序, 各点の到達可能性距離) を返す
    int n = (int)points.size();
    const double inf = numeric_limits<double>::infinity();
    vector<vector<double>> dist(n, vector<double>(n, 0.0));
    for (int i = 0; i < n; i++)
        for (int j = 0; j < n; j++)
            dist[i][j] = hypot(points[i].first - points[j].first,
                               points[i].second - points[j].second);
    vector<vector<int>> neighbors(n);
    vector<double> core(n, inf);
    for (int i = 0; i < n; i++) {
        vector<double> nearDist;
        for (int j = 0; j < n; j++)
            if (dist[i][j] <= eps) {
                neighbors[i].push_back(j);
                nearDist.push_back(dist[i][j]);
            }
        if ((int)neighbors[i].size() >= minPts) {
            sort(nearDist.begin(), nearDist.end());
            core[i] = nearDist[minPts - 1];
        }
    }
    vector<double> reach(n, inf);
    vector<bool> processed(n, false);
    vector<int> order;
    for (int start = 0; start < n; start++) {
        if (processed[start]) continue;
        vector<int> seeds = {start};
        while (!seeds.empty()) {
            int cur = *min_element(seeds.begin(), seeds.end(),
                [&](int x, int y) {
                    return reach[x] != reach[y] ? reach[x] < reach[y] : x < y;
                });
            seeds.erase(remove(seeds.begin(), seeds.end(), cur), seeds.end());
            if (processed[cur]) continue;
            processed[cur] = true;
            order.push_back(cur);
            if (core[cur] < inf) {
                for (int j : neighbors[cur]) {
                    if (processed[j]) continue;
                    reach[j] = min(reach[j], max(core[cur], dist[cur][j]));
                    if (find(seeds.begin(), seeds.end(), j) == seeds.end())
                        seeds.push_back(j);
                }
            }
        }
    }
    return {order, reach};
}
```

```rust
fn optics(
    points: &[(f64, f64)],
    eps: f64,
    min_pts: usize,
) -> (Vec<usize>, Vec<f64>) {
    // (到達可能性距離の小さい順の点の順序, 各点の到達可能性距離) を返す
    let n = points.len();
    let dist: Vec<Vec<f64>> = points
        .iter()
        .map(|p| {
            points
                .iter()
                .map(|q| (p.0 - q.0).hypot(p.1 - q.1))
                .collect()
        })
        .collect();
    let neighbors: Vec<Vec<usize>> = (0..n)
        .map(|i| (0..n).filter(|&j| dist[i][j] <= eps).collect())
        .collect();
    let core: Vec<f64> = (0..n)
        .map(|i| {
            if neighbors[i].len() >= min_pts {
                let mut near: Vec<f64> =
                    neighbors[i].iter().map(|&j| dist[i][j]).collect();
                near.sort_by(|x, y| x.partial_cmp(y).unwrap());
                near[min_pts - 1]
            } else {
                f64::INFINITY
            }
        })
        .collect();
    let mut reach = vec![f64::INFINITY; n];
    let mut processed = vec![false; n];
    let mut order = Vec::new();
    for start in 0..n {
        if processed[start] {
            continue;
        }
        let mut seeds = vec![start];
        while !seeds.is_empty() {
            let pos = (0..seeds.len())
                .min_by(|&x, &y| {
                    reach[seeds[x]]
                        .partial_cmp(&reach[seeds[y]])
                        .unwrap()
                        .then(seeds[x].cmp(&seeds[y]))
                })
                .unwrap();
            let cur = seeds.remove(pos);
            if processed[cur] {
                continue;
            }
            processed[cur] = true;
            order.push(cur);
            if core[cur] < f64::INFINITY {
                for &j in &neighbors[cur] {
                    if processed[j] {
                        continue;
                    }
                    reach[j] = reach[j].min(core[cur].max(dist[cur][j]));
                    if !seeds.contains(&j) {
                        seeds.push(j);
                    }
                }
            }
        }
    }
    (order, reach)
}
```

```csharp
using System;
using System.Collections.Generic;
using System.Linq;

static (List<int>, List<double>) Optics(
    List<(double, double)> points, double eps, int minPts)
{
    // (到達可能性距離の小さい順の点の順序, 各点の到達可能性距離) を返す
    int n = points.Count;
    var dist = new double[n, n];
    for (int i = 0; i < n; i++)
        for (int j = 0; j < n; j++)
        {
            double dx = points[i].Item1 - points[j].Item1;
            double dy = points[i].Item2 - points[j].Item2;
            dist[i, j] = Math.Sqrt(dx * dx + dy * dy);
        }
    var neighbors = Enumerable.Range(0, n)
        .Select(i => Enumerable.Range(0, n).Where(j => dist[i, j] <= eps).ToList())
        .ToList();
    var core = Enumerable.Range(0, n).Select(i =>
        neighbors[i].Count >= minPts
            ? neighbors[i].Select(j => dist[i, j]).OrderBy(d => d)
                .ElementAt(minPts - 1)
            : double.PositiveInfinity).ToList();
    var reach = Enumerable.Repeat(double.PositiveInfinity, n).ToList();
    var processed = new bool[n];
    var order = new List<int>();
    for (int start = 0; start < n; start++)
    {
        if (processed[start]) continue;
        var seeds = new List<int> { start };
        while (seeds.Count > 0)
        {
            int cur = seeds.OrderBy(x => reach[x]).ThenBy(x => x).First();
            seeds.Remove(cur);
            if (processed[cur]) continue;
            processed[cur] = true;
            order.Add(cur);
            if (core[cur] < double.PositiveInfinity)
            {
                foreach (int j in neighbors[cur])
                {
                    if (processed[j]) continue;
                    reach[j] = Math.Min(reach[j],
                                        Math.Max(core[cur], dist[cur, j]));
                    if (!seeds.Contains(j)) seeds.Add(j);
                }
            }
        }
    }
    return (order, reach);
}
```
