---
name: シューティング法
category: 数値計算
subcategory: 数値積分・微分方程式
complexity: 回数 × 積分 1 回
summary: 的に当たるまで打ち出しの角度を直すように、両端の決まった問題を解く。
---

## 概要

橋のたわみのように、始まりと終わりの両方の値が決まっている問題は、片端から順に計算できない。始まりの傾きを仮に決めて計算し、終わりの値のずれを見て傾きを直す。大砲を撃っては角度を直すのと同じなので、この名前が付いた。

## 仕組み

1. 始まりの傾きを仮に決め、終わりまで計算する
2. 終わりの値と、目標とのずれを見る
3. 割線法で傾きを直して、くり返す

## 特性・トレードオフ

- **長所**: ふつうの微分方程式の解き方がそのまま使える
- **弱点**: 傾きのわずかな差で大きく変わる問題では、当てにくい

## 実装例

`shooting(8,40)` の結果は `18.7343`(図と同じ入力)。

```python
def shoot(slope: float, steps: int) -> float:
    y = 0.0
    v = slope
    h = 2 / steps
    for i in range(steps):
        v -= h * (4 + 0.3 * v * abs(v))
        y += h * v
    return y


def shooting(first: float, steps: int) -> float:
    goal = 3
    a = first
    b = first + 2
    ya = shoot(a, steps)
    yb = shoot(b, steps)
    for t in range(10):
        if abs(yb - goal) < 1e-9:
            break
        next_ = b - (yb - goal) * (b - a) / (yb - ya)
        a = b
        ya = yb
        b = next_
        yb = shoot(b, steps)
    return b
```

```typescript
function shoot(slope: number, steps: number): number {
  let y = 0.0;
  let v = slope;
  const h = 2 / steps;
  for (let i = 0; i < steps; i++) {
    v -= h * (4 + 0.3 * v * Math.abs(v));
    y += h * v;
  }
  return y;
}

function shooting(first: number, steps: number): number {
  const goal = 3;
  let a = first;
  let b = first + 2;
  let ya = shoot(a, steps);
  let yb = shoot(b, steps);
  for (let t = 0; t < 10; t++) {
    if (Math.abs(yb - goal) < 1e-9) {
      break;
    }
    const next = b - (yb - goal) * (b - a) / (yb - ya);
    a = b;
    ya = yb;
    b = next;
    yb = shoot(b, steps);
  }
  return b;
}
```

```cpp
#include <cmath>

double shoot(double slope, int steps) {
    double y = 0.0;
    double v = slope;
    double h = (double)2 / steps;
    for (int i = 0; i < steps; i++) {
        v -= h * (4 + 0.3 * v * std::abs(v));
        y += h * v;
    }
    return y;
}

double shooting(double first, int steps) {
    int goal = 3;
    double a = first;
    double b = first + 2;
    double ya = shoot(a, steps);
    double yb = shoot(b, steps);
    for (int t = 0; t < 10; t++) {
        if (std::abs(yb - goal) < 1e-9) {
            break;
        }
        double next = b - (yb - goal) * (b - a) / (yb - ya);
        a = b;
        ya = yb;
        b = next;
        yb = shoot(b, steps);
    }
    return b;
}
```

```rust
fn shoot(slope: f64, steps: i32) -> f64 {
    let mut y: f64 = 0.0;
    let mut v = slope;
    let h = 2.0 / steps as f64;
    for i in 0..steps {
        v -= h * (4.0 + 0.3 * v * v.abs());
        y += h * v;
    }
    y
}

fn shooting(first: f64, steps: i32) -> f64 {
    let goal = 3;
    let mut a = first;
    let mut b = first + 2.0;
    let mut ya = shoot(a, steps);
    let mut yb = shoot(b, steps);
    for t in 0..10 {
        if (yb - goal as f64).abs() < 1e-9 {
            break;
        }
        let next = b - (yb - goal as f64) * (b - a) / (yb - ya);
        a = b;
        ya = yb;
        b = next;
        yb = shoot(b, steps);
    }
    b
}
```

```csharp
static double Shoot(double slope, int steps)
{
    double y = 0.0;
    double v = slope;
    double h = (double)2 / steps;
    for (int i = 0; i < steps; i++)
    {
        v -= h * (4 + 0.3 * v * Math.Abs(v));
        y += h * v;
    }
    return y;
}

static double Shooting(double first, int steps)
{
    int goal = 3;
    double a = first;
    double b = first + 2;
    double ya = Shoot(a, steps);
    double yb = Shoot(b, steps);
    for (int t = 0; t < 10; t++)
    {
        if (Math.Abs(yb - goal) < 1e-9)
        {
            break;
        }
        double next = b - (yb - goal) * (b - a) / (yb - ya);
        a = b;
        ya = yb;
        b = next;
        yb = Shoot(b, steps);
    }
    return b;
}
```
