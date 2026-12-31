---
name: 円と円の交点
category: 計算幾何
subcategory: 凸包・多角形
complexity: O(1)
summary: "2 つの円が交わる点を、中心を結ぶ線の上の 1 点と、そこから横へ出る長さの 2 つで求める。"
---

## 概要

2 つの式をそのまま連立させると、長い 2 次方程式になり、縦の線のときの場合分けも増える。中心どうしを結ぶ線を基準にすれば、直角三角形が 2 つできて、三平方の定理だけで済む。電波の強さから場所を割り出すときなど、「ここからの距離」が 2 つあるときの基本の計算。

## 仕組み

1. 中心の間の距離 d を測る
2. 離れすぎ、または片方が中に入っていれば、交点はない
3. a = (d² + r² − s²) ÷ 2d だけ、線の上を進む
4. 横へ h = √(r² − a²) 出た 2 点が答え

## 特性・トレードオフ

- **ちょうど接するとき**: h が 0 になり、答えは 1 つ
- **3 つ目の円があると**: 2 つの答えのどちらかが決まる

## 実装例

`circles([[0,0,3],[4,1,2.4]])` の結果は `[[1.9628,2.2688],[2.7996,-1.0782]]`(図と同じ入力)。

```python
import math

def circles(c: list[list[float]]) -> list[list[float]]:
    x0 = c[0][0]
    y0 = c[0][1]
    r = c[0][2]
    x1 = c[1][0]
    y1 = c[1][1]
    s = c[1][2]
    dx = x1 - x0
    dy = y1 - y0
    d = math.hypot(dx, dy)
    a = (d * d + r * r - s * s) / (2 * d)
    mx = x0 + a * dx / d
    my = y0 + a * dy / d
    h = math.sqrt(r * r - a * a)
    out = [[mx - h * dy / d, my + h * dx / d], [mx + h * dy / d, my - h * dx / d]]
    return out
```

```typescript
function circles(c: number[][]): number[][] {
  const x0 = c[0][0];
  const y0 = c[0][1];
  const r = c[0][2];
  const x1 = c[1][0];
  const y1 = c[1][1];
  const s = c[1][2];
  const dx = x1 - x0;
  const dy = y1 - y0;
  const d = Math.hypot(dx, dy);
  const a = (d * d + r * r - s * s) / (2 * d);
  const mx = x0 + a * dx / d;
  const my = y0 + a * dy / d;
  const h = Math.sqrt(r * r - a * a);
  const out = [[mx - h * dy / d, my + h * dx / d], [mx + h * dy / d, my - h * dx / d]];
  return out;
}
```

```cpp
#include <cmath>
#include <vector>

std::vector<std::vector<double>> circles(const std::vector<std::vector<double>>& c) {
    double x0 = c[0][0];
    double y0_ = c[0][1];
    double r = c[0][2];
    double x1 = c[1][0];
    double y1_ = c[1][1];
    double s = c[1][2];
    double dx = x1 - x0;
    double dy = y1_ - y0_;
    double d = std::hypot(dx, dy);
    double a = (d * d + r * r - s * s) / (2 * d);
    double mx = x0 + a * dx / d;
    double my = y0_ + a * dy / d;
    double h = std::sqrt(r * r - a * a);
    std::vector<std::vector<double>> out = {std::vector<double>{mx - h * dy / d, my + h * dx / d}, std::vector<double>{mx + h * dy / d, my - h * dx / d}};
    return out;
}
```

```rust
fn circles(c: &[Vec<f64>]) -> Vec<Vec<f64>> {
    let x0 = c[0][0];
    let y0 = c[0][1];
    let r = c[0][2];
    let x1 = c[1][0];
    let y1 = c[1][1];
    let s = c[1][2];
    let dx = x1 - x0;
    let dy = y1 - y0;
    let d = dx.hypot(dy);
    let a = (d * d + r * r - s * s) / (2.0 * d);
    let mx = x0 + a * dx / d;
    let my = y0 + a * dy / d;
    let h = (r * r - a * a).sqrt();
    let out: Vec<Vec<f64>> = vec![vec![mx - h * dy / d, my + h * dx / d], vec![mx + h * dy / d, my - h * dx / d]];
    out
}
```

```csharp
static List<List<double>> Circles(List<List<double>> c)
{
    double x0 = c[0][0];
    double y0 = c[0][1];
    double r = c[0][2];
    double x1 = c[1][0];
    double y1 = c[1][1];
    double s = c[1][2];
    double dx = x1 - x0;
    double dy = y1 - y0;
    double d = Math.Sqrt(dx * dx + dy * dy);
    double a = (d * d + r * r - s * s) / (2 * d);
    double mx = x0 + a * dx / d;
    double my = y0 + a * dy / d;
    double h = Math.Sqrt(r * r - a * a);
    var @out = new List<List<double>> { new List<double> { mx - h * dy / d, my + h * dx / d }, new List<double> { mx + h * dy / d, my - h * dx / d } };
    return @out;
}
```
