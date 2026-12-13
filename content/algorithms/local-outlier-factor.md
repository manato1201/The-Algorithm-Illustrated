---
name: 局所外れ値因子(LOF)
category: 機械学習
subcategory: 教師なし学習
complexity: 素朴な実装で O(n² log n)(点数 n。全点対距離と近傍の整列)
summary: 各点の密度を近傍の密度と比べ、周りよりどれだけ疎かをスコア化する外れ値検出。密度の違う集まりが混ざっても局所的に判定できる。
---

## 概要

外れ値の判定は、絶対的な距離だけでは難しい。密な集まりのすぐ外側にある点と、疎な集まりの中にある点では、同じ距離でも意味が違うからである。全体に1つの閾値を置く方法は、密度の違う集まりが混ざるデータで破綻する。

局所外れ値因子(Local Outlier Factor, LOF)は、**各点の密度を、その近傍の密度と比べる**ことでこの問題を解く。周りと同程度に密なら約1、周りより疎なら1より大きい値になり、外れ値らしさが連続的なスコアとして得られる。

## 仕組み

k近傍について、次の順に計算する。

- **k距離**: k番目に近い点までの距離
- **到達可能性距離**: `reach(p, o) = max(k距離(o), dist(p, o))`。近すぎる点同士で密度が跳ね上がるのを抑える平滑化
- **局所到達可能性密度 lrd**: 近傍への到達可能性距離の平均の逆数
- **LOF**: `近傍の平均lrd ÷ 自分のlrd`。1より大きいほど周りより疎

実装例は全点のLOFスコアを返す。閾値はデータに応じて決めるか、上位の点を外れ値候補として扱う。

## 特性・トレードオフ

- **局所性**: 密度の違う複数の集まりがあっても、各点の近傍との比で判定できる
- **スコアが連続的**: 二値判定ではなく順位付けができるため、調査対象の優先順位付けに向く
- **kの選び方**: kが小さいとノイズに敏感、大きいと小さな集まりの外れ値が薄まる
- **計算量**: 素朴には全点対距離 O(n²) に加え、各点の近傍整列で O(n² log n)。大規模データでは近傍探索の索引が要る
- **使いどころ**: 不正検知、センサ異常、データクリーニングの候補抽出

## 使うときの注意

- 特徴量のスケールが距離を支配する。標準化など前処理の設計が結果を大きく左右する
- 重複点が多いと到達可能性距離が0に近づき、密度が発散しうる。実装では重複の扱いを確認する
- 実装例は同距離の点があってもちょうどk個だけを近傍とし、k<n を前提とする。原論文の定義ではk距離以内の点を全て近傍に含めるため、同点が多い場合は値が変わる

## 実装例

```python
import math


def lof(points: list[tuple[float, float]], k: int) -> list[float]:
    # 各点のLOFスコアを返す。1より大きいほど周りより疎
    n = len(points)
    dist = [[math.hypot(p[0] - q[0], p[1] - q[1]) for q in points]
            for p in points]
    neighbors = [sorted((j for j in range(n) if j != i),
                        key=lambda j: (dist[i][j], j))[:k] for i in range(n)]
    k_dist = [dist[i][neighbors[i][-1]] for i in range(n)]
    lrd = [k / sum(max(k_dist[j], dist[i][j]) for j in neighbors[i])
           for i in range(n)]
    return [sum(lrd[j] for j in neighbors[i]) / k / lrd[i] for i in range(n)]
```

```typescript
function lof(points: [number, number][], k: number): number[] {
  // 各点のLOFスコアを返す。1より大きいほど周りより疎
  const n = points.length;
  const dist = points.map((p) =>
    points.map((q) => Math.hypot(p[0] - q[0], p[1] - q[1])),
  );
  const neighbors = points.map((_, i) =>
    points
      .map((_, j) => j)
      .filter((j) => j !== i)
      .sort((x, y) => dist[i][x] - dist[i][y] || x - y)
      .slice(0, k),
  );
  const kDist = neighbors.map((nb, i) => dist[i][nb[k - 1]]);
  const lrd = points.map(
    (_, i) =>
      k / neighbors[i].reduce((s, j) => s + Math.max(kDist[j], dist[i][j]), 0),
  );
  return points.map(
    (_, i) => neighbors[i].reduce((s, j) => s + lrd[j], 0) / k / lrd[i],
  );
}
```

