---
name: フレネル反射(シュリックの近似)
category: CG・3Dレンダリング
subcategory: ライティング・シェーディング
complexity: "1 点が O(1)"
summary: 浅い角度で見るほど鏡のように反射する性質を、1 つの 5 乗の式でおおよそ表す。
---

## 概要

水面を真上から見ると底が見えるが、遠くの水面は空を映す。1820 年代にフレネルが光の波から導いた式は、平方根や割り算が多く重かった。1994 年、シュリックが、5 乗だけで形のよく似た曲線になる近似を示し、いまの画面の質感の計算では、ほぼ必ず使われている。

## 仕組み

1. 真正面の反射の割合 F0 を決める(水なら 0.02)
2. 見る角度の cos を求める
3. F0 + (1 − F0)(1 − cos)⁵ とする

## 特性・トレードオフ

- **ずれ**: 水の例では、浅い角度でいちばん大きく 6 ポイントほど
- **質感**: 金属は F0 が大きく、色も付く

## 実装例

`fresnel(1.33,18)` の結果は `0.0585`(図と同じ入力)。

```python
import math

def fresnel(index: float, steps: int) -> float:
    f0 = (index - 1) / (index + 1) * ((index - 1) / (index + 1))
    worst = 0.0
    for i in range(steps + 1):
        deg = 90 / steps * i
        a = deg * math.pi / 180
        c = math.cos(a)
        g = math.sqrt(index * index - math.sin(a) * math.sin(a))
        s = (c - g) / (c + g)
        p = (index * index * c - g) / (index * index * c + g)
        real = (s * s + p * p) / 2
        near = f0 + (1 - f0) * math.pow(1 - c, 5)
        worst = max(worst, abs(real - near))
    return worst
```

```typescript
function fresnel(index: number, steps: number): number {
  const f0 = (index - 1) / (index + 1) * ((index - 1) / (index + 1));
  let worst = 0.0;
  for (let i = 0; i <= steps; i++) {
    const deg = 90 / steps * i;
    const a = deg * Math.PI / 180;
    const c = Math.cos(a);
    const g = Math.sqrt(index * index - Math.sin(a) * Math.sin(a));
    const s = (c - g) / (c + g);
    const p = (index * index * c - g) / (index * index * c + g);
    const real = (s * s + p * p) / 2;
    const near = f0 + (1 - f0) * Math.pow(1 - c, 5);
    worst = Math.max(worst, Math.abs(real - near));
  }
  return worst;
}
```

```cpp
#include <algorithm>
#include <cmath>
#include <numbers>

double fresnel(double index, int steps) {
    double f0 = (index - 1) / (index + 1) * ((index - 1) / (index + 1));
    double worst = 0.0;
    for (int i = 0; i <= steps; i++) {
        double deg = (double)90 / steps * i;
        double a = deg * std::numbers::pi / 180;
        double c = std::cos(a);
        double g = std::sqrt(index * index - std::sin(a) * std::sin(a));
        double s = (c - g) / (c + g);
        double p = (index * index * c - g) / (index * index * c + g);
        double real = (s * s + p * p) / 2;
        double near_ = f0 + (1 - f0) * std::pow(1 - c, 5);
        worst = std::max(worst, std::abs(real - near_));
    }
    return worst;
}
```

```rust
fn fresnel(index: f64, steps: i32) -> f64 {
    let f0 = (index - 1.0) / (index + 1.0) * ((index - 1.0) / (index + 1.0));
    let mut worst: f64 = 0.0;
    for i in 0..=steps {
        let deg = 90.0 / steps as f64 * i as f64;
        let a = deg * std::f64::consts::PI / 180.0;
        let c = a.cos();
        let g = (index * index - a.sin() * a.sin()).sqrt();
        let s = (c - g) / (c + g);
        let p = (index * index * c - g) / (index * index * c + g);
        let real = (s * s + p * p) / 2.0;
        let near = f0 + (1.0 - f0) * (1.0 - c).powf(5.0);
        worst = worst.max((real - near).abs());
    }
    worst
}
```

```csharp
static double Fresnel(double index, int steps)
{
    double f0 = (index - 1) / (index + 1) * ((index - 1) / (index + 1));
    double worst = 0.0;
    for (int i = 0; i <= steps; i++)
    {
        double deg = (double)90 / steps * i;
        double a = deg * Math.PI / 180;
        double c = Math.Cos(a);
        double g = Math.Sqrt(index * index - Math.Sin(a) * Math.Sin(a));
        double s = (c - g) / (c + g);
        double p = (index * index * c - g) / (index * index * c + g);
        double real = (s * s + p * p) / 2;
        double near = f0 + (1 - f0) * Math.Pow(1 - c, 5);
        worst = Math.Max(worst, Math.Abs(real - near));
    }
    return worst;
}
```
