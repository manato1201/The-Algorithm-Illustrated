---
name: Barnes–Hut法
category: データ構造
subcategory: 空間分割構造
complexity: 平均的にはO(N log N)(全粒子分の力計算。分布が偏ると悪化する)
summary: 四分木(八分木)で遠方の粒子群を重心の1点にまとめて重力を近似し、N体計算を平均的にはO(N²)からO(N log N)にする。
---

## 概要

銀河のシミュレーションでは、星同士の重力を全ペア計算すると粒子数 `N` に対して `O(N²)` かかり、すぐに破綻する。Barnes–Hut法は、空間を四分木(3次元では八分木)で分割し、遠くにある粒子群はその重心にある1つの質量として扱うことで近似する。近くの粒子は正確に、遠くの集団はまとめて計算するため、精度を保ちながら計算量を平均的には `O(N log N)` に落とせる(分布が偏ると悪化する)。

## 仕組み

1. 粒子全体を囲む領域を再帰的に4分割し、各セルに総質量と重心を持たせる四分木を作る
2. 対象粒子について木をたどり、セルの一辺 `s` と対象までの距離 `d` に対して `s/d < θ` なら、そのセル全体を重心の1点として力を計算する
3. 条件を満たさなければ子セルへ降りて、近くの粒子は個別に計算する
4. `θ` が精度と速度のつまみで、0に近づけるほど直接計算に近づく(対象粒子自身の質量をセルに含めない処理が別途要る)

実装例では、粒子リストを重心を境に再帰的に分割する形で同じ考え方を示す(通常の四分木のセル分割とは異なり、分布が偏ると分割が不均衡になって遅くなる)。

## 特性・トレードオフ

- **計算量**: 全粒子分で平均 `O(N log N)`。木の構築は `O(N log N)` 程度
- **精度の調整**: `θ=0.5〜0.7` が定番の妥協。誤差は分布にもよるので検証が要る
- **適用範囲**: 重力だけでなく、クーロン力など距離の2乗に反比例する力全般
- **使いどころ**: 銀河・星団シミュレーション、粒子法、力の近似計算全般

## 使うときの注意

- 粒子が極端に偏った分布では木が深くなり、想定より遅くなることがある
- 近距離で力が発散しないよう、軟化パラメータを入れるのが普通
- 誤差の見積もりは分布依存。直接計算との比較で確認すること

## 実装例(粒子群を再帰分割して対象点への重力を近似する)

```python
import math


def barnes_hut_force(particles: list[tuple[float, float]],
                     target: tuple[float, float], theta: float) -> tuple[float, float]:
    def rec(group: list[tuple[float, float]], size: float) -> tuple[float, float]:
        if not group:
            return 0.0, 0.0
        cx = sum(p[0] for p in group) / len(group)  # 重心(質量は全て1)
        cy = sum(p[1] for p in group) / len(group)
        dx, dy = cx - target[0], cy - target[1]
        dist = math.hypot(dx, dy)
        if len(group) == 1 or size / max(dist, 1e-9) < theta:
            r2 = dx * dx + dy * dy + 0.1  # 軟化
            s = len(group) / (r2 * math.sqrt(r2))
            return s * dx, s * dy
        # 重心を境に4分割して再帰
        quads: list[list[tuple[float, float]]] = [[], [], [], []]
        for p in group:
            quads[(2 if p[1] >= cy else 0) + (1 if p[0] >= cx else 0)].append(p)
        fx = fy = 0.0
        for q in quads:
            gx, gy = rec(q, size / 2.0)
            fx += gx
            fy += gy
        return fx, fy

    xs = [p[0] for p in particles]
    ys = [p[1] for p in particles]
    size = max(max(xs) - min(xs), max(ys) - min(ys), 1e-9)
    return rec(particles, size)
```

```typescript
function barnesHutForce(
  particles: [number, number][], target: [number, number], theta: number,
): [number, number] {
  const rec = (group: [number, number][], size: number): [number, number] => {
    if (group.length === 0) return [0, 0];
    const cx = group.reduce((s, p) => s + p[0], 0) / group.length; // 重心
    const cy = group.reduce((s, p) => s + p[1], 0) / group.length;
    const dx = cx - target[0];
    const dy = cy - target[1];
    const dist = Math.hypot(dx, dy);
    if (group.length === 1 || size / Math.max(dist, 1e-9) < theta) {
      const r2 = dx * dx + dy * dy + 0.1; // 軟化
      const s = group.length / (r2 * Math.sqrt(r2));
      return [s * dx, s * dy];
    }
    const quads: [number, number][][] = [[], [], [], []];
    for (const p of group) quads[(p[1] >= cy ? 2 : 0) + (p[0] >= cx ? 1 : 0)].push(p);
    let fx = 0;
    let fy = 0;
    for (const q of quads) {
      const [gx, gy] = rec(q, size / 2);
      fx += gx;
      fy += gy;
    }
    return [fx, fy];
  };
  const xs = particles.map((p) => p[0]);
  const ys = particles.map((p) => p[1]);
  const size = Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys), 1e-9);
  return rec(particles, size);
}
```

