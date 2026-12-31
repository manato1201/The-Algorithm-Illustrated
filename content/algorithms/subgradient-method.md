---
name: 劣勾配法
category: 最適化・確率的手法
subcategory: 厳密最適化
complexity: O(1/ε²)
summary: 角があって微分できない関数を、角でも使える「劣勾配」で下っていく。
---

## 概要

絶対値のように角のある関数では、いちばん低い所に微分がない。角の所では「下から支える直線の傾き」のどれかを使い、歩幅を少しずつ小さくすれば、値は上下しながらも底に近づく。1960 年代にショアが考えた。

## 仕組み

1. いまの場所で、下から支える直線の傾きを 1 つ選ぶ
2. その逆向きへ、だんだん小さくする歩幅で進む
3. 上がることもあるので、いちばんよかった場所を覚えておく

## 特性・トレードオフ

- **歩幅**: 合計は無限、でも 0 に近づくように(1/k など)
- **弱点**: 遅い。勾配降下法より多くの回数がいる

## 実装例

`subgradient(6,12)` の結果は `1.9179`(図と同じ入力)。

```python
def subgradient(start: float, rounds: int) -> float:
    # f(x) = |x − 2| + |x + 1| ÷ 2 の最小は x = 2
    x = start
    best = start
    low = abs(x - 2) + abs(x + 1) / 2
    for k in range(1, rounds + 1):
        g = (1 if x > 2 else -1) + (0.5 if x > -1 else -0.5)
        x -= 2 * g / k
        v = abs(x - 2) + abs(x + 1) / 2
        if v < low:
            low = v
            best = x
    return best
```

```typescript
function subgradient(start: number, rounds: number): number {
  // f(x) = |x − 2| + |x + 1| ÷ 2 の最小は x = 2
  let x = start;
  let best = start;
  let low = Math.abs(x - 2) + Math.abs(x + 1) / 2;
  for (let k = 1; k <= rounds; k++) {
    const g = (x > 2 ? 1 : -1) + (x > -1 ? 0.5 : -0.5);
    x -= 2 * g / k;
    const v = Math.abs(x - 2) + Math.abs(x + 1) / 2;
    if (v < low) {
      low = v;
      best = x;
    }
  }
  return best;
}
```

```cpp
#include <cmath>

double subgradient(double start, int rounds) {
    // f(x) = |x − 2| + |x + 1| ÷ 2 の最小は x = 2
    double x = start;
    double best = start;
    double low = std::abs(x - 2) + std::abs(x + 1) / 2;
    for (int k = 1; k <= rounds; k++) {
        double g = (x > 2 ? 1 : -1) + (x > -1 ? 0.5 : -0.5);
        x -= 2 * g / k;
        double v = std::abs(x - 2) + std::abs(x + 1) / 2;
        if (v < low) {
            low = v;
            best = x;
        }
    }
    return best;
}
```

```rust
fn subgradient(start: f64, rounds: i32) -> f64 {
    // f(x) = |x − 2| + |x + 1| ÷ 2 の最小は x = 2
    let mut x = start;
    let mut best = start;
    let mut low = (x - 2.0).abs() + (x + 1.0).abs() / 2.0;
    for k in 1..=rounds {
        let g = (if x > 2.0 { 1.0 } else { -1.0 }) + (if x > -1.0 { 0.5 } else { -0.5 });
        x -= 2.0 * g / k as f64;
        let v = (x - 2.0).abs() + (x + 1.0).abs() / 2.0;
        if v < low {
            low = v;
            best = x;
        }
    }
    best
}
```

```csharp
static double Subgradient(double start, int rounds)
{
    // f(x) = |x − 2| + |x + 1| ÷ 2 の最小は x = 2
    double x = start;
    double best = start;
    double low = Math.Abs(x - 2) + Math.Abs(x + 1) / 2;
    for (int k = 1; k <= rounds; k++)
    {
        double g = (x > 2 ? 1 : -1) + (x > -1 ? 0.5 : -0.5);
        x -= 2 * g / k;
        double v = Math.Abs(x - 2) + Math.Abs(x + 1) / 2;
        if (v < low)
        {
            low = v;
            best = x;
        }
    }
    return best;
}
```
