---
name: ハムサンドイッチカット
category: 計算幾何
subcategory: 分割統治・走査
complexity: O(K n log n)(K方向を走査する離散版)
summary: 2つの点集合を同時に二等分する直線を探す問題で、公平な分割や再帰的な空間分割の土台になる。
---

## 概要

「ハムとチーズとパン」を1回の切り口で全部ちょうど半分にできるか、という素朴な疑問から生まれたのがハムサンドイッチの定理である。平面では、面積を持つ2つの図形(あるいは偶数個の点からなる2つの集合)に対して、両方を同時に二等分する直線が必ず存在する。存在が保証されるのは嬉しいが、実際にその直線をどう見つけるかが計算幾何の課題になる。

公平な区域分け、2種類の資源を均等に分ける配置、再帰的に空間を割っていく分割統治の前処理など、「2つのものを同時に半分にしたい」場面で登場する。

## 仕組み

鍵は「直線の向きを決めれば、片方の集合を二等分する位置は中央値の区間として決まる」ことである(偶数個なら中央の2点の射影の間ならどこでも二等分になる)。

1. 法線方向 θ を1つ固定する。全点をその方向へ射影する
2. 集合Aの射影の中央値の位置で直線を置けば、Aは必ず半分に割れる
3. その直線で集合Bがどう割れるかを数える。θ を回していくとBの偏りは符号を変えるので、偏りが0になる向きが存在する

厳密な解法は、偏りが変化する角度の候補(2点を結ぶ方向など)を列挙したり、向きに対する二分探索と中央値の追跡を組み合わせたりする。実装例は角度を細かく走査する離散版で、厳密解の近くを高速に見つける近似として使う。

## 特性・トレードオフ

- **計算量**: 角度をK方向走査する離散版は、1方向あたり射影とソートでO(n log n)、合計O(K n log n)。厳密解は条件次第でO(n)〜O(n log n)の解法が知られているが実装は重い
- **存在保証が強い**: 連続版(面積の二等分)でも離散版(点数の二等分)でも解が必ずあるため、再帰分割の停止条件を考えやすい
- **3次元への拡張**: 3つの立体を同時に二等分する平面の存在も保証されるが、探索は一気に難しくなる
- **使いどころ**: 公平な分割、点集合の再帰分割(ハムサンドイッチ木)、衝突判定の前処理など

## 使うときの注意

点が直線のちょうど上に乗る配置では「半分」の数え方が曖昧になる。離散版では、直線上の点をどちら側に数えるかを先に決め、中央値を取る位置(下側中央値か、その次の値との中点か)を一貫させること。また角度走査の近似は、点配置によっては偏り0の向きを飛ばすことがあるため、結果の偏りを必ず検証して使う。実装例は両集合とも偶数個であることを前提とする(奇数個では中央値の取り方と偏りの目標値を変える必要がある)。

## 実装例

```python
import math


def ham_sandwich_cut(a_points, b_points, steps=180):
    # 法線方向を steps 通り走査し、B の偏りが最小の直線を返す
    best = None
    for k in range(steps):
        theta = math.pi * k / steps
        nx, ny = math.cos(theta), math.sin(theta)
        proj_a = sorted(x * nx + y * ny for x, y in a_points)
        m = len(proj_a) // 2
        offset = (proj_a[m - 1] + proj_a[m]) / 2  # A の中央値で切る
        b_left = sum(1 for x, y in b_points if x * nx + y * ny < offset)
        imbalance = abs(b_left - len(b_points) // 2)
        if best is None or imbalance < best[0]:
            best = (imbalance, theta, offset, b_left)
    _, theta, offset, b_left = best
    return theta, offset, b_left  # 直線は n・p = offset、左側のBは b_left 個
```

```typescript
function hamSandwichCut(
  aPoints: [number, number][],
  bPoints: [number, number][],
  steps = 180,
): { theta: number; offset: number; bLeft: number } {
  // 法線方向を steps 通り走査し、B の偏りが最小の直線を返す
  let best: { imbalance: number; theta: number; offset: number; bLeft: number } | null =
    null;
  for (let k = 0; k < steps; k++) {
    const theta = (Math.PI * k) / steps;
    const nx = Math.cos(theta);
    const ny = Math.sin(theta);
    const projA = aPoints.map(([x, y]) => x * nx + y * ny).sort((p, q) => p - q);
    const m = Math.floor(projA.length / 2);
    const offset = (projA[m - 1] + projA[m]) / 2; // A の中央値で切る
    const bLeft = bPoints.filter(([x, y]) => x * nx + y * ny < offset).length;
    const imbalance = Math.abs(bLeft - Math.floor(bPoints.length / 2));
    if (best === null || imbalance < best.imbalance) {
      best = { imbalance, theta, offset, bLeft };
    }
  }
  const { theta, offset, bLeft } = best!;
  return { theta, offset, bLeft }; // 直線は n・p = offset
}
```

