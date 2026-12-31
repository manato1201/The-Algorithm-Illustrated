---
name: つぶしと伸ばし(体積を保つ)
category: CG・3Dレンダリング
subcategory: アニメーション
complexity: "1 コマが O(1)"
summary: 縦に伸びた分だけ横を縮めて体積を一定に保ち、はずむ球にやわらかさと勢いを出す。
---

## 概要

アニメの原則の 1 つ目として、1930 年代から使われてきた。硬い球がただ上下するより、当たる瞬間につぶれ、落ちるときに伸びると、生きているように見える。伸ばすだけでは大きくなったように見えるので、かならず「縦 × 横 × 奥行き」が変わらないようにする。

## 仕組み

1. 速さから、縦の伸び s を決める
2. 横と奥行きを 1 ÷ √s にする
3. 地面に当たったら、s を 1 より小さくする

## 特性・トレードオフ

- **体積**: s × (1/√s) × (1/√s) = 1
- **加減**: 重い物は小さく、やわらかい物は大きく

## 実装例

`bounce(40,0.12)` の結果は `[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1]`(図と同じ入力)。

```python
import math

def bounce(steps: int, dt: float) -> list[float]:
    y = 5.0
    v = 0.0
    press = 0.0
    out: list[float] = []
    for t in range(steps):
        v -= 9 * dt
        y += v * dt
        if y < 0.6 and v < 0:
            y = 0.6
            press = min(0.45, abs(v) * 0.07)
            v = -v * 0.85
        s = 1 - press if press > 0.02 else 1 + min(0.5, abs(v) * 0.05)
        press *= 0.3
        w = 1 / math.sqrt(s)
        out.append(s * w * w)
    return out
```

```typescript
function bounce(steps: number, dt: number): number[] {
  let y = 5.0;
  let v = 0.0;
  let press = 0.0;
  const out: number[] = [];
  for (let t = 0; t < steps; t++) {
    v -= 9 * dt;
    y += v * dt;
    if (y < 0.6 && v < 0) {
      y = 0.6;
      press = Math.min(0.45, Math.abs(v) * 0.07);
      v = -v * 0.85;
    }
    const s = press > 0.02 ? 1 - press : 1 + Math.min(0.5, Math.abs(v) * 0.05);
    press *= 0.3;
    const w = 1 / Math.sqrt(s);
    out.push(s * w * w);
  }
  return out;
}
```

```cpp
#include <algorithm>
#include <cmath>
#include <vector>

std::vector<double> bounce(int steps, double dt) {
    double y = 5.0;
    double v = 0.0;
    double press = 0.0;
    std::vector<double> out;
    for (int t = 0; t < steps; t++) {
        v -= 9 * dt;
        y += v * dt;
        if (y < 0.6 && v < 0) {
            y = 0.6;
            press = std::min(0.45, std::abs(v) * 0.07);
            v = -v * 0.85;
        }
        double s = press > 0.02 ? 1 - press : 1 + std::min(0.5, std::abs(v) * 0.05);
        press *= 0.3;
        double w = 1 / std::sqrt(s);
        out.push_back(s * w * w);
    }
    return out;
}
```

```rust
fn bounce(steps: i32, dt: f64) -> Vec<f64> {
    let mut y: f64 = 5.0;
    let mut v: f64 = 0.0;
    let mut press: f64 = 0.0;
    let mut out: Vec<f64> = vec![];
    for t in 0..steps {
        v -= 9.0 * dt;
        y += v * dt;
        if y < 0.6 && v < 0.0 {
            y = 0.6;
            press = 0.45_f64.min(v.abs() * 0.07);
            v = -v * 0.85;
        }
        let s = if press > 0.02 { 1.0 - press } else { 1.0 + 0.5_f64.min(v.abs() * 0.05) };
        press *= 0.3;
        let w = 1.0 / s.sqrt();
        out.push(s * w * w);
    }
    out
}
```

```csharp
static List<double> Bounce(int steps, double dt)
{
    double y = 5.0;
    double v = 0.0;
    double press = 0.0;
    var @out = new List<double>();
    for (int t = 0; t < steps; t++)
    {
        v -= 9 * dt;
        y += v * dt;
        if (y < 0.6 && v < 0)
        {
            y = 0.6;
            press = Math.Min(0.45, Math.Abs(v) * 0.07);
            v = -v * 0.85;
        }
        double s = press > 0.02 ? 1 - press : 1 + Math.Min(0.5, Math.Abs(v) * 0.05);
        press *= 0.3;
        double w = 1 / Math.Sqrt(s);
        @out.Add(s * w * w);
    }
    return @out;
}
```
