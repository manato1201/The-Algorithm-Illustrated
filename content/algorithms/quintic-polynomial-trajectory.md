---
name: "5 次多項式軌道"
category: 制御・ロボティクス
subcategory: 姿勢・軌道生成
complexity: O(1)
summary: 始めと終わりの位置・速さ・加速をすべて指定し、5 次の式 1 本でなめらかにつなぐ。
---

## 概要

ロボットの腕を急に動かすと、揺れたり壊れたりする。始めと終わりの両方で、位置・速さ・加速の 3 つを決めたいので、条件は 6 つ。係数が 6 個ある 5 次の式を使えば、ちょうど決まる。動いている途中から、別の動きへなめらかに移るときにも使える。

## 仕組み

1. 始めの 3 つの条件から、低い方の 3 つの係数を決める
2. 終わりの 3 つの条件を、3 元の連立方程式として解く
3. できた式で、時刻ごとの位置を求める

## 特性・トレードオフ

- **特別な場合**: 始めと終わりで止まっていれば、最小躍度の軌道と同じになる
- **弱点**: 途中の速さが上限を超えないか、別に調べる必要がある

## 実装例

`quintic([0,1,0],[4,0,0],3)` の結果は `[0,1,0,0.8148,-0.4444,0.0617]`(図と同じ入力)。

```python
def quintic(from_: list[int], to: list[int], t: float) -> list[float]:
    a0 = from_[0] + 0.0
    a1 = from_[1] + 0.0
    a2 = from_[2] / 2
    # 終わりの条件から、初めの 3 つで足りない分を求める
    p = to[0] - (a0 + a1 * t + a2 * t * t)
    v = to[1] - (a1 + 2 * a2 * t)
    a = to[2] - 2 * a2
    a3 = (20 * p - 8 * v * t + a * t * t) / (2 * t * t * t)
    a4 = (-30 * p + 14 * v * t - 2 * a * t * t) / (2 * t * t * t * t)
    a5 = (12 * p - 6 * v * t + a * t * t) / (2 * t * t * t * t * t)
    return [a0, a1, a2, a3, a4, a5]
```

```typescript
function quintic(from: number[], to: number[], t: number): number[] {
  const a0 = from[0] + 0.0;
  const a1 = from[1] + 0.0;
  const a2 = from[2] / 2;
  // 終わりの条件から、初めの 3 つで足りない分を求める
  const p = to[0] - (a0 + a1 * t + a2 * t * t);
  const v = to[1] - (a1 + 2 * a2 * t);
  const a = to[2] - 2 * a2;
  const a3 = (20 * p - 8 * v * t + a * t * t) / (2 * t * t * t);
  const a4 = (-30 * p + 14 * v * t - 2 * a * t * t) / (2 * t * t * t * t);
  const a5 = (12 * p - 6 * v * t + a * t * t) / (2 * t * t * t * t * t);
  return [a0, a1, a2, a3, a4, a5];
}
```

```cpp
#include <vector>

std::vector<double> quintic(const std::vector<int>& from, const std::vector<int>& to, double t) {
    double a0 = from[0] + 0.0;
    double a1 = from[1] + 0.0;
    double a2 = from[2] / 2.0;
    // 終わりの条件から、初めの 3 つで足りない分を求める
    double p = to[0] - (a0 + a1 * t + a2 * t * t);
    double v = to[1] - (a1 + 2 * a2 * t);
    double a = to[2] - 2 * a2;
    double a3 = (20 * p - 8 * v * t + a * t * t) / (2 * t * t * t);
    double a4 = (-30 * p + 14 * v * t - 2 * a * t * t) / (2 * t * t * t * t);
    double a5 = (12 * p - 6 * v * t + a * t * t) / (2 * t * t * t * t * t);
    return std::vector<double>{a0, a1, a2, a3, a4, a5};
}
```

```rust
fn quintic(from: &[i32], to: &[i32], t: f64) -> Vec<f64> {
    let a0 = from[0] as f64 + 0.0;
    let a1 = from[1] as f64 + 0.0;
    let a2 = from[2] as f64 / 2.0;
    // 終わりの条件から、初めの 3 つで足りない分を求める
    let p = to[0] as f64 - (a0 + a1 * t + a2 * t * t);
    let v = to[1] as f64 - (a1 + 2.0 * a2 * t);
    let a = to[2] as f64 - 2.0 * a2;
    let a3 = (20.0 * p - 8.0 * v * t + a * t * t) / (2.0 * t * t * t);
    let a4 = (-30.0 * p + 14.0 * v * t - 2.0 * a * t * t) / (2.0 * t * t * t * t);
    let a5 = (12.0 * p - 6.0 * v * t + a * t * t) / (2.0 * t * t * t * t * t);
    vec![a0, a1, a2, a3, a4, a5]
}
```

```csharp
static List<double> Quintic(List<int> from, List<int> to, double t)
{
    double a0 = from[0] + 0.0;
    double a1 = from[1] + 0.0;
    double a2 = from[2] / 2.0;
    // 終わりの条件から、初めの 3 つで足りない分を求める
    double p = to[0] - (a0 + a1 * t + a2 * t * t);
    double v = to[1] - (a1 + 2 * a2 * t);
    double a = to[2] - 2 * a2;
    double a3 = (20 * p - 8 * v * t + a * t * t) / (2 * t * t * t);
    double a4 = (-30 * p + 14 * v * t - 2 * a * t * t) / (2 * t * t * t * t);
    double a5 = (12 * p - 6 * v * t + a * t * t) / (2 * t * t * t * t * t);
    return new List<double> { a0, a1, a2, a3, a4, a5 };
}
```
