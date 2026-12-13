---
name: 家荒らし問題
category: 動的計画法
subcategory: 数列・部分列
complexity: O(n)
summary: 隣り合う家を両方は選べない条件で、選んだ家の金額の合計を最大化する。
---

## 概要

一列に並んだ家から、隣り合う家を両方は選ばない範囲で金額の合計を最大にする問題。「大きい金額の家から貪欲に選ぶ」方法は、両隣を塞ぐ損失を考えると最適とは限らない。各家について「選ぶか選ばないか」の二択を順に処理するDPは、状態が直前の結果2つに集約できる最小構成の例としてよく使われる。

## 仕組み

1. `dp[i]` を「最初のi軒で得られる最大合計」と定義する。`dp[0]=0`。
2. i軒目を選ばなければ `dp[i-1]`、選べば隣のi-1軒目を選べないので `dp[i-2] + nums[i-1]`。
3. `dp[i] = max(dp[i-1], dp[i-2] + nums[i-1])` を順に計算する。
4. 直前2値だけ保持すればよく、答えは最後の値になる。

## 特性・トレードオフ

- **計算量**: O(n)時間、O(1)メモリ。
- **円環版への拡張**: 家が円形に並ぶ場合は、最初の家を除いた列と最後の家を除いた列の2回に分けて同じDPを回し、大きい方を取る(家が1軒だけの場合はその金額)。
- **選ぶ家の復元**: 合計だけでなく選んだ家が必要なら、表全体を保持して逆に辿るか、選択を記録する。

## 使うときの注意

金額がすべて負のような変種では「何も選ばない」選択肢を許すかどうかで答えが変わる。ここでは金額は非負を前提とする。

## 実装例

```python
def rob(nums: list[int]) -> int:
    prev2 = 0  # dp[i-2]
    prev1 = 0  # dp[i-1]
    for x in nums:
        # この家を選ばないか、選んで隣を諦めるか
        prev2, prev1 = prev1, max(prev1, prev2 + x)
    return prev1
```

```typescript
function rob(nums: number[]): number {
  let prev2 = 0; // dp[i-2]
  let prev1 = 0; // dp[i-1]
  for (const x of nums) {
    // この家を選ばないか、選んで隣を諦めるか
    [prev2, prev1] = [prev1, Math.max(prev1, prev2 + x)];
  }
  return prev1;
}
```

```cpp
#include <vector>
#include <algorithm>

int rob(const std::vector<int>& nums) {
    int prev2 = 0;  // dp[i-2]
    int prev1 = 0;  // dp[i-1]
    for (int x : nums) {
        // この家を選ばないか、選んで隣を諦めるか
        int cur = std::max(prev1, prev2 + x);
        prev2 = prev1;
        prev1 = cur;
    }
    return prev1;
}
```

```rust
fn rob(nums: &[i32]) -> i32 {
    let mut prev2 = 0; // dp[i-2]
    let mut prev1 = 0; // dp[i-1]
    for &x in nums {
        // この家を選ばないか、選んで隣を諦めるか
        let cur = prev1.max(prev2 + x);
        prev2 = prev1;
        prev1 = cur;
    }
    prev1
}
```

```csharp
static int Rob(int[] nums)
{
    int prev2 = 0; // dp[i-2]
    int prev1 = 0; // dp[i-1]
    foreach (int x in nums)
    {
        // この家を選ばないか、選んで隣を諦めるか
        int cur = Math.Max(prev1, prev2 + x);
        prev2 = prev1;
        prev1 = cur;
    }
    return prev1;
}
```
