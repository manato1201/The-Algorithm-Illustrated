---
name: エントロピー正則化つき価値反復
category: 強化学習
subcategory: 価値ベース手法
complexity: "1 回が O(場所 × 行動)"
summary: いちばんよい行動の値ではなく「指数の和の対数」で価値を計算し、よい行動が 2 つあれば両方を残す。
---

## 概要

最大値だけを見て学ぶと、同じくらいよい道が 2 つあっても 1 つに決めつけ、その道がふさがったら何もできない。最大をなめらかな関数に替えると、「得の大きさ」と「選び方の幅」の両方を大切にするようになる。いまのロボットの学習で広く使われる方法の、計算の中身。

## 仕組み

1. 行動の値 Q = 得 + γ × 次の価値 を求める
2. 価値 = τ × log Σ exp(Q ÷ τ) とする
3. 行動は exp(Q ÷ τ) の割合で選ぶ

## 特性・トレードオフ

- **τ を 0 に近づけると**: ふつうの価値反復と同じになる
- **長所**: 途中で道が変わっても、別のやり方が残っている

## 実装例

`softValue(9,0.9,0.3,14)` の結果は `[1,0.7799,0.6062,0.4876,0.4467,0.4876,0.6062,0.7799,1]`(図と同じ入力)。

```python
import math

def soft_value(n: int, gamma: float, tau: float, rounds: int) -> list[float]:
    # 横 1 列。両端がゴールで、得は 1 ずつ
    v = [0.0] * n
    v[0] = 1.0
    v[n - 1] = 1.0
    for t in range(rounds):
        next_ = v[:]
        for x in range(1, n - 1):
            a = gamma * v[x - 1] - 0.2
            b = gamma * v[x + 1] - 0.2
            m = max(a, b)
            next_[x] = m + tau * math.log(math.exp((a - m) / tau) + math.exp((b - m) / tau))
        v = next_
    return v
```

```typescript
function softValue(n: number, gamma: number, tau: number, rounds: number): number[] {
  // 横 1 列。両端がゴールで、得は 1 ずつ
  let v = Array<number>(n).fill(0.0);
  v[0] = 1.0;
  v[n - 1] = 1.0;
  for (let t = 0; t < rounds; t++) {
    const next = [...v];
    for (let x = 1; x < n - 1; x++) {
      const a = gamma * v[x - 1] - 0.2;
      const b = gamma * v[x + 1] - 0.2;
      const m = Math.max(a, b);
      next[x] = m + tau * Math.log(Math.exp((a - m) / tau) + Math.exp((b - m) / tau));
    }
    v = next;
  }
  return v;
}
```

```cpp
#include <algorithm>
#include <cmath>
#include <vector>

std::vector<double> softValue(int n, double gamma, double tau, int rounds) {
    // 横 1 列。両端がゴールで、得は 1 ずつ
    std::vector<double> v(n, 0.0);
    v[0] = 1.0;
    v[n - 1] = 1.0;
    for (int t = 0; t < rounds; t++) {
        std::vector<double> next = v;
        for (int x = 1; x < n - 1; x++) {
            double a = gamma * v[x - 1] - 0.2;
            double b = gamma * v[x + 1] - 0.2;
            double m = std::max(a, b);
            next[x] = m + tau * std::log(std::exp((a - m) / tau) + std::exp((b - m) / tau));
        }
        v = next;
    }
    return v;
}
```

```rust
fn soft_value(n: i32, gamma: f64, tau: f64, rounds: i32) -> Vec<f64> {
    // 横 1 列。両端がゴールで、得は 1 ずつ
    let mut v = vec![0.0_f64; n as usize];
    v[0] = 1.0;
    v[(n - 1) as usize] = 1.0;
    for t in 0..rounds {
        let mut next = v.clone();
        for x in 1..n - 1 {
            let a = gamma * v[(x - 1) as usize] - 0.2;
            let b = gamma * v[(x + 1) as usize] - 0.2;
            let m = a.max(b);
            next[x as usize] = m + tau * (((a - m) / tau).exp() + ((b - m) / tau).exp()).ln();
        }
        v = next.clone();
    }
    v
}
```

```csharp
static List<double> SoftValue(int n, double gamma, double tau, int rounds)
{
    // 横 1 列。両端がゴールで、得は 1 ずつ
    List<double> v = Enumerable.Repeat(0.0, n).ToList();
    v[0] = 1.0;
    v[n - 1] = 1.0;
    for (int t = 0; t < rounds; t++)
    {
        var next = new List<double>(v);
        for (int x = 1; x < n - 1; x++)
        {
            double a = gamma * v[x - 1] - 0.2;
            double b = gamma * v[x + 1] - 0.2;
            double m = Math.Max(a, b);
            next[x] = m + tau * Math.Log(Math.Exp((a - m) / tau) + Math.Exp((b - m) / tau));
        }
        v = next;
    }
    return v;
}
```
