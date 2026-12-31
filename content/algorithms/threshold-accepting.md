---
name: しきい値受理法
category: 最適化・確率的手法
subcategory: 局所探索
complexity: O(回数)
summary: 「少しくらい悪くなっても、この幅までなら動く」という決まりだけで、くじを使わずに浅い谷を抜ける。
---

## 概要

1990 年、ドゥエックとショイアーは、焼きなましの確率の計算は本当に要るのかと考え、悪くなる幅の上限だけを決めて、だんだん 0 へ狭めていく方法を試した。ずっと単純なのに、巡回セールスマン問題で同じくらい良い答えが出た。確率の計算がない分、速い。

## 仕組み

1. 許す幅を大きめに決める
2. 近くへ動いてみて、悪くなる分が幅より小さければ動く
3. 幅を少しずつ狭める
4. 0 になったら、良くなる動きだけになる

## 特性・トレードオフ

- **焼きなましとの違い**: 指数の計算も、くじも、受け入れの判断には使わない
- **仲間**: 大洪水法、遅延受理

## 実装例

`threshold(8.6,1.5,300,6)` の結果は `-2.2778`(図と同じ入力)。

```python
import math

def threshold(start: float, wide: float, steps: int, seed: int) -> float:
    x = start
    s = seed
    e = 0.09 * (x - 3) * (x - 3) - 1.1 * math.cos(x * 2.6 - 7.8) - 1.2
    best = e
    for t in range(1, steps + 1):
        room = wide * (1 - t / steps)
        s = s * 16807 % 2147483647
        y = max(0, min(10, x + (s / 2147483647 - 0.5) * 1.8))
        h = 0.09 * (y - 3) * (y - 3) - 1.1 * math.cos(y * 2.6 - 7.8) - 1.2
        if h - e < room:
            x = y
            e = h
        if e < best:
            best = e
    return best
```

```typescript
function threshold(start: number, wide: number, steps: number, seed: number): number {
  let x = start;
  let s = seed;
  let e = 0.09 * (x - 3) * (x - 3) - 1.1 * Math.cos(x * 2.6 - 7.8) - 1.2;
  let best = e;
  for (let t = 1; t <= steps; t++) {
    const room = wide * (1 - t / steps);
    s = (s * 16807) % 2147483647;
    const y = Math.max(0, Math.min(10, x + (s / 2147483647 - 0.5) * 1.8));
    const h = 0.09 * (y - 3) * (y - 3) - 1.1 * Math.cos(y * 2.6 - 7.8) - 1.2;
    if (h - e < room) {
      x = y;
      e = h;
    }
    if (e < best) {
      best = e;
    }
  }
  return best;
}
```

```cpp
#include <algorithm>
#include <cmath>

double threshold(double start, double wide, long long steps, long long seed) {
    double x = start;
    long long s = seed;
    double e = 0.09 * (x - 3) * (x - 3) - 1.1 * std::cos(x * 2.6 - 7.8) - 1.2;
    double best = e;
    for (long long t = 1; t <= steps; t++) {
        double room = wide * (1 - (double)t / steps);
        s = s * 16807 % 2147483647;
        double y = std::max<double>(0.0, std::min<double>(10.0, x + (s / 2147483647.0 - 0.5) * 1.8));
        double h = 0.09 * (y - 3) * (y - 3) - 1.1 * std::cos(y * 2.6 - 7.8) - 1.2;
        if (h - e < room) {
            x = y;
            e = h;
        }
        if (e < best) {
            best = e;
        }
    }
    return best;
}
```

```rust
fn threshold(start: f64, wide: f64, steps: i64, seed: i64) -> f64 {
    let mut x = start;
    let mut s = seed;
    let mut e = 0.09 * (x - 3.0) * (x - 3.0) - 1.1 * (x * 2.6 - 7.8).cos() - 1.2;
    let mut best = e;
    for t in 1..=steps {
        let room = wide * (1.0 - t as f64 / steps as f64);
        s = s * 16807 % 2147483647;
        let y = 0.0_f64.max(10.0_f64.min(x + (s as f64 / 2147483647.0 - 0.5) * 1.8));
        let h = 0.09 * (y - 3.0) * (y - 3.0) - 1.1 * (y * 2.6 - 7.8).cos() - 1.2;
        if h - e < room {
            x = y;
            e = h;
        }
        if e < best {
            best = e;
        }
    }
    best
}
```

```csharp
static double Threshold(double start, double wide, long steps, long seed)
{
    double x = start;
    long s = seed;
    double e = 0.09 * (x - 3) * (x - 3) - 1.1 * Math.Cos(x * 2.6 - 7.8) - 1.2;
    double best = e;
    for (long t = 1; t <= steps; t++)
    {
        double room = wide * (1 - (double)t / steps);
        s = s * 16807 % 2147483647;
        double y = Math.Max(0.0, Math.Min(10.0, x + (s / 2147483647.0 - 0.5) * 1.8));
        double h = 0.09 * (y - 3) * (y - 3) - 1.1 * Math.Cos(y * 2.6 - 7.8) - 1.2;
        if (h - e < room)
        {
            x = y;
            e = h;
        }
        if (e < best)
        {
            best = e;
        }
    }
    return best;
}
```
