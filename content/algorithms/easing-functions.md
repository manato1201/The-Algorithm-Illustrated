---
name: イージング関数
category: CG・3Dレンダリング
subcategory: アニメーション
complexity: "1 コマが O(1)"
summary: 時間の割合を曲線で引き直し、「ゆっくり始まり、ゆっくり止まる」動きを式 1 つで作る。
---

## 概要

一定の速さで動く物は、機械のように見える。1930 年代、アニメの会社の描き手たちは、始まりと終わりの絵を多めに描く「間」の付け方を原則としてまとめた。計算機では、0〜1 の時間を別の 0〜1 に変える関数を 1 つはさむだけで、同じ効果が出せる。

## 仕組み

1. 経過した割合 t(0〜1)を求める
2. 曲線で引き直した e(t) を計算する
3. 始まり + (終わり − 始まり) × e(t) に置く

## 特性・トレードオフ

- **ゆっくり始まる**: t³、ゆっくり止まる: 1 − (1 − t)³
- **両方**: 3t² − 2t³

## 実装例

`easing(16)` の結果は `[0,0.0112,0.043,0.0923,0.1563,0.2319,0.3164,0.4067,0.5,0.5933,0.6836,0.7681,0.8438,0.9077,0.957,0.9888,1]`(図と同じ入力)。

```python
import math

def easing(steps: int) -> list[float]:
    out: list[float] = []
    for i in range(steps + 1):
        t = i / steps
        stop = 1 - math.pow(1 - t, 3)
        both = t * t * (3 - 2 * t)
        out.append(both)
    return out
```

```typescript
function easing(steps: number): number[] {
  const out: number[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const stop = 1 - Math.pow(1 - t, 3);
    const both = t * t * (3 - 2 * t);
    out.push(both);
  }
  return out;
}
```

```cpp
#include <cmath>
#include <vector>

std::vector<double> easing(int steps) {
    std::vector<double> out;
    for (int i = 0; i <= steps; i++) {
        double t = (double)i / steps;
        double stop = 1 - std::pow(1 - t, 3);
        double both = t * t * (3 - 2 * t);
        out.push_back(both);
    }
    return out;
}
```

```rust
fn easing(steps: i32) -> Vec<f64> {
    let mut out: Vec<f64> = vec![];
    for i in 0..=steps {
        let t = i as f64 / steps as f64;
        let stop = 1.0 - (1.0 - t).powf(3.0);
        let both = t * t * (3.0 - 2.0 * t);
        out.push(both);
    }
    out
}
```

```csharp
static List<double> Easing(int steps)
{
    var @out = new List<double>();
    for (int i = 0; i <= steps; i++)
    {
        double t = (double)i / steps;
        double stop = 1 - Math.Pow(1 - t, 3);
        double both = t * t * (3 - 2 * t);
        @out.Add(both);
    }
    return @out;
}
```
