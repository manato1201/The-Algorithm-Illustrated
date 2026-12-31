---
name: 累積和による変化の検出(CUSUM)
category: 数値計算
subcategory: 信号処理
complexity: "1 件が O(1)"
summary: 目標からのずれを足しため、小さな変化でも続けば必ず気付く、品質の見張り方。
---

## 概要

1 つずつの値が決まった幅に入っているかを見るだけでは、機械の少しずつのずれに気付けない。1954 年、ペイジは、ずれを足しためていけば、わずかな変化も積み重なって見えることを示した。いまも工場の検査や、サーバーの異常の見張りに使われている。

## 仕組み

1. ずれ = 値 − 目標 − ゆとり
2. たまり = max(0, たまり + ずれ)
3. たまりが上限を超えたら、変わったと知らせる

## 特性・トレードオフ

- **ゆとり**: 気付きたい変化の半分にする
- **調整**: 上限が低いと早く気付くが、早合点も増える

## 実装例

`cusum([10,11,9,10,12,9,10,11,10,9,12,13,11,13,12,14,12],10,0.75,5)` の結果は `13`(図と同じ入力)。

```python
def cusum(a: list[int], goal: int, slack: float, limit: int) -> int:
    pile = 0.0
    for i in range(len(a)):
        pile = max(0.0, pile + a[i] - goal - slack)
        if pile > limit:
            return i
    return -1
```

```typescript
function cusum(a: number[], goal: number, slack: number, limit: number): number {
  let pile = 0.0;
  for (let i = 0; i < a.length; i++) {
    pile = Math.max(0.0, pile + a[i] - goal - slack);
    if (pile > limit) {
      return i;
    }
  }
  return -1;
}
```

```cpp
#include <algorithm>
#include <vector>

int cusum(const std::vector<int>& a, int goal, double slack, int limit) {
    double pile = 0.0;
    for (int i = 0; i < (int)a.size(); i++) {
        pile = std::max(0.0, pile + a[i] - goal - slack);
        if (pile > limit) {
            return i;
        }
    }
    return -1;
}
```

```rust
fn cusum(a: &[i32], goal: i32, slack: f64, limit: i32) -> i32 {
    let mut pile: f64 = 0.0;
    for i in 0..a.len() as i32 {
        pile = 0.0_f64.max(pile + a[i as usize] as f64 - goal as f64 - slack);
        if pile > limit as f64 {
            return i;
        }
    }
    -1
}
```

```csharp
static int Cusum(List<int> a, int goal, double slack, int limit)
{
    double pile = 0.0;
    for (int i = 0; i < a.Count; i++)
    {
        pile = Math.Max(0.0, pile + a[i] - goal - slack);
        if (pile > limit)
        {
            return i;
        }
    }
    return -1;
}
```
