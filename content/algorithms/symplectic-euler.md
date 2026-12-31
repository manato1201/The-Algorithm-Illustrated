---
name: シンプレクティック・オイラー法
category: 数値計算
subcategory: 数値積分・微分方程式
complexity: "1 歩が O(1)"
summary: 速度を先に直し、新しい速度で場所を動かすだけで、エネルギーが増え続けなくなる。
---

## 概要

惑星の動きをオイラー法で計算すると、軌道がだんだん外へ広がってしまう。速さを直してから場所を動かす、という順番に変えるだけで、エネルギーが増えも減りもせず揺れるだけになる。ゲームの物理計算の多くは、この形で動いている。

## 仕組み

1. いまの場所での力から、速度を直す
2. 直した速度で、場所を動かす
3. くり返す

## 特性・トレードオフ

- **正確さ**: 1 次だが、長く計算しても壊れない
- **理由**: 場所と速度の平面で、面積が変わらない

## 実装例

`symplecticEuler(0.3,40)` の結果は `[0.9429,0.5034]`(図と同じ入力)。

```python
def symplectic_euler(h: float, steps: int) -> list[float]:
    # ばね: 加速度 = −x
    x = 1.0
    v = 0.0
    for i in range(1, steps + 1):
        v -= h * x
        x += h * v
    return [x, v]
```

```typescript
function symplecticEuler(h: number, steps: number): number[] {
  // ばね: 加速度 = −x
  let x = 1.0;
  let v = 0.0;
  for (let i = 1; i <= steps; i++) {
    v -= h * x;
    x += h * v;
  }
  return [x, v];
}
```

```cpp
#include <vector>

std::vector<double> symplecticEuler(double h, int steps) {
    // ばね: 加速度 = −x
    double x = 1.0;
    double v = 0.0;
    for (int i = 1; i <= steps; i++) {
        v -= h * x;
        x += h * v;
    }
    return std::vector<double>{x, v};
}
```

```rust
fn symplectic_euler(h: f64, steps: i32) -> Vec<f64> {
    // ばね: 加速度 = −x
    let mut x: f64 = 1.0;
    let mut v: f64 = 0.0;
    for i in 1..=steps {
        v -= h * x;
        x += h * v;
    }
    vec![x, v]
}
```

```csharp
static List<double> SymplecticEuler(double h, int steps)
{
    // ばね: 加速度 = −x
    double x = 1.0;
    double v = 0.0;
    for (int i = 1; i <= steps; i++)
    {
        v -= h * x;
        x += h * v;
    }
    return new List<double> { x, v };
}
```
