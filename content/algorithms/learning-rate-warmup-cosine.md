---
name: ウォームアップと余弦減衰
category: 機械学習
subcategory: 最適化基礎
complexity: O(1)
summary: 学習率を、初めは少しずつ上げ、あとは余弦の形でなめらかに下げる。
---

## 概要

学習の初めは重みがでたらめなので、大きく動かすと壊れてしまう。終わりに近づくと、大きいままでは底の周りを行ったり来たりする。だから、上げてから下げる。大きな言語モデルの学習でも、ほぼこの形が使われている。

## 仕組み

1. 初めの w 回は、0 から最大まで直線で上げる
2. そのあとは (1 + cos) ÷ 2 の形で、最小まで下げる
3. 毎回、その学習率で重みを動かす

## 特性・トレードオフ

- **余弦の理由**: 初めと終わりがゆるやかで、途中で急に変わらない
- **仲間**: 段階的に下げる、直線で下げる、何度も上げ直す

## 実装例

`schedule(20,5)` の結果は `[0.18,0.36,0.54,0.72,0.9,0.8902,0.8611,0.8141,0.7511,0.675,0.5891,0.497,0.403,0.3109,0.225,0.1489,0.0859,0.0389,0.0098,0]`(図と同じ入力)。

```python
import math

def schedule(steps: int, warm: int) -> list[float]:
    out: list[float] = []
    x = 6.0
    for t in range(steps):
        rate = 0.9 * (t + 1) / warm if t < warm else 0.45 * (1 + math.cos(math.pi * (t - warm + 1) / (steps - warm)))
        out.append(rate)
        x -= rate * x * 0.5
    return out
```

```typescript
function schedule(steps: number, warm: number): number[] {
  const out: number[] = [];
  let x = 6.0;
  for (let t = 0; t < steps; t++) {
    const rate = t < warm ? 0.9 * (t + 1) / warm : 0.45 * (1 + Math.cos(Math.PI * (t - warm + 1) / (steps - warm)));
    out.push(rate);
    x -= rate * x * 0.5;
  }
  return out;
}
```

```cpp
#include <cmath>
#include <numbers>
#include <vector>

std::vector<double> schedule(int steps, int warm) {
    std::vector<double> out;
    double x = 6.0;
    for (int t = 0; t < steps; t++) {
        double rate = t < warm ? 0.9 * (t + 1) / warm : 0.45 * (1 + std::cos(std::numbers::pi * (t - warm + 1) / (steps - warm)));
        out.push_back(rate);
        x -= rate * x * 0.5;
    }
    return out;
}
```

```rust
fn schedule(steps: i32, warm: i32) -> Vec<f64> {
    let mut out: Vec<f64> = vec![];
    let mut x: f64 = 6.0;
    for t in 0..steps {
        let rate = if t < warm { 0.9 * (t + 1) as f64 / warm as f64 } else { 0.45 * (1.0 + (std::f64::consts::PI * (t - warm + 1) as f64 / (steps - warm) as f64).cos()) };
        out.push(rate);
        x -= rate * x * 0.5;
    }
    out
}
```

```csharp
static List<double> Schedule(int steps, int warm)
{
    var @out = new List<double>();
    double x = 6.0;
    for (int t = 0; t < steps; t++)
    {
        double rate = t < warm ? 0.9 * (t + 1) / warm : 0.45 * (1 + Math.Cos(Math.PI * (t - warm + 1) / (steps - warm)));
        @out.Add(rate);
        x -= rate * x * 0.5;
    }
    return @out;
}
```
