---
name: グーローシェーディング
category: CG・3Dレンダリング
subcategory: ライティング・シェーディング
complexity: O(頂点 + 画素)
summary: 明るさを頂点でだけ計算し、面の中は混ぜるだけにして、角ばった形をなめらかに見せる。
---

## 概要

1971 年、グーローは、平らな面で作った立体の角を、面を増やさずになめらかに見せる方法を示した。頂点でだけ明るさを計算して中を混ぜるので、とても速い。ただし、面の真ん中に来るはずの光る点は消えてしまう。向きを混ぜて画素ごとに計算する方法が、のちに主流になった。

## 仕組み

1. 頂点の向きを、まわりの面の向きの平均にする
2. 頂点でだけ明るさを計算する
3. 面の中は、頂点の明るさを混ぜる

## 特性・トレードオフ

- **速さ**: 重い計算は頂点の数だけ
- **弱点**: 小さな光る点が、面の中に来ると消える

## 実装例

`gouraud(4,24,30)` の結果は `0.3683`(図と同じ入力)。

```python
import math

def gouraud(faces: int, steps: int, shine: int) -> float:
    # 折れ線の面。向きは頂点で -40 度から 40 度まで変わり、光も目も真上
    at: list[float] = []
    for i in range(faces + 1):
        at.append((i / faces * 80 - 40 + 10) * (math.pi / 180))
    worst = 0.0
    for k in range(steps + 1):
        pos = k / steps * faces
        i = min(faces - 1, math.floor(pos))
        t = pos - i
        a = math.pow(math.cos(at[i]), shine)
        b = math.pow(math.cos(at[i + 1]), shine)
        mix = a * (1 - t) + b * t
        real = math.pow(math.cos(at[i] * (1 - t) + at[i + 1] * t), shine)
        worst = max(worst, abs(mix - real))
    return worst
```

```typescript
function gouraud(faces: number, steps: number, shine: number): number {
  // 折れ線の面。向きは頂点で -40 度から 40 度まで変わり、光も目も真上
  const at: number[] = [];
  for (let i = 0; i <= faces; i++) {
    at.push((i / faces * 80 - 40 + 10) * (Math.PI / 180));
  }
  let worst = 0.0;
  for (let k = 0; k <= steps; k++) {
    const pos = k / steps * faces;
    const i = Math.min(faces - 1, Math.floor(pos));
    const t = pos - i;
    const a = Math.pow(Math.cos(at[i]), shine);
    const b = Math.pow(Math.cos(at[i + 1]), shine);
    const mix = a * (1 - t) + b * t;
    const real = Math.pow(Math.cos(at[i] * (1 - t) + at[i + 1] * t), shine);
    worst = Math.max(worst, Math.abs(mix - real));
  }
  return worst;
}
```

```cpp
#include <algorithm>
#include <cmath>
#include <numbers>
#include <vector>

double gouraud(int faces, int steps, int shine) {
    // 折れ線の面。向きは頂点で -40 度から 40 度まで変わり、光も目も真上
    std::vector<double> at;
    for (int i = 0; i <= faces; i++) {
        at.push_back(((double)i / faces * 80 - 40 + 10) * (std::numbers::pi / 180));
    }
    double worst = 0.0;
    for (int k = 0; k <= steps; k++) {
        double pos = (double)k / steps * faces;
        int i = std::min(faces - 1, (int)std::floor(pos));
        double t = pos - i;
        double a = std::pow(std::cos(at[i]), shine);
        double b = std::pow(std::cos(at[i + 1]), shine);
        double mix = a * (1 - t) + b * t;
        double real = std::pow(std::cos(at[i] * (1 - t) + at[i + 1] * t), shine);
        worst = std::max(worst, std::abs(mix - real));
    }
    return worst;
}
```

```rust
fn gouraud(faces: i32, steps: i32, shine: i32) -> f64 {
    // 折れ線の面。向きは頂点で -40 度から 40 度まで変わり、光も目も真上
    let mut at: Vec<f64> = vec![];
    for i in 0..=faces {
        at.push((i as f64 / faces as f64 * 80.0 - 40.0 + 10.0) * (std::f64::consts::PI / 180.0));
    }
    let mut worst: f64 = 0.0;
    for k in 0..=steps {
        let pos = k as f64 / steps as f64 * faces as f64;
        let mut i = (faces - 1).min(pos.floor() as i32);
        let t = pos - i as f64;
        let a = at[i as usize].cos().powf(shine as f64);
        let b = at[(i + 1) as usize].cos().powf(shine as f64);
        let mix = a * (1.0 - t) + b * t;
        let real = (at[i as usize] * (1.0 - t) + at[(i + 1) as usize] * t).cos().powf(shine as f64);
        worst = worst.max((mix - real).abs());
    }
    worst
}
```

```csharp
static double Gouraud(int faces, int steps, int shine)
{
    // 折れ線の面。向きは頂点で -40 度から 40 度まで変わり、光も目も真上
    var at = new List<double>();
    for (int i = 0; i <= faces; i++)
    {
        at.Add(((double)i / faces * 80 - 40 + 10) * (Math.PI / 180));
    }
    double worst = 0.0;
    for (int k = 0; k <= steps; k++)
    {
        double pos = (double)k / steps * faces;
        int i = Math.Min(faces - 1, (int)Math.Floor(pos));
        double t = pos - i;
        double a = Math.Pow(Math.Cos(at[i]), shine);
        double b = Math.Pow(Math.Cos(at[i + 1]), shine);
        double mix = a * (1 - t) + b * t;
        double real = Math.Pow(Math.Cos(at[i] * (1 - t) + at[i + 1] * t), shine);
        worst = Math.Max(worst, Math.Abs(mix - real));
    }
    return worst;
}
```