```cpp
#include <algorithm>
#include <cmath>
#include <functional>
#include <utility>
#include <vector>
using namespace std;

pair<double, double> barnesHutForce(const vector<pair<double, double>>& particles,
                                    pair<double, double> target, double theta) {
    function<pair<double, double>(const vector<pair<double, double>>&, double)> rec =
        [&](const vector<pair<double, double>>& group, double size) -> pair<double, double> {
            if (group.empty()) return {0.0, 0.0};
            double cx = 0, cy = 0;
            for (auto& p : group) { cx += p.first; cy += p.second; }
            cx /= (double)group.size();  // 重心(質量は全て1)
            cy /= (double)group.size();
            double dx = cx - target.first, dy = cy - target.second;
            double dist = hypot(dx, dy);
            if (group.size() == 1 || size / max(dist, 1e-9) < theta) {
                double r2 = dx * dx + dy * dy + 0.1;  // 軟化
                double s = (double)group.size() / (r2 * sqrt(r2));
                return {s * dx, s * dy};
            }
            vector<pair<double, double>> quads[4];
            for (auto& p : group) {
                quads[(p.second >= cy ? 2 : 0) + (p.first >= cx ? 1 : 0)].push_back(p);
            }
            double fx = 0, fy = 0;
            for (auto& q : quads) {
                auto g = rec(q, size / 2.0);
                fx += g.first;
                fy += g.second;
            }
            return {fx, fy};
        };
    double minX = particles[0].first, maxX = particles[0].first;
    double minY = particles[0].second, maxY = particles[0].second;
    for (auto& p : particles) {
        minX = min(minX, p.first); maxX = max(maxX, p.first);
        minY = min(minY, p.second); maxY = max(maxY, p.second);
    }
    double size = max({maxX - minX, maxY - minY, 1e-9});
    return rec(particles, size);
}
```

```rust
fn barnes_hut_force(particles: &[(f64, f64)], target: (f64, f64), theta: f64) -> (f64, f64) {
    fn rec(group: &[(f64, f64)], target: (f64, f64), theta: f64, size: f64) -> (f64, f64) {
        if group.is_empty() {
            return (0.0, 0.0);
        }
        let cx = group.iter().map(|p| p.0).sum::<f64>() / group.len() as f64; // 重心
        let cy = group.iter().map(|p| p.1).sum::<f64>() / group.len() as f64;
        let (dx, dy) = (cx - target.0, cy - target.1);
        let dist = dx.hypot(dy);
        if group.len() == 1 || size / dist.max(1e-9) < theta {
            let r2 = dx * dx + dy * dy + 0.1; // 軟化
            let s = group.len() as f64 / (r2 * r2.sqrt());
            return (s * dx, s * dy);
        }
        let mut quads: [Vec<(f64, f64)>; 4] = Default::default();
        for &p in group {
            quads[(if p.1 >= cy { 2 } else { 0 }) + (if p.0 >= cx { 1 } else { 0 })].push(p);
        }
        let (mut fx, mut fy) = (0.0, 0.0);
        for q in &quads {
            let (gx, gy) = rec(q, target, theta, size / 2.0);
            fx += gx;
            fy += gy;
        }
        (fx, fy)
    }
    let size = particles.iter().map(|p| p.0).fold(f64::MIN, f64::max)
        - particles.iter().map(|p| p.0).fold(f64::MAX, f64::min);
    let size_y = particles.iter().map(|p| p.1).fold(f64::MIN, f64::max)
        - particles.iter().map(|p| p.1).fold(f64::MAX, f64::min);
    rec(particles, target, theta, size.max(size_y).max(1e-9))
}
```

```csharp
using System;
using System.Collections.Generic;

static (double, double) BarnesHutForce(List<(double, double)> particles,
                                       (double, double) target, double theta)
{
    (double, double) Rec(List<(double, double)> group, double size)
    {
        if (group.Count == 0) return (0.0, 0.0);
        double cx = 0, cy = 0;
        foreach (var p in group) { cx += p.Item1; cy += p.Item2; }
        cx /= group.Count; // 重心(質量は全て1)
        cy /= group.Count;
        double dx = cx - target.Item1, dy = cy - target.Item2;
        double dist = Math.Sqrt(dx * dx + dy * dy);
        if (group.Count == 1 || size / Math.Max(dist, 1e-9) < theta)
        {
            double r2 = dx * dx + dy * dy + 0.1; // 軟化
            double s = group.Count / (r2 * Math.Sqrt(r2));
            return (s * dx, s * dy);
        }
        var quads = new List<(double, double)>[4];
        for (int i = 0; i < 4; i++) quads[i] = new List<(double, double)>();
        foreach (var p in group)
        {
            quads[(p.Item2 >= cy ? 2 : 0) + (p.Item1 >= cx ? 1 : 0)].Add(p);
        }
        double fx = 0, fy = 0;
        foreach (var q in quads)
        {
            var g = Rec(q, size / 2.0);
            fx += g.Item1;
            fy += g.Item2;
        }
        return (fx, fy);
    }
    double minX = double.MaxValue, maxX = double.MinValue;
    double minY = double.MaxValue, maxY = double.MinValue;
    foreach (var p in particles)
    {
        minX = Math.Min(minX, p.Item1); maxX = Math.Max(maxX, p.Item1);
        minY = Math.Min(minY, p.Item2); maxY = Math.Max(maxY, p.Item2);
    }
    double size = Math.Max(Math.Max(maxX - minX, maxY - minY), 1e-9);
    return Rec(particles, size);
}
```
