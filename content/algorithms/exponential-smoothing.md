---
name: 指数平滑法
category: 数値計算
subcategory: 信号処理
complexity: "1 件が O(1)"
summary: 新しい値を α、これまでの答えを 1 − α の割合で混ぜるだけで、過去を全部覚えずに、なめらかな値を出す。
---

## 概要

1950 年代、海軍の在庫の予測をしていたブラウンは、過去の記録を大量に残さずに予測する方法を求めた。覚えるのは数字 1 つだけで、古い値の重みは自然に (1 − α) 倍ずつ小さくなる。売れ行きの予測から、通信の待ち時間の見積もりまで広く使われている。

## 仕組み

1. 初めの値を、答えの始まりにする
2. 答え ← α × 新しい値 + (1 − α) × 前の答え
3. 値が来るたびにくり返す

## 特性・トレードオフ

- **α が大きい**: 変化にすぐ付いていくが、揺れも残る
- **弱点**: ずっと増え続ける値には遅れる。傾きも追う方法で直せる

## 実装例

`smoothing([10,12,9,11,10,13,11,24,25,23,26,24,25,27,24,26],[0.2,0.6])` の結果は `[23.2395,25.5339]`(図と同じ入力)。

```python
def smoothing(a: list[int], alpha: list[float]) -> list[float]:
    slow = a[0]
    fast = a[0]
    for i in range(1, len(a)):
        slow = alpha[0] * a[i] + (1 - alpha[0]) * slow
        fast = alpha[1] * a[i] + (1 - alpha[1]) * fast
    return [slow, fast]
```

```typescript
function smoothing(a: number[], alpha: number[]): number[] {
  let slow = a[0];
  let fast = a[0];
  for (let i = 1; i < a.length; i++) {
    slow = alpha[0] * a[i] + (1 - alpha[0]) * slow;
    fast = alpha[1] * a[i] + (1 - alpha[1]) * fast;
  }
  return [slow, fast];
}
```

```cpp
#include <vector>

std::vector<double> smoothing(const std::vector<int>& a, const std::vector<double>& alpha) {
    double slow = a[0];
    double fast = a[0];
    for (int i = 1; i < (int)a.size(); i++) {
        slow = alpha[0] * a[i] + (1 - alpha[0]) * slow;
        fast = alpha[1] * a[i] + (1 - alpha[1]) * fast;
    }
    return std::vector<double>{slow, fast};
}
```

```rust
fn smoothing(a: &[i32], alpha: &[f64]) -> Vec<f64> {
    let mut slow = a[0] as f64;
    let mut fast = a[0] as f64;
    for i in 1..a.len() as i32 {
        slow = alpha[0] * a[i as usize] as f64 + (1.0 - alpha[0]) * slow;
        fast = alpha[1] * a[i as usize] as f64 + (1.0 - alpha[1]) * fast;
    }
    vec![slow, fast]
}
```

```csharp
static List<double> Smoothing(List<int> a, List<double> alpha)
{
    double slow = a[0];
    double fast = a[0];
    for (int i = 1; i < a.Count; i++)
    {
        slow = alpha[0] * a[i] + (1 - alpha[0]) * slow;
        fast = alpha[1] * a[i] + (1 - alpha[1]) * fast;
    }
    return new List<double> { slow, fast };
}
```
