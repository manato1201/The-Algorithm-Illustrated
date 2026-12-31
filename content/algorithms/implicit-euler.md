---
name: 後退オイラー法
category: 数値計算
subcategory: 数値積分・微分方程式
complexity: "1 歩に方程式 1 つ"
summary: 着いた先の傾きで進むので、急に落ち着く変化でも大きな歩幅で暴れない。
---

## 概要

熱い金属が水で一気に冷えるような、とても速い変化を含む式を「硬い」という。ふつうのオイラー法は、歩幅を極端に小さくしないと値が振動して発散する。次の場所の傾きを使えば方程式を解く手間はかかるが、どんな歩幅でも落ち着く。

## 仕組み

1. 「次の値 = いまの値 + 歩幅 × 次の値での傾き」という式を立てる
2. 次の値について解く
3. その値へ移り、くり返す

## 特性・トレードオフ

- **長所**: 歩幅が大きくても発散しない
- **短所**: 1 歩ごとに方程式を解く。正確さは 1 次

## 実装例

`implicitEuler(0.25,12,10)` の結果は `[1,0.2857,0.0816,0.0233,0.0067,0.0019,0.0005,0.0002,0,0,0,0,0]`(図と同じ入力)。

```python
def implicit_euler(h: float, steps: int, speed: int) -> list[float]:
    # y' = −speed · y
    y = [1.0]
    for i in range(steps):
        y.append(y[i] / (1 + h * speed))
    return y
```

```typescript
function implicitEuler(h: number, steps: number, speed: number): number[] {
  // y' = −speed · y
  const y: number[] = [1.0];
  for (let i = 0; i < steps; i++) {
    y.push(y[i] / (1 + h * speed));
  }
  return y;
}
```

```cpp
#include <vector>

std::vector<double> implicitEuler(double h, int steps, int speed) {
    // y' = −speed · y
    std::vector<double> y = {1.0};
    for (int i = 0; i < steps; i++) {
        y.push_back(y[i] / (1 + h * speed));
    }
    return y;
}
```

```rust
fn implicit_euler(h: f64, steps: i32, speed: i32) -> Vec<f64> {
    // y' = −speed · y
    let mut y = vec![1.0];
    for i in 0..steps {
        y.push(y[i as usize] / (1.0 + h * speed as f64));
    }
    y
}
```

```csharp
static List<double> ImplicitEuler(double h, int steps, int speed)
{
    // y' = −speed · y
    var y = new List<double> { 1.0 };
    for (int i = 0; i < steps; i++)
    {
        y.Add(y[i] / (1 + h * speed));
    }
    return y;
}
```
