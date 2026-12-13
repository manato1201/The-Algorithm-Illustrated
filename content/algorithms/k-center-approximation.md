---
name: k-center問題の最遠点優先法
category: 貪欲法
subcategory: 基本貪欲法
complexity: O(k・n)(nは点の数、距離が定数時間で求まる場合)
summary: k個の中心を置いて最遠点までの距離を最小化する問題に対し、現在の中心から最も遠い点を次の中心にする貪欲法が最適半径の2倍以内を保証する。
---

## 概要

消防署や倉庫の配置では、平均距離よりも「最も遠い地点までの距離」を抑えたいことがある。k-center問題はこの最悪値を最小化する配置問題だが、NP困難である。最遠点優先法(Gonzalezのアルゴリズム)は、既に置いた中心から最も遠い点を次の中心にするだけの貪欲法でありながら、最適半径の2倍以内が保証される。貪欲法が近似保証を持つ代表例として知られている。ただしこの保証は距離が三角不等式を満たす(距離空間である)ことが前提で、実装例のユークリッド距離はこれを満たす。

## 仕組み

1. 最初の中心を任意の点(実装例では点0)に置く
2. 各点について最寄り中心までの距離を求め、最も遠い点を次の中心にする
3. 中心がk個になるまで繰り返す
4. 各点を最寄り中心に割り当て、最遠点までの距離が半径になる

## 特性・トレードオフ

- **2近似の保証**: 中心同士と最遠点は互いに半径以上離れており、最適解ではこれらk+1点のうち2点が同じ中心に割り当てられることから保証が導かれる
- **中心は点の中から選ぶ**: 任意の場所に置ける版とは問題設定が異なる点に注意
- **使いどころ**: 施設配置、クラスタリングの初期中心選び、データの要約

## 使うときの注意

- 最初の中心の選び方で結果が変わる。複数回試して最良を取ることもある。実装例は1≤k≤点の数を前提にする
- 平均距離を最小化したい場合はk-median問題など別の定式化が合う

## 実装例(点の座標の列とkを与え、(中心の番号列, 半径) を返す)

```python
from typing import List, Tuple
import math


def k_center(points: List[List[float]], k: int) -> Tuple[List[int], float]:
    def dist(i: int, j: int) -> float:
        return math.hypot(points[i][0] - points[j][0],
                          points[i][1] - points[j][1])

    centers = [0]
    while len(centers) < k:
        far = max(range(len(points)),
                  key=lambda i: min(dist(i, c) for c in centers))
        centers.append(far)
    radius = max(min(dist(i, c) for c in centers) for i in range(len(points)))
    return centers, radius
```

```typescript
function kCenter(
  points: number[][],
  k: number,
): [number[], number] {
  const dist = (i: number, j: number): number =>
    Math.hypot(points[i][0] - points[j][0], points[i][1] - points[j][1]);
  const centers = [0];
  while (centers.length < k) {
    let far = 0;
    let farDist = -1;
    for (let i = 0; i < points.length; i++) {
      const d = Math.min(...centers.map((c) => dist(i, c)));
      if (d > farDist) {
        farDist = d;
        far = i;
      }
    }
    centers.push(far);
  }
  const radius = Math.max(
    ...points.map((_, i) => Math.min(...centers.map((c) => dist(i, c)))),
  );
  return [centers, radius];
}
```

```cpp
#include <algorithm>
#include <cmath>
#include <functional>
#include <limits>
#include <numeric>
#include <set>
#include <utility>
#include <vector>

std::pair<std::vector<int>, double> kCenter(
    const std::vector<std::vector<double>>& points, int k) {
    auto dist = [&](int i, int j) {
        return std::hypot(points[i][0] - points[j][0],
                          points[i][1] - points[j][1]);
    };
    std::vector<int> centers = {0};
    while ((int)centers.size() < k) {
        int far = 0;
        double farDist = -1;
        for (int i = 0; i < (int)points.size(); i++) {
            double d = std::numeric_limits<double>::max();
            for (int c : centers) d = std::min(d, dist(i, c));
            if (d > farDist) {
                farDist = d;
                far = i;
            }
        }
        centers.push_back(far);
    }
    double radius = 0;
    for (int i = 0; i < (int)points.size(); i++) {
        double d = std::numeric_limits<double>::max();
        for (int c : centers) d = std::min(d, dist(i, c));
        radius = std::max(radius, d);
    }
    return {centers, radius};
}
```

```rust
fn k_center(points: &[Vec<f64>], k: usize) -> (Vec<i32>, f64) {
    let dist = |i: usize, j: usize| {
        (points[i][0] - points[j][0]).hypot(points[i][1] - points[j][1])
    };
    let mut centers: Vec<usize> = vec![0];
    while centers.len() < k {
        let mut far = 0;
        let mut far_dist = -1.0;
        for i in 0..points.len() {
            let d = centers
                .iter()
                .map(|&c| dist(i, c))
                .fold(f64::INFINITY, f64::min);
            if d > far_dist {
                far_dist = d;
                far = i;
            }
        }
        centers.push(far);
    }
    let radius = (0..points.len())
        .map(|i| {
            centers
                .iter()
                .map(|&c| dist(i, c))
                .fold(f64::INFINITY, f64::min)
        })
        .fold(0.0, f64::max);
    (centers.iter().map(|&c| c as i32).collect(), radius)
}
```

```csharp
static (List<int>, double) KCenter(double[][] points, int k)
{
    double Dist(int i, int j)
    {
        double dx = points[i][0] - points[j][0];
        double dy = points[i][1] - points[j][1];
        return Math.Sqrt(dx * dx + dy * dy);
    }
    var centers = new List<int> { 0 };
    while (centers.Count < k)
    {
        int far = 0;
        double farDist = -1;
        for (int i = 0; i < points.Length; i++)
        {
            double d = double.MaxValue;
            foreach (int c in centers) d = Math.Min(d, Dist(i, c));
            if (d > farDist) { farDist = d; far = i; }
        }
        centers.Add(far);
    }
    double radius = 0;
    for (int i = 0; i < points.Length; i++)
    {
        double d = double.MaxValue;
        foreach (int c in centers) d = Math.Min(d, Dist(i, c));
        radius = Math.Max(radius, d);
    }
    return (centers, radius);
}
```
