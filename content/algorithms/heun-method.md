---
name: ホイン法
category: 数値計算
subcategory: 数値積分・微分方程式
complexity: "1 歩に計算 2 回"
summary: 仮に 1 歩進んで先の傾きも調べ、2 つの傾きの平均で進む。
---

## 概要

オイラー法は、歩き始めの傾きだけで 1 歩進むので、曲がった道ではどんどん外れる。仮に進んでみて、着いた先の傾きと平均すれば、台形則と同じ考えで曲がりを取り込める。ルンゲ・クッタ法への最初の 1 歩になった。

## 仕組み

1. いまの傾き k₁ を求め、仮に 1 歩進む
2. 仮の場所での傾き k₂ を求める
3. (k₁ + k₂) ÷ 2 の傾きで、本当に 1 歩進む

## 特性・トレードオフ

- **正確さ**: 刻みを半分にすると、誤差は 4 分の 1
- **計算量**: 1 歩に傾きの計算が 2 回

## 実装例

`heun(0.5,6)` の結果は `[1,0.75,0.7813,0.9883,1.3052,1.6907,2.1192]`(図と同じ入力)。

```python
def heun(h: float, steps: int) -> list[float]:
    # y' = t − y、y(0) = 1。正しい答えは t − 1 + 2e^(−t)
    y = [1.0]
    for i in range(steps):
        t = i * h
        k1 = t - y[i]
        guess = y[i] + h * k1
        k2 = t + h - guess
        y.append(y[i] + h * (k1 + k2) / 2)
    return y
```

```typescript
function heun(h: number, steps: number): number[] {
  // y' = t − y、y(0) = 1。正しい答えは t − 1 + 2e^(−t)
  const y: number[] = [1.0];
  for (let i = 0; i < steps; i++) {
    const t = i * h;
    const k1 = t - y[i];
    const guess = y[i] + h * k1;
    const k2 = t + h - guess;
    y.push(y[i] + h * (k1 + k2) / 2);
  }
  return y;
}
```

```cpp
#include <vector>

std::vector<double> heun(double h, int steps) {
    // y' = t − y、y(0) = 1。正しい答えは t − 1 + 2e^(−t)
    std::vector<double> y = {1.0};
    for (int i = 0; i < steps; i++) {
        double t = i * h;
        double k1 = t - y[i];
        double guess = y[i] + h * k1;
        double k2 = t + h - guess;
        y.push_back(y[i] + h * (k1 + k2) / 2);
    }
    return y;
}
```

```rust
fn heun(h: f64, steps: i32) -> Vec<f64> {
    // y' = t − y、y(0) = 1。正しい答えは t − 1 + 2e^(−t)
    let mut y = vec![1.0];
    for i in 0..steps {
        let t = i as f64 * h;
        let k1 = t - y[i as usize];
        let guess = y[i as usize] + h * k1;
        let k2 = t + h - guess;
        y.push(y[i as usize] + h * (k1 + k2) / 2.0);
    }
    y
}
```

```csharp
static List<double> Heun(double h, int steps)
{
    // y' = t − y、y(0) = 1。正しい答えは t − 1 + 2e^(−t)
    var y = new List<double> { 1.0 };
    for (int i = 0; i < steps; i++)
    {
        double t = i * h;
        double k1 = t - y[i];
        double guess = y[i] + h * k1;
        double k2 = t + h - guess;
        y.Add(y[i] + h * (k1 + k2) / 2);
    }
    return y;
}
```