```cpp
#include <algorithm>
#include <cmath>
#include <utility>
#include <vector>
#include <numbers>

struct HamResult {
    double theta;
    double offset;
    int bLeft;
};

HamResult hamSandwichCut(const std::vector<std::pair<double, double>>& aPoints,
                         const std::vector<std::pair<double, double>>& bPoints,
                         int steps = 180) {
    // 法線方向を steps 通り走査し、B の偏りが最小の直線を返す
    HamResult best{0.0, 0.0, 0};
    int bestImbalance = -1;
    for (int k = 0; k < steps; k++) {
        double theta = std::numbers::pi * k / steps;
        double nx = std::cos(theta), ny = std::sin(theta);
        std::vector<double> projA;
        for (auto [x, y] : aPoints) projA.push_back(x * nx + y * ny);
        std::sort(projA.begin(), projA.end());
        int m = static_cast<int>(projA.size()) / 2;
        double offset = (projA[m - 1] + projA[m]) / 2;  // A の中央値で切る
        int bLeft = 0;
        for (auto [x, y] : bPoints)
            if (x * nx + y * ny < offset) bLeft++;
        int imbalance = std::abs(bLeft - static_cast<int>(bPoints.size()) / 2);
        if (bestImbalance < 0 || imbalance < bestImbalance) {
            bestImbalance = imbalance;
            best = {theta, offset, bLeft};
        }
    }
    return best;  // 直線は n・p = offset
}
```

```rust
fn ham_sandwich_cut(
    a_points: &[(f64, f64)],
    b_points: &[(f64, f64)],
    steps: usize,
) -> (f64, f64, usize) {
    // 法線方向を steps 通り走査し、B の偏りが最小の直線を返す
    let mut best: Option<(usize, f64, f64, usize)> = None;
    for k in 0..steps {
        let theta = std::f64::consts::PI * k as f64 / steps as f64;
        let (nx, ny) = (theta.cos(), theta.sin());
        let mut proj_a: Vec<f64> =
            a_points.iter().map(|(x, y)| x * nx + y * ny).collect();
        proj_a.sort_by(|p, q| p.partial_cmp(q).unwrap());
        let m = proj_a.len() / 2;
        let offset = (proj_a[m - 1] + proj_a[m]) / 2.0; // A の中央値で切る
        let b_left = b_points
            .iter()
            .filter(|(x, y)| x * nx + y * ny < offset)
            .count();
        let imbalance = b_left.abs_diff(b_points.len() / 2);
        if best.is_none() || imbalance < best.unwrap().0 {
            best = Some((imbalance, theta, offset, b_left));
        }
    }
    let (_, theta, offset, b_left) = best.unwrap();
    (theta, offset, b_left) // 直線は n・p = offset
}
```

```csharp
static (double theta, double offset, int bLeft) HamSandwichCut(
    List<(double x, double y)> aPoints,
    List<(double x, double y)> bPoints,
    int steps = 180)
{
    // 法線方向を steps 通り走査し、B の偏りが最小の直線を返す
    var best = (imbalance: int.MaxValue, theta: 0.0, offset: 0.0, bLeft: 0);
    for (int k = 0; k < steps; k++)
    {
        double theta = Math.PI * k / steps;
        double nx = Math.Cos(theta), ny = Math.Sin(theta);
        var projA = aPoints.Select(p => p.x * nx + p.y * ny).OrderBy(v => v).ToList();
        int m = projA.Count / 2;
        double offset = (projA[m - 1] + projA[m]) / 2; // A の中央値で切る
        int bLeft = bPoints.Count(p => p.x * nx + p.y * ny < offset);
        int imbalance = Math.Abs(bLeft - bPoints.Count / 2);
        if (imbalance < best.imbalance) best = (imbalance, theta, offset, bLeft);
    }
    return (best.theta, best.offset, best.bLeft); // 直線は n・p = offset
}
```
