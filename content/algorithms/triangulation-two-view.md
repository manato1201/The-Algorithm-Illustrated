---
name: "2 台のカメラからの三角測量"
category: コンピュータビジョン
subcategory: ロバスト推定
complexity: O(1)
summary: "2 台のカメラから見えた向きの線を引き、いちばん近づく所を物の位置とする。"
---

## 概要

地図作りでは、2 か所から山の向きを測って位置を求めてきた。カメラでも同じだが、測った向きにはわずかな誤差があり、2 本の線はぴったりとは交わらない。そこで、線どうしが最も近づく点の真ん中を、位置の見積もりとする。

## 仕組み

1. それぞれのカメラから、見えた向きへ線を引く
2. 2 本の線が最も近づく場所を、連立方程式で求める
3. その真ん中を、物の位置とする

## 特性・トレードオフ

- **誤差**: カメラが近すぎると、奥行きの誤差が大きくなる
- **使いどころ**: 写真からの立体復元、距離を測るカメラ

## 実装例

`triangulate([0,6],[[53,124],[54,126],[52,125],[53,126],[54,124]])` の結果は `[3.0993,4.1434]`(図と同じ入力)。

```python
import math

def triangulate(cam: list[int], angle: list[list[int]]) -> list[float]:
    all: list[list[float]] = []
    for g in angle:
        # 向きを単位ベクトルにして、2 本の線の交点を求める
        a = g[0] * math.pi / 180
        b = g[1] * math.pi / 180
        ux = math.cos(a)
        uy = math.sin(a)
        vx = math.cos(b)
        vy = math.sin(b)
        t = (cam[1] - cam[0]) * vy / (ux * vy - uy * vx)
        all.append([cam[0] + t * ux, t * uy])
    x = 0.0
    y = 0.0
    for p in all:
        x += p[0] / len(all)
        y += p[1] / len(all)
    return [x, y]
```

```typescript
function triangulate(cam: number[], angle: number[][]): number[] {
  const all: number[][] = [];
  for (const g of angle) {
    // 向きを単位ベクトルにして、2 本の線の交点を求める
    const a = g[0] * Math.PI / 180;
    const b = g[1] * Math.PI / 180;
    const ux = Math.cos(a);
    const uy = Math.sin(a);
    const vx = Math.cos(b);
    const vy = Math.sin(b);
    const t = (cam[1] - cam[0]) * vy / (ux * vy - uy * vx);
    all.push([cam[0] + t * ux, t * uy]);
  }
  let x = 0.0;
  let y = 0.0;
  for (const p of all) {
    x += p[0] / all.length;
    y += p[1] / all.length;
  }
  return [x, y];
}
```

```cpp
#include <cmath>
#include <numbers>
#include <vector>

std::vector<double> triangulate(const std::vector<int>& cam, const std::vector<std::vector<int>>& angle) {
    std::vector<std::vector<double>> all;
    for (const std::vector<int>& g : angle) {
        // 向きを単位ベクトルにして、2 本の線の交点を求める
        double a = g[0] * std::numbers::pi / 180;
        double b = g[1] * std::numbers::pi / 180;
        double ux = std::cos(a);
        double uy = std::sin(a);
        double vx = std::cos(b);
        double vy = std::sin(b);
        double t = (cam[1] - cam[0]) * vy / (ux * vy - uy * vx);
        all.push_back(std::vector<double>{cam[0] + t * ux, t * uy});
    }
    double x = 0.0;
    double y = 0.0;
    for (const std::vector<double>& p : all) {
        x += p[0] / (int)all.size();
        y += p[1] / (int)all.size();
    }
    return std::vector<double>{x, y};
}
```

```rust
fn triangulate(cam: &[i32], angle: &[Vec<i32>]) -> Vec<f64> {
    let mut all: Vec<Vec<f64>> = vec![];
    for g in angle {
        // 向きを単位ベクトルにして、2 本の線の交点を求める
        let a = g[0] as f64 * std::f64::consts::PI / 180.0;
        let b = g[1] as f64 * std::f64::consts::PI / 180.0;
        let ux = a.cos();
        let uy = a.sin();
        let vx = b.cos();
        let vy = b.sin();
        let t = (cam[1] - cam[0]) as f64 * vy / (ux * vy - uy * vx);
        all.push(vec![cam[0] as f64 + t * ux, t * uy]);
    }
    let mut x: f64 = 0.0;
    let mut y: f64 = 0.0;
    for p in &all {
        x += p[0] / (all.len() as i32) as f64;
        y += p[1] / (all.len() as i32) as f64;
    }
    vec![x, y]
}
```

```csharp
static List<double> Triangulate(List<int> cam, List<List<int>> angle)
{
    var all = new List<List<double>>();
    foreach (List<int> g in angle)
    {
        // 向きを単位ベクトルにして、2 本の線の交点を求める
        double a = g[0] * Math.PI / 180;
        double b = g[1] * Math.PI / 180;
        double ux = Math.Cos(a);
        double uy = Math.Sin(a);
        double vx = Math.Cos(b);
        double vy = Math.Sin(b);
        double t = (cam[1] - cam[0]) * vy / (ux * vy - uy * vx);
        all.Add(new List<double> { cam[0] + t * ux, t * uy });
    }
    double x = 0.0;
    double y = 0.0;
    foreach (List<double> p in all)
    {
        x += p[0] / all.Count;
        y += p[1] / all.Count;
    }
    return new List<double> { x, y };
}
```