```cpp
#include <algorithm>
#include <cmath>
#include <numeric>
#include <utility>
#include <vector>
using namespace std;

vector<double> lof(const vector<pair<double, double>>& points, int k) {
    // 各点のLOFスコアを返す。1より大きいほど周りより疎
    int n = (int)points.size();
    vector<vector<double>> dist(n, vector<double>(n, 0.0));
    for (int i = 0; i < n; i++)
        for (int j = 0; j < n; j++)
            dist[i][j] = hypot(points[i].first - points[j].first,
                               points[i].second - points[j].second);
    vector<vector<int>> neighbors(n);
    for (int i = 0; i < n; i++) {
        vector<int> idx(n);
        iota(idx.begin(), idx.end(), 0);
        sort(idx.begin(), idx.end(), [&](int x, int y) {
            return dist[i][x] != dist[i][y] ? dist[i][x] < dist[i][y] : x < y;
        });
        for (int j : idx)
            if (j != i && (int)neighbors[i].size() < k) neighbors[i].push_back(j);
    }
    vector<double> kDist(n), lrd(n), scores(n);
    for (int i = 0; i < n; i++) kDist[i] = dist[i][neighbors[i].back()];
    for (int i = 0; i < n; i++) {
        double acc = 0.0;
        for (int j : neighbors[i]) acc += max(kDist[j], dist[i][j]);
        lrd[i] = k / acc;
    }
    for (int i = 0; i < n; i++) {
        double acc = 0.0;
        for (int j : neighbors[i]) acc += lrd[j];
        scores[i] = acc / k / lrd[i];
    }
    return scores;
}
```

```rust
fn lof(points: &[(f64, f64)], k: usize) -> Vec<f64> {
    // 各点のLOFスコアを返す。1より大きいほど周りより疎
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
        .map(|i| {
            let mut idx: Vec<usize> = (0..n).filter(|&j| j != i).collect();
            idx.sort_by(|&x, &y| {
                dist[i][x]
                    .partial_cmp(&dist[i][y])
                    .unwrap()
                    .then(x.cmp(&y))
            });
            idx.truncate(k);
            idx
        })
        .collect();
    let k_dist: Vec<f64> = (0..n).map(|i| dist[i][neighbors[i][k - 1]]).collect();
    let lrd: Vec<f64> = (0..n)
        .map(|i| {
            k as f64
                / neighbors[i]
                    .iter()
                    .map(|&j| k_dist[j].max(dist[i][j]))
                    .sum::<f64>()
        })
        .collect();
    (0..n)
        .map(|i| {
            neighbors[i].iter().map(|&j| lrd[j]).sum::<f64>() / k as f64 / lrd[i]
        })
        .collect()
}
```

```csharp
using System;
using System.Collections.Generic;
using System.Linq;

static List<double> Lof(List<(double, double)> points, int k)
{
    // 各点のLOFスコアを返す。1より大きいほど周りより疎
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
        .Select(i => Enumerable.Range(0, n)
            .Where(j => j != i)
            .OrderBy(j => dist[i, j]).ThenBy(j => j)
            .Take(k).ToList())
        .ToList();
    var kDist = neighbors.Select((nb, i) => dist[i, nb[k - 1]]).ToList();
    var lrd = neighbors
        .Select((nb, i) => k / nb.Sum(j => Math.Max(kDist[j], dist[i, j])))
        .ToList();
    return neighbors
        .Select((nb, i) => nb.Sum(j => lrd[j]) / k / lrd[i])
        .ToList();
}
```
