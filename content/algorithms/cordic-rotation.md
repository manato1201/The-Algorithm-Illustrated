---
name: CORDIC(足し算とずらしで三角関数)
category: 数値計算
subcategory: 求根アルゴリズム
complexity: O(桁数)
summary: tan が 1/2, 1/4, 1/8 … になる決まった角度だけ回すことをくり返し、掛け算なしで sin と cos を求める。
---

## 概要

1959 年、ヴォルダーは、爆撃機の航法の計算を機械の歯車から電子回路に替えるため、掛け算の回路がなくても角度を計算できる方法を考えた。2 で割るのは桁をずらすだけなので、足し算の回路だけで済む。初めの関数電卓にも使われ、いまも小さなチップで働いている。

## 仕組み

1. 長さを前もって縮めたベクトル (0.6073, 0) から始める
2. 目標の角度より足りなければ左へ、過ぎていれば右へ回す
3. 回す角度は atan(1), atan(1/2), atan(1/4) … と小さくなる

## 特性・トレードオフ

- **精度**: 1 回ごとに、2 進でおよそ 1 桁ずつ正確になる
- **応用**: 向きを変えれば、角度や長さも同じ回路で求まる

## 実装例

`cordic(0.96,14)` の結果は `[0.5735,0.8192]`(図と同じ入力)。

```python
import math

def cordic(angle: float, n: int) -> list[float]:
    x = 0.6072529350
    y = 0.0
    left = angle
    step = 1.0
    for i in range(n):
        d = 1.0 if left >= 0 else -1.0
        nx = x - d * step * y
        y = y + d * step * x
        x = nx
        left -= d * math.atan(step)
        step /= 2
    return [x, y]
```

```typescript
function cordic(angle: number, n: number): number[] {
  let x = 0.6072529350;
  let y = 0.0;
  let left = angle;
  let step = 1.0;
  for (let i = 0; i < n; i++) {
    const d = left >= 0 ? 1.0 : -1.0;
    const nx = x - d * step * y;
    y = y + d * step * x;
    x = nx;
    left -= d * Math.atan(step);
    step /= 2;
  }
  return [x, y];
}
```

```cpp
#include <cmath>
#include <vector>

std::vector<double> cordic(double angle, int n) {
    double x = 0.6072529350;
    double y = 0.0;
    double left = angle;
    double step = 1.0;
    for (int i = 0; i < n; i++) {
        double d = left >= 0 ? 1.0 : -1.0;
        double nx = x - d * step * y;
        y = y + d * step * x;
        x = nx;
        left -= d * std::atan(step);
        step /= 2.0;
    }
    return std::vector<double>{x, y};
}
```

```rust
fn cordic(angle: f64, n: i32) -> Vec<f64> {
    let mut x: f64 = 0.6072529350;
    let mut y: f64 = 0.0;
    let mut left = angle;
    let mut step: f64 = 1.0;
    for i in 0..n {
        let d = if left >= 0.0 { 1.0 } else { -1.0 };
        let nx = x - d * step * y;
        y = y + d * step * x;
        x = nx;
        left -= d * step.atan();
        step /= 2.0;
    }
    vec![x, y]
}
```

```csharp
static List<double> Cordic(double angle, int n)
{
    double x = 0.6072529350;
    double y = 0.0;
    double left = angle;
    double step = 1.0;
    for (int i = 0; i < n; i++)
    {
        double d = left >= 0 ? 1.0 : -1.0;
        double nx = x - d * step * y;
        y = y + d * step * x;
        x = nx;
        left -= d * Math.Atan(step);
        step /= 2.0;
    }
    return new List<double> { x, y };
}
```
