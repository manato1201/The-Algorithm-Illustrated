---
name: 慣性化ブレンド(動きの継ぎ目を消す)
category: CG・3Dレンダリング
subcategory: アニメーション
complexity: "1 関節につき O(1)"
summary: 動きを切り替えた瞬間のずれを覚え、新しい動きに足しながら、なめらかに 0 へ減らしていく。前の動きを計算し続けなくてよい。
---

## 概要

2 つの動きをまぜる方法では、切り替えの間ずっと両方の動きを計算しなければならない。2018 年、ゲーム「Gears of War」のボロは、切り替えの瞬間の「ずれ」と「速さの差」だけを覚え、5 次式で 0 に消していく方法を発表した。計算が半分になり、体の勢いも自然に保たれる。

## 仕組み

1. 切り替えの瞬間の、ずれ x0 と速さの差 v0 を測る
2. 決めた時間で、ずれ・速さ・加速度がどれも 0 になる 5 次式を作る
3. 新しい動き + 残りのずれ を出す
4. 時間が過ぎたら、新しい動きだけになる

## 特性・トレードオフ

- **長所**: いつ切り替えても、がくっとならない

## 実装例

`inertialize(1.2,0.6,20)` の結果は `[1.2,1.2732,1.3364,1.3821,1.4055,1.4038,1.3763,1.3239,1.2489,1.1548,1.0459,0.9268,0.8027,0.6785,0.5586,0.4469,0.3462,0.2581,0.1822,0.1165,0.0564]`(図と同じ入力)。

```python
import math

def inertialize(x0: float, v0: float, frames: int) -> list[float]:
    out: list[float] = []
    T = 0.5
    # x(0) = x0、x'(0) = v0、x''(0) = 0、終わりで全部 0 の 5 次式
    a = -(6 * x0 + 3 * v0 * T) / math.pow(T, 5)
    b = (15 * x0 + 8 * v0 * T) / math.pow(T, 4)
    c = -(10 * x0 + 6 * v0 * T) / math.pow(T, 3)
    for k in range(frames + 1):
        t = k * T / frames
        goal = math.sin(k * 0.15) * 0.4
        rest = a * math.pow(t, 5) + b * math.pow(t, 4) + c * math.pow(t, 3) + v0 * t + x0
        out.append(goal + rest)
    return out
```

```typescript
function inertialize(x0: number, v0: number, frames: number): number[] {
  const out: number[] = [];
  const T = 0.5;
  // x(0) = x0、x'(0) = v0、x''(0) = 0、終わりで全部 0 の 5 次式
  const a = -(6 * x0 + 3 * v0 * T) / Math.pow(T, 5);
  const b = (15 * x0 + 8 * v0 * T) / Math.pow(T, 4);
  const c = -(10 * x0 + 6 * v0 * T) / Math.pow(T, 3);
  for (let k = 0; k <= frames; k++) {
    const t = k * T / frames;
    const goal = Math.sin(k * 0.15) * 0.4;
    const rest = a * Math.pow(t, 5) + b * Math.pow(t, 4) + c * Math.pow(t, 3) + v0 * t + x0;
    out.push(goal + rest);
  }
  return out;
}
```

```cpp
#include <cmath>
#include <vector>

std::vector<double> inertialize(double x0, double v0, int frames) {
    std::vector<double> out;
    double T = 0.5;
    // x(0) = x0、x'(0) = v0、x''(0) = 0、終わりで全部 0 の 5 次式
    double a = -(6 * x0 + 3 * v0 * T) / std::pow(T, 5);
    double b = (15 * x0 + 8 * v0 * T) / std::pow(T, 4);
    double c = -(10 * x0 + 6 * v0 * T) / std::pow(T, 3);
    for (int k = 0; k <= frames; k++) {
        double t = k * T / frames;
        double goal = std::sin(k * 0.15) * 0.4;
        double rest = a * std::pow(t, 5) + b * std::pow(t, 4) + c * std::pow(t, 3) + v0 * t + x0;
        out.push_back(goal + rest);
    }
    return out;
}
```

```rust
fn inertialize(x0: f64, v0: f64, frames: i32) -> Vec<f64> {
    let mut out: Vec<f64> = vec![];
    let T = 0.5;
    // x(0) = x0、x'(0) = v0、x''(0) = 0、終わりで全部 0 の 5 次式
    let a = -(6.0 * x0 + 3.0 * v0 * T) / T.powf(5.0);
    let b = (15.0 * x0 + 8.0 * v0 * T) / T.powf(4.0);
    let c = -(10.0 * x0 + 6.0 * v0 * T) / T.powf(3.0);
    for k in 0..=frames {
        let t = k as f64 * T / frames as f64;
        let goal = (k as f64 * 0.15).sin() * 0.4;
        let rest = a * t.powf(5.0) + b * t.powf(4.0) + c * t.powf(3.0) + v0 * t + x0;
        out.push(goal + rest);
    }
    out
}
```

```csharp
static List<double> Inertialize(double x0, double v0, int frames)
{
    var @out = new List<double>();
    double T = 0.5;
    // x(0) = x0、x'(0) = v0、x''(0) = 0、終わりで全部 0 の 5 次式
    double a = -(6 * x0 + 3 * v0 * T) / Math.Pow(T, 5);
    double b = (15 * x0 + 8 * v0 * T) / Math.Pow(T, 4);
    double c = -(10 * x0 + 6 * v0 * T) / Math.Pow(T, 3);
    for (int k = 0; k <= frames; k++)
    {
        double t = k * T / frames;
        double goal = Math.Sin(k * 0.15) * 0.4;
        double rest = a * Math.Pow(t, 5) + b * Math.Pow(t, 4) + c * Math.Pow(t, 3) + v0 * t + x0;
        @out.Add(goal + rest);
    }
    return @out;
}
```
