---
name: ランダムサーチ(つまみをでたらめに試す)
category: 最適化・確率的手法
subcategory: 進化的・確率的手法
complexity: 試した回数
summary: 調整するつまみが多いとき、格子に並べるより、でたらめに選んで試す方が、大事なつまみをたくさんの値で試せる。
---

## 概要

機械学習では、学び方の速さなどのつまみを何通りも試す。格子に並べて 9 回試しても、1 つのつまみについては 3 つの値しか試せない。2012 年、バーグストラとベンジオは、効くつまみは少しだけなので、でたらめに選べば、同じ 9 回でも 9 つの違う値を試せて、ずっと良い結果になることを示した。

## 仕組み

1. それぞれのつまみの値を、範囲からくじで決める
2. 試して、良さを測る
3. いちばん良い組を覚える
4. 回数だけくり返す

## 特性・トレードオフ

- **次の段**: 良さそうな所を重点的に試すベイズ最適化

## 実装例

`randomSearch(9,12)` の結果は `[0.392,0.828]`(図と同じ入力)。

```python
import math

def random_search(times: int, seed: int) -> list[float]:
    s = seed
    best_grid = -9.0
    best_rand = -9.0
    for k in range(times):
        # 格子は 1/6・1/2・5/6 の 3 × 3
        gx = (k % 3 * 2 + 1) / 6
        gy = (k // 3 * 2 + 1) / 6
        s = s * 16807 % 2147483647 * 16807 % 2147483647
        x = s % 1000 / 1000
        s = s * 16807 % 2147483647 * 16807 % 2147483647
        y = s % 1000 / 1000
        a = math.exp(-math.pow(gx - 0.68, 2) / 0.02) + 0.1 * gy
        b = math.exp(-math.pow(x - 0.68, 2) / 0.02) + 0.1 * y
        best_grid = max(best_grid, a)
        best_rand = max(best_rand, b)
    return [best_grid, best_rand]
```

```typescript
function randomSearch(times: number, seed: number): number[] {
  let s = seed;
  let bestGrid = -9.0;
  let bestRand = -9.0;
  for (let k = 0; k < times; k++) {
    // 格子は 1/6・1/2・5/6 の 3 × 3
    const gx = (k % 3 * 2 + 1) / 6;
    const gy = (Math.floor(k / 3) * 2 + 1) / 6;
    s = ((s * 16807) % 2147483647 * 16807) % 2147483647;
    const x = s % 1000 / 1000;
    s = ((s * 16807) % 2147483647 * 16807) % 2147483647;
    const y = s % 1000 / 1000;
    const a = Math.exp(-Math.pow(gx - 0.68, 2) / 0.02) + 0.1 * gy;
    const b = Math.exp(-Math.pow(x - 0.68, 2) / 0.02) + 0.1 * y;
    bestGrid = Math.max(bestGrid, a);
    bestRand = Math.max(bestRand, b);
  }
  return [bestGrid, bestRand];
}
```

```cpp
#include <algorithm>
#include <cmath>
#include <vector>

std::vector<double> randomSearch(long long times, long long seed) {
    long long s = seed;
    double bestGrid = -9.0;
    double bestRand = -9.0;
    for (long long k = 0; k < times; k++) {
        // 格子は 1/6・1/2・5/6 の 3 × 3
        double gx = (k % 3 * 2 + 1) / 6.0;
        double gy = (k / 3 * 2 + 1) / 6.0;
        s = s * 16807 % 2147483647 * 16807 % 2147483647;
        double x = s % 1000 / 1000.0;
        s = s * 16807 % 2147483647 * 16807 % 2147483647;
        double y = s % 1000 / 1000.0;
        double a = std::exp(-std::pow(gx - 0.68, 2) / 0.02) + 0.1 * gy;
        double b = std::exp(-std::pow(x - 0.68, 2) / 0.02) + 0.1 * y;
        bestGrid = std::max<double>(bestGrid, a);
        bestRand = std::max<double>(bestRand, b);
    }
    return std::vector<double>{bestGrid, bestRand};
}
```

```rust
fn random_search(times: i64, seed: i64) -> Vec<f64> {
    let mut s = seed;
    let mut best_grid: f64 = -9.0;
    let mut best_rand: f64 = -9.0;
    for k in 0..times {
        // 格子は 1/6・1/2・5/6 の 3 × 3
        let gx = (k % 3 * 2 + 1) as f64 / 6.0;
        let gy = (k / 3 * 2 + 1) as f64 / 6.0;
        s = s * 16807 % 2147483647 * 16807 % 2147483647;
        let x = (s % 1000) as f64 / 1000.0;
        s = s * 16807 % 2147483647 * 16807 % 2147483647;
        let y = (s % 1000) as f64 / 1000.0;
        let a = (-(gx - 0.68).powf(2.0) / 0.02).exp() + 0.1 * gy;
        let b = (-(x - 0.68).powf(2.0) / 0.02).exp() + 0.1 * y;
        best_grid = best_grid.max(a);
        best_rand = best_rand.max(b);
    }
    vec![best_grid, best_rand]
}
```

```csharp
static List<double> RandomSearch(long times, long seed)
{
    long s = seed;
    double bestGrid = -9.0;
    double bestRand = -9.0;
    for (long k = 0; k < times; k++)
    {
        // 格子は 1/6・1/2・5/6 の 3 × 3
        double gx = (k % 3 * 2 + 1) / 6.0;
        double gy = (k / 3 * 2 + 1) / 6.0;
        s = s * 16807 % 2147483647 * 16807 % 2147483647;
        double x = s % 1000 / 1000.0;
        s = s * 16807 % 2147483647 * 16807 % 2147483647;
        double y = s % 1000 / 1000.0;
        double a = Math.Exp(-Math.Pow(gx - 0.68, 2) / 0.02) + 0.1 * gy;
        double b = Math.Exp(-Math.Pow(x - 0.68, 2) / 0.02) + 0.1 * y;
        bestGrid = Math.Max(bestGrid, a);
        bestRand = Math.Max(bestRand, b);
    }
    return new List<double> { bestGrid, bestRand };
}
```
