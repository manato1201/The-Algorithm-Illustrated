---
name: 符号をつけて目標にする
category: 動的計画法
subcategory: ナップサック・組合せ最適化
complexity: O(n × 合計)
summary: それぞれの数に + か − を付けて、合計が目標になる付け方の数を求める。
---

## 概要

符号の付け方は 2 のべき乗通りあるが、+ を付けた数の和を P とすると、P は (合計 + 目標) ÷ 2 に決まる。すると「和が P になる選び方の数」という、部分和の数え上げに変わる。式の変形で問題が小さくなる例。

## 仕組み

1. 合計 S と目標 T から、P = (S + T) / 2 を求める
2. 割り切れない、または負なら 0 通り
3. 「和が P になる選び方」を、後ろから足し込んで数える

## 特性・トレードオフ

- **計算量**: 数の個数 × P
- **気づき**: 符号の問題は、2 つの組に分ける問題と同じ
- **注意**: 0 があると、+0 と −0 を別々に数える

## 実装例

`targetSum([2,1,3,1,2],3)` の結果は `5`(図と同じ入力)。

```python
def target_sum(a: list[int], target: int) -> int:
    total = sum(a)
    if total + target < 0 or (total + target) % 2 == 1:
        return 0
    p = (total + target) // 2
    ways = [0] * (p + 1)
    ways[0] = 1
    for x in a:
        for s in range(p, x - 1, -1):
            ways[s] += ways[s - x]
    return ways[p]
```

```typescript
function targetSum(a: number[], target: number): number {
  const total = a.reduce((s, x) => s + x, 0);
  if (total + target < 0 || (total + target) % 2 === 1) {
    return 0;
  }
  const p = Math.floor((total + target) / 2);
  const ways = Array<number>(p + 1).fill(0);
  ways[0] = 1;
  for (const x of a) {
    for (let s = p; s >= x; s--) {
      ways[s] += ways[s - x];
    }
  }
  return ways[p];
}
```

```cpp
#include <numeric>
#include <vector>

int targetSum(const std::vector<int>& a, int target) {
    int total = std::accumulate(a.begin(), a.end(), 0);
    if (total + target < 0 || (total + target) % 2 == 1) {
        return 0;
    }
    int p = (total + target) / 2;
    std::vector<int> ways(p + 1, 0);
    ways[0] = 1;
    for (int x : a) {
        for (int s = p; s >= x; s--) {
            ways[s] += ways[s - x];
        }
    }
    return ways[p];
}
```

```rust
fn target_sum(a: &[i32], target: i32) -> i32 {
    let total = a.iter().sum::<i32>();
    if total + target < 0 || (total + target) % 2 == 1 {
        return 0;
    }
    let p = (total + target) / 2;
    let mut ways = vec![0; (p + 1) as usize];
    ways[0] = 1;
    for &x in a {
        for s in (x..=p).rev() {
            ways[s as usize] += ways[(s - x) as usize];
        }
    }
    ways[p as usize]
}
```

```csharp
static int TargetSum(List<int> a, int target)
{
    int total = a.Sum();
    if (total + target < 0 || (total + target) % 2 == 1)
    {
        return 0;
    }
    int p = (total + target) / 2;
    List<int> ways = Enumerable.Repeat(0, p + 1).ToList();
    ways[0] = 1;
    foreach (int x in a)
    {
        for (int s = p; s >= x; s--)
        {
            ways[s] += ways[s - x];
        }
    }
    return ways[p];
}
```
