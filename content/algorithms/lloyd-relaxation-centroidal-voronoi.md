---
name: Lloyd緩和(重心ボロノイ)
category: 計算幾何
subcategory: 三角形分割・分割図
complexity: O(T (m n))(T反復、mサンプル点、nサイト)
summary: サイトを自分のボロノイ領域の重心へ動かす反復で、均等に散らばった点配置と重心ボロノイ図を得る。
---

## 概要

点描やメッシュ生成では、「均等に散らばった点」が欲しい場面が多い。ランダムな点は固まったり隙間ができたりする。Lloyd緩和は、ボロノイ図の各領域の重心へサイトを動かす、という単純な反復で点配置を均していく方法である。

収束した配置は重心ボロノイ図(CVT)と呼ばれ、各サイトが自分の領域の重心に一致する。量子化の理論とつながりがあり、メッシュ生成、点描(stippling)、センサー配置などに応用される。

## 仕組み

1. サイトのボロノイ図を作り、各領域に属するサンプル点を集める(実装例は格子点の割り当てで近似)
2. 各サイトを、担当領域の重心へ移動する
3. 移動量が小さくなるまで繰り返す

この反復は、領域内の点からサイトまでの二乗距離の平均(エネルギー)を単調に減らすことが知られている。k-means法の連続版とも見なせる。密度関数で重み付けすれば、重要な場所に点を密に置く配置も作れる。

## 特性・トレードオフ

- **計算量**: サンプル点m個・サイトn個・T反復でO(T m n)。正確なボロノイ図と多角形の重心を使う実装は1反復が重い代わりに正確
- **収束の性質**: エネルギーは単調減少するが、大域的最適への収束は保証されず、初期配置に依存する局所解に落ち着く
- **均等さの質**: サイト同士の距離が揃い、領域の形も整うため、メッシュの品質改善に使える
- **使いどころ**: 点描、メッシュ生成・平滑化、センサーや基地局の配置、テクスチャのサンプリング点生成など

## 使うときの注意

サンプル点で重心を近似する実装では、サンプルが粗いとサイトが格子に張り付いたような配置になる。領域の境界付近を正確に扱いたい場合は、多角形クリッピングでボロノイ領域を求め、その重心を解析的に計算すること。また密度が急に変わる場所では、重み付き重心にしないと意図した分布にならない。

## 実装例

```python
def lloyd_relaxation(sites, samples, iterations):
    # サンプル点の割り当てで重心を近似するLloyd緩和
    sites = [list(s) for s in sites]
    for _ in range(iterations):
        sums = [[0.0, 0.0] for _ in sites]
        counts = [0] * len(sites)
        for x, y in samples:
            best = min(
                range(len(sites)),
                key=lambda i: (x - sites[i][0]) ** 2 + (y - sites[i][1]) ** 2,
            )
            sums[best][0] += x
            sums[best][1] += y
            counts[best] += 1
        for i in range(len(sites)):
            if counts[i] > 0:
                sites[i] = [sums[i][0] / counts[i], sums[i][1] / counts[i]]
    return [tuple(s) for s in sites]
```

```typescript
function lloydRelaxation(
  sites: [number, number][],
  samples: [number, number][],
  iterations: number,
): [number, number][] {
  // サンプル点の割り当てで重心を近似するLloyd緩和
  let current = sites.map((s) => [...s] as [number, number]);
  for (let iter = 0; iter < iterations; iter++) {
    const sums = current.map((): [number, number] => [0, 0]);
    const counts = current.map(() => 0);
    for (const [x, y] of samples) {
      let best = 0;
      let bestDist = Infinity;
      current.forEach(([sx, sy], i) => {
        const d = (x - sx) ** 2 + (y - sy) ** 2;
        if (d < bestDist) {
          bestDist = d;
          best = i;
        }
      });
      sums[best][0] += x;
      sums[best][1] += y;
      counts[best]++;
    }
    current = current.map((s, i) =>
      counts[i] > 0
        ? [sums[i][0] / counts[i], sums[i][1] / counts[i]]
        : s,
    );
  }
  return current;
}
```

```cpp
#include <utility>
#include <vector>

using Pt = std::pair<double, double>;

// サンプル点の割り当てで重心を近似するLloyd緩和
std::vector<Pt> lloydRelaxation(std::vector<Pt> sites,
                                const std::vector<Pt>& samples,
                                int iterations) {
    for (int iter = 0; iter < iterations; iter++) {
        std::vector<Pt> sums(sites.size(), {0, 0});
        std::vector<int> counts(sites.size(), 0);
        for (auto [x, y] : samples) {
            int best = 0;
            double bestDist = 1e100;
            for (int i = 0; i < static_cast<int>(sites.size()); i++) {
                double dx = x - sites[i].first, dy = y - sites[i].second;
                double d = dx * dx + dy * dy;
                if (d < bestDist) {
                    bestDist = d;
                    best = i;
                }
            }
            sums[best].first += x;
            sums[best].second += y;
            counts[best]++;
        }
        for (size_t i = 0; i < sites.size(); i++) {
            if (counts[i] > 0) {
                sites[i] = {sums[i].first / counts[i],
                            sums[i].second / counts[i]};
            }
        }
    }
    return sites;
}
```

```rust
// サンプル点の割り当てで重心を近似するLloyd緩和
fn lloyd_relaxation(
    sites: &[(f64, f64)],
    samples: &[(f64, f64)],
    iterations: usize,
) -> Vec<(f64, f64)> {
    let mut current: Vec<(f64, f64)> = sites.to_vec();
    for _ in 0..iterations {
        let mut sums = vec![(0.0, 0.0); current.len()];
        let mut counts = vec![0usize; current.len()];
        for &(x, y) in samples {
            let mut best = 0;
            let mut best_dist = f64::INFINITY;
            for (i, &(sx, sy)) in current.iter().enumerate() {
                let d = (x - sx).powi(2) + (y - sy).powi(2);
                if d < best_dist {
                    best_dist = d;
                    best = i;
                }
            }
            sums[best].0 += x;
            sums[best].1 += y;
            counts[best] += 1;
        }
        for i in 0..current.len() {
            if counts[i] > 0 {
                current[i] = (
                    sums[i].0 / counts[i] as f64,
                    sums[i].1 / counts[i] as f64,
                );
            }
        }
    }
    current
}
```

```csharp
// サンプル点の割り当てで重心を近似するLloyd緩和
static List<(double x, double y)> LloydRelaxation(
    List<(double x, double y)> sites,
    List<(double x, double y)> samples, int iterations)
{
    var current = sites.ToList();
    for (int iter = 0; iter < iterations; iter++)
    {
        var sums = current.Select(_ => (x: 0.0, y: 0.0)).ToList();
        var counts = new int[current.Count];
        foreach (var (x, y) in samples)
        {
            int best = 0;
            double bestDist = double.PositiveInfinity;
            for (int i = 0; i < current.Count; i++)
            {
                double d = Math.Pow(x - current[i].x, 2) +
                           Math.Pow(y - current[i].y, 2);
                if (d < bestDist)
                {
                    bestDist = d;
                    best = i;
                }
            }
            sums[best] = (sums[best].x + x, sums[best].y + y);
            counts[best]++;
        }
        for (int i = 0; i < current.Count; i++)
        {
            if (counts[i] > 0)
                current[i] = (sums[i].x / counts[i], sums[i].y / counts[i]);
        }
    }
    return current;
}
```
