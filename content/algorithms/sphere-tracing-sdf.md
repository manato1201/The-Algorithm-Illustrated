---
name: スフィアトレーシング(距離関数の描画)
category: CG・3Dレンダリング
subcategory: 可視性・最適化
complexity: "1 本が O(歩数)"
summary: 「いちばん近い物までの距離」だけ進むことをくり返し、三角形を使わずに、式で書いた形へ光線を当てる。
---

## 概要

1996 年、ハートは、形を三角形にせず「点から面までの距離」の式で表せば、光線を安全に大きく進められると示した。距離の分だけ進む限り、決して物を突き抜けない。2 つの形をなめらかにつなぐ、無限にくり返すなどの遊びが式 1 つでできるので、短いプログラムで絵を描く人たちに広まった。

## 仕組み

1. いまの点から、いちばん近い面までの距離 d を求める
2. 光線の向きへ d だけ進む
3. d がとても小さくなれば当たり。遠くへ行けば外れ

## 特性・トレードオフ

- **計算量**: 広い所は大きく、面の近くは小さく進む
- **弱点**: 面すれすれを通る光線は、歩数が増える

## 実装例

`sphereTrace([0.5,1],[0.94,0.342],30)` の結果は `[5.8088,2.9315]`(図と同じ入力)。

```python
import math

def sphere_trace(start: list[float], dir: list[float], most: int) -> list[float]:
    x = start[0]
    y = start[1]
    for i in range(most):
        a = math.hypot(x - 7, y - 4) - 1.6
        b = math.hypot(x - 4.2, y - 0.4) - 0.9
        d = min(a, b)
        if d < 0.001:
            break
        x += dir[0] * d
        y += dir[1] * d
    return [x, y]
```

```typescript
function sphereTrace(start: number[], dir: number[], most: number): number[] {
  let x = start[0];
  let y = start[1];
  for (let i = 0; i < most; i++) {
    const a = Math.hypot(x - 7, y - 4) - 1.6;
    const b = Math.hypot(x - 4.2, y - 0.4) - 0.9;
    const d = Math.min(a, b);
    if (d < 0.001) {
      break;
    }
    x += dir[0] * d;
    y += dir[1] * d;
  }
  return [x, y];
}
```

```cpp
#include <algorithm>
#include <cmath>
#include <vector>

std::vector<double> sphereTrace(const std::vector<double>& start, const std::vector<double>& dir, int most) {
    double x = start[0];
    double y = start[1];
    for (int i = 0; i < most; i++) {
        double a = std::hypot(x - 7, y - 4) - 1.6;
        double b = std::hypot(x - 4.2, y - 0.4) - 0.9;
        double d = std::min(a, b);
        if (d < 0.001) {
            break;
        }
        x += dir[0] * d;
        y += dir[1] * d;
    }
    return std::vector<double>{x, y};
}
```

```rust
fn sphere_trace(start: &[f64], dir: &[f64], most: i32) -> Vec<f64> {
    let mut x = start[0];
    let mut y = start[1];
    for i in 0..most {
        let a = (x - 7.0).hypot(y - 4.0) - 1.6;
        let b = (x - 4.2).hypot(y - 0.4) - 0.9;
        let d = a.min(b);
        if d < 0.001 {
            break;
        }
        x += dir[0] * d;
        y += dir[1] * d;
    }
    vec![x, y]
}
```

```csharp
static List<double> SphereTrace(List<double> start, List<double> dir, int most)
{
    double x = start[0];
    double y = start[1];
    for (int i = 0; i < most; i++)
    {
        double a = Math.Sqrt((x - 7) * (x - 7) + (y - 4) * (y - 4)) - 1.6;
        double b = Math.Sqrt((x - 4.2) * (x - 4.2) + (y - 0.4) * (y - 0.4)) - 0.9;
        double d = Math.Min(a, b);
        if (d < 0.001)
        {
            break;
        }
        x += dir[0] * d;
        y += dir[1] * d;
    }
    return new List<double> { x, y };
}
```
