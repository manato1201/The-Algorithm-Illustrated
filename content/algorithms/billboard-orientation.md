---
name: ビルボード(いつもこちらを向く板)
category: CG・3Dレンダリング
subcategory: 可視性・最適化
complexity: "1 枚が O(1)"
summary: 目の向きに合わせて板を回し、1 枚の絵だけで、遠くの木や煙を立体のように見せる。
---

## 概要

木を 1 本、葉まで作ると何万枚もの面になる。遠くにあれば、絵を貼った板で十分だ。ただし、横から見ると薄い板だとばれるので、いつも正面を向かせる。1990 年代初めの射撃ゲームの敵は、すべてこの板だった。いまも、煙・火花・遠くの森で使われ続けている。

## 仕組み

1. 板から目への向きを求める
2. その向きに垂直な横の向きを作る
3. 中心 ± 横の向き × 幅の半分 を、板の両端にする

## 特性・トレードオフ

- **木の場合**: 縦の軸は立てたまま、横だけ回す
- **弱点**: 真上から見ると、薄さがばれる

## 実装例

`billboard([[2,6],[5,7],[8,6],[5,4]],14)` の結果は `[0,0,0,0]`(図と同じ入力)。

```python
import math

def billboard(at: list[list[int]], steps: int) -> list[float]:
    worst: list[float] = []
    for t in range(steps + 1):
        a = math.pi * 2 * t / steps
        ex = 5 + 4.6 * math.cos(a)
        ey = 5 + 4.6 * math.sin(a)
        worst = []
        for x, y in at:
            d = math.hypot(ex - x, ey - y)
            fx = (ex - x) / d
            fy = (ey - y) / d
            # 横の向きは、目への向きを 90 度回したもの
            rx = -fy
            ry = fx
            worst.append(rx * fx + ry * fy)
    return worst
```

```typescript
function billboard(at: number[][], steps: number): number[] {
  let worst: number[] = [];
  for (let t = 0; t <= steps; t++) {
    const a = Math.PI * 2 * t / steps;
    const ex = 5 + 4.6 * Math.cos(a);
    const ey = 5 + 4.6 * Math.sin(a);
    worst = [];
    for (const [x, y] of at) {
      const d = Math.hypot(ex - x, ey - y);
      const fx = (ex - x) / d;
      const fy = (ey - y) / d;
      // 横の向きは、目への向きを 90 度回したもの
      const rx = -fy;
      const ry = fx;
      worst.push(rx * fx + ry * fy);
    }
  }
  return worst;
}
```

```cpp
#include <cmath>
#include <numbers>
#include <vector>

std::vector<double> billboard(const std::vector<std::vector<int>>& at, int steps) {
    std::vector<double> worst;
    for (int t = 0; t <= steps; t++) {
        double a = std::numbers::pi * 2 * t / steps;
        double ex = 5 + 4.6 * std::cos(a);
        double ey = 5 + 4.6 * std::sin(a);
        worst = std::vector<double>{};
        for (const auto& item : at) {
            int x = item[0], y = item[1];
            double d = std::hypot(ex - x, ey - y);
            double fx = (ex - x) / d;
            double fy = (ey - y) / d;
            // 横の向きは、目への向きを 90 度回したもの
            double rx = -fy;
            double ry = fx;
            worst.push_back(rx * fx + ry * fy);
        }
    }
    return worst;
}
```

```rust
fn billboard(at: &[Vec<i32>], steps: i32) -> Vec<f64> {
    let mut worst: Vec<f64> = vec![];
    for t in 0..=steps {
        let a = std::f64::consts::PI * 2.0 * t as f64 / steps as f64;
        let ex = 5.0 + 4.6 * a.cos();
        let ey = 5.0 + 4.6 * a.sin();
        worst = vec![];
        for item in at {
            let (x, y) = (item[0], item[1]);
            let d = (ex - x as f64).hypot(ey - y as f64);
            let fx = (ex - x as f64) / d;
            let fy = (ey - y as f64) / d;
            // 横の向きは、目への向きを 90 度回したもの
            let rx = -fy;
            let ry = fx;
            worst.push(rx * fx + ry * fy);
        }
    }
    worst
}
```

```csharp
static List<double> Billboard(List<List<int>> at, int steps)
{
    var worst = new List<double>();
    for (int t = 0; t <= steps; t++)
    {
        double a = Math.PI * 2 * t / steps;
        double ex = 5 + 4.6 * Math.Cos(a);
        double ey = 5 + 4.6 * Math.Sin(a);
        worst = new List<double>();
        foreach (var item in at)
        {
            int x = item[0], y = item[1];
            double d = Math.Sqrt((ex - x) * (ex - x) + (ey - y) * (ey - y));
            double fx = (ex - x) / d;
            double fy = (ey - y) / d;
            // 横の向きは、目への向きを 90 度回したもの
            double rx = -fy;
            double ry = fx;
            worst.Add(rx * fx + ry * fy);
        }
    }
    return worst;
}
```
