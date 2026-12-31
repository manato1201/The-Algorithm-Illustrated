---
name: 大洪水法
category: 最適化・確率的手法
subcategory: 局所探索
complexity: O(回数)
summary: 水位を少しずつ上げながら、水につからない場所なら上りでも下りでも歩いてよいことにして、高い所を探す。
---

## 概要

焼きなましでは、温度と確率の決め方に悩む。1993 年、ドゥエックは、確率を使わずに「水位」1 つだけで同じ働きをする方法を考えた。雨が降り続ける地形を、靴をぬらさないように歩く人を思いうかべるとよい。最後は、どこかの山の頂上に追い上げられる。

## 仕組み

1. でたらめな所から始め、水位を低くしておく
2. 近くの場所へ、水の上なら必ず動く
3. 動くたびに、水位を少し上げる
4. 動けなくなったら終わり

## 特性・トレードオフ

- **決めること**: 水位を上げる速さだけ。遅いほど良い答えになりやすい
- **焼きなましとの違い**: 下りてよいかどうかを、くじで決めない

## 実装例

`deluge(1.2,260,0.021,13)` の結果は `3.6702`(図と同じ入力)。

```python
import math

def deluge(start: float, steps: int, rain: float, seed: int) -> float:
    x = start
    s = seed
    water = -2.2
    best = -9.0
    for t in range(1, steps + 1):
        s = s * 16807 % 2147483647
        y = max(0, min(10, x + (s / 2147483647 - 0.5) * 2.2))
        h = math.sin(y * 2.1) * 1.3 + 2.4 * math.exp(-(y - 7) * (y - 7) / 5)
        if h > water:
            x = y
            water += rain
            best = max(best, h)
    return best
```

```typescript
function deluge(start: number, steps: number, rain: number, seed: number): number {
  let x = start;
  let s = seed;
  let water = -2.2;
  let best = -9.0;
  for (let t = 1; t <= steps; t++) {
    s = (s * 16807) % 2147483647;
    const y = Math.max(0, Math.min(10, x + (s / 2147483647 - 0.5) * 2.2));
    const h = Math.sin(y * 2.1) * 1.3 + 2.4 * Math.exp(-(y - 7) * (y - 7) / 5);
    if (h > water) {
      x = y;
      water += rain;
      best = Math.max(best, h);
    }
  }
  return best;
}
```

```cpp
#include <algorithm>
#include <cmath>

double deluge(double start, long long steps, double rain, long long seed) {
    double x = start;
    long long s = seed;
    double water = -2.2;
    double best = -9.0;
    for (long long t = 1; t <= steps; t++) {
        s = s * 16807 % 2147483647;
        double y = std::max<double>(0.0, std::min<double>(10.0, x + (s / 2147483647.0 - 0.5) * 2.2));
        double h = std::sin(y * 2.1) * 1.3 + 2.4 * std::exp(-(y - 7) * (y - 7) / 5);
        if (h > water) {
            x = y;
            water += rain;
            best = std::max<double>(best, h);
        }
    }
    return best;
}
```

```rust
fn deluge(start: f64, steps: i64, rain: f64, seed: i64) -> f64 {
    let mut x = start;
    let mut s = seed;
    let mut water: f64 = -2.2;
    let mut best: f64 = -9.0;
    for t in 1..=steps {
        s = s * 16807 % 2147483647;
        let y = 0.0_f64.max(10.0_f64.min(x + (s as f64 / 2147483647.0 - 0.5) * 2.2));
        let h = (y * 2.1).sin() * 1.3 + 2.4 * (-(y - 7.0) * (y - 7.0) / 5.0).exp();
        if h > water {
            x = y;
            water += rain;
            best = best.max(h);
        }
    }
    best
}
```

```csharp
static double Deluge(double start, long steps, double rain, long seed)
{
    double x = start;
    long s = seed;
    double water = -2.2;
    double best = -9.0;
    for (long t = 1; t <= steps; t++)
    {
        s = s * 16807 % 2147483647;
        double y = Math.Max(0.0, Math.Min(10.0, x + (s / 2147483647.0 - 0.5) * 2.2));
        double h = Math.Sin(y * 2.1) * 1.3 + 2.4 * Math.Exp(-(y - 7) * (y - 7) / 5);
        if (h > water)
        {
            x = y;
            water += rain;
            best = Math.Max(best, h);
        }
    }
    return best;
}
```
