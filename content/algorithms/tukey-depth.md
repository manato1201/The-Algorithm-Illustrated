---
name: Tukey深さ(半平面深さ)
category: 計算幾何
subcategory: 凸包・多角形
complexity: O(n^2)(素朴な実装)、O(n log n)(角度ソート+二分探索)
summary: 点を通る任意の閉半平面に入るデータ点数の最小値で「中心らしさ」を測る、外れ値に強い中心の指標。
---

## 概要

平均は外れ値1つで大きく動いてしまう。では「データの中心」をどう定義すれば頑健になるか。この問いへの答えのひとつがTukey深さである。候補点qについて、qを通るあらゆる閉半平面を考え、その中に入るデータ点数の最小値をqの深さとする。どの向きに切ってもたくさんの点が残る場所ほど「深い」、つまり中心らしい。

深さが最大の点(深さ中央値)は、外れ値をいくら遠くへ動かしてもほとんど影響を受けない。多次元データの中心・外れ値検出・頑健統計の基礎概念として使われる。

## 仕組み

深さの計算は角度の問題に帰着する。qから見た各データ点の方向角を並べると、半平面に入る点は「角度の幅πの区間」に入る点に対応する。

1. qから各点への方向角を求める(qと一致する点は常に数える)
2. 各点を区間の端として、角度差が(0, π]の範囲にある点の数を数える
3. その最小値が深さになる。半平面を回すとき、点数は点が境界を横切る瞬間にだけ変わるため、端を点に合わせた場合だけ調べればよい

実装例は全ペアを数えるO(n^2)版である。角度をソートして二分探索やtwo pointersを使えばO(n log n)にできる。

## 特性・トレードオフ

- **計算量**: 素朴な実装はO(n^2)。角度ソート後はO(n log n)。深さ最大の点を探す場合は候補の絞り込みが別途必要になる
- **頑健さ**: 深さ中央値は外れ値に強いが、破壊点は次元に依存し、2次元ではおおむね3分の1程度が上限になる(1次元の中央値の2分の1とは違う)
- **アフィン不変**: 座標にアフィン変換を施しても深さの順序が保たれるため、単位や尺度の選び方に依存しない
- **使いどころ**: 多次元中央値、外れ値の順位付け、深さに基づく分類・回帰の前処理など

## 使うときの注意

「閉半平面」か「開半平面」かで、境界上の点の数え方が変わり深さが1ずれることがある。文献やライブラリと結果を比べるときは定義を確認すること。また深さは整数値しか取らないため、最大の深さを持つ点は領域として広がることが多く、「中心」を1点に決めたい場合はその領域の重心などを取る。

## 実装例

```python
import math


def tukey_depth(q, points):
    # q を通る任意の閉半平面に入る点数の最小値
    base = 0
    angles = []
    for x, y in points:
        dx, dy = x - q[0], y - q[1]
        if dx == 0 and dy == 0:
            base += 1  # q と一致する点は常に数える
        else:
            angles.append(math.atan2(dy, dx))
    if not angles:
        return base
    best = len(points)
    for a in angles:
        # 角度差が (0, π] の点 = ある半平面に入る点の数
        count = base + sum(
            1 for b in angles if 0 < (b - a) % (2 * math.pi) <= math.pi + 1e-12
        )
        best = min(best, count)
    return best
```

```typescript
function tukeyDepth(q: [number, number], points: [number, number][]): number {
  // q を通る任意の閉半平面に入る点数の最小値
  let base = 0;
  const angles: number[] = [];
  for (const [x, y] of points) {
    const dx = x - q[0];
    const dy = y - q[1];
    if (dx === 0 && dy === 0) base++; // q と一致する点は常に数える
    else angles.push(Math.atan2(dy, dx));
  }
  if (angles.length === 0) return base;
  let best = points.length;
  for (const a of angles) {
    // 角度差が (0, π] の点 = ある半平面に入る点の数
    let count = base;
    for (const b of angles) {
      const diff = (((b - a) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
      if (diff > 0 && diff <= Math.PI + 1e-12) count++;
    }
    best = Math.min(best, count);
  }
  return best;
}
```

```cpp
#include <algorithm>
#include <cmath>
#include <utility>
#include <vector>
#include <numbers>

int tukeyDepth(std::pair<double, double> q,
               const std::vector<std::pair<double, double>>& points) {
    // q を通る任意の閉半平面に入る点数の最小値
    int base = 0;
    std::vector<double> angles;
    for (auto [x, y] : points) {
        double dx = x - q.first, dy = y - q.second;
        if (dx == 0 && dy == 0) base++;  // q と一致する点は常に数える
        else angles.push_back(std::atan2(dy, dx));
    }
    if (angles.empty()) return base;
    int best = static_cast<int>(points.size());
    for (double a : angles) {
        // 角度差が (0, π] の点 = ある半平面に入る点の数
        int count = base;
        for (double b : angles) {
            double diff = std::fmod(b - a, 2 * std::numbers::pi);
            if (diff < 0) diff += 2 * std::numbers::pi;
            if (diff > 0 && diff <= std::numbers::pi + 1e-12) count++;
        }
        best = std::min(best, count);
    }
    return best;
}
```

```rust
fn tukey_depth(q: (f64, f64), points: &[(f64, f64)]) -> usize {
    // q を通る任意の閉半平面に入る点数の最小値
    let mut base = 0usize;
    let mut angles = Vec::new();
    for &(x, y) in points {
        let (dx, dy) = (x - q.0, y - q.1);
        if dx == 0.0 && dy == 0.0 {
            base += 1; // q と一致する点は常に数える
        } else {
            angles.push(dy.atan2(dx));
        }
    }
    if angles.is_empty() {
        return base;
    }
    let mut best = points.len();
    for &a in &angles {
        // 角度差が (0, π] の点 = ある半平面に入る点の数
        let mut count = base;
        for &b in &angles {
            let diff = (b - a).rem_euclid(2.0 * std::f64::consts::PI);
            if diff > 0.0 && diff <= std::f64::consts::PI + 1e-12 {
                count += 1;
            }
        }
        best = best.min(count);
    }
    best
}
```

```csharp
static int TukeyDepth((double x, double y) q, List<(double x, double y)> points)
{
    // q を通る任意の閉半平面に入る点数の最小値
    int baseCount = 0;
    var angles = new List<double>();
    foreach (var (x, y) in points)
    {
        double dx = x - q.x, dy = y - q.y;
        if (dx == 0 && dy == 0) baseCount++; // q と一致する点は常に数える
        else angles.Add(Math.Atan2(dy, dx));
    }
    if (angles.Count == 0) return baseCount;
    int best = points.Count;
    foreach (double a in angles)
    {
        // 角度差が (0, π] の点 = ある半平面に入る点の数
        int count = baseCount;
        foreach (double b in angles)
        {
            double diff = (b - a) % (2 * Math.PI);
            if (diff < 0) diff += 2 * Math.PI;
            if (diff > 0 && diff <= Math.PI + 1e-12) count++;
        }
        best = Math.Min(best, count);
    }
    return best;
}
```
