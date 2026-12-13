---
name: 最長等差部分列
category: 動的計画法
subcategory: 数列・部分列
complexity: O(n²)
summary: 等差数列になる部分列の最大長を、公差を状態に含めたDPで求める。
---

## 概要

数列から順序を保って取り出した部分列のうち、等差数列になるものの最大長を求める問題。最長増加部分列と違い、次に来てよい値は「直前の値と公差」の両方で決まるため、状態に公差を含める必要がある。状態設計を一段広げることで解けるようになる典型例で、公差の範囲が広いためハッシュマップで状態を保持する。

## 仕組み

1. `dp[i]` を「i番目の要素で終わり、公差dの等差部分列の最大長」をdごとに保持する辞書とする。
2. j < i について公差 `d = nums[i] - nums[j]` を計算し、`dp[i][d] = max(dp[i].get(d, 0), dp[j].get(d, 1) + 1)` と更新する(長さ1の列にnums[i]を足す形。同じ公差では最大値を残す)。
3. すべてのi、jについて更新し、現れた最大長を答えとする。
4. 要素が2個以下なら、その個数自体が答えになる。

## 特性・トレードオフ

- **計算量**: 辞書操作を期待 O(1) とみなして O(n²)期待時間。状態数は最悪 O(n²) で、辞書の操作が定数倍に効く。
- **公差の範囲で配列化も可能**: 値の範囲が狭ければ、公差をずらして配列で保持する方が速いことがある。
- **等差の判定は差の一致だけ**: 公差0(同じ値の繰り返し)も等差数列として数えるのが通常の定義である。

## 使うときの注意

「部分列」は連続していなくてよい。連続する部分配列の最長等差とは別の問題であり、解法も異なる。

## 実装例

```python
def longest_arith_seq_length(nums: list[int]) -> int:
    n = len(nums)
    if n <= 2:
        return n
    # dp[i] は公差 -> iで終わる等差部分列の最大長
    dp: list[dict[int, int]] = [dict() for _ in range(n)]
    ans = 2
    for i in range(n):
        for j in range(i):
            d = nums[i] - nums[j]
            length = dp[j].get(d, 1) + 1
            dp[i][d] = max(dp[i].get(d, 0), length)
            ans = max(ans, length)
    return ans
```

```typescript
function longestArithSeqLength(nums: number[]): number {
  const n = nums.length;
  if (n <= 2) return n;
  // dp[i] は公差 -> iで終わる等差部分列の最大長
  const dp: Map<number, number>[] = Array.from({ length: n }, () => new Map());
  let ans = 2;
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < i; j++) {
      const d = nums[i] - nums[j];
      const length = (dp[j].get(d) ?? 1) + 1;
      dp[i].set(d, Math.max(dp[i].get(d) ?? 0, length));
      ans = Math.max(ans, length);
    }
  }
  return ans;
}
```

```cpp
#include <vector>
#include <unordered_map>
#include <algorithm>

int longestArithSeqLength(const std::vector<int>& nums) {
    int n = static_cast<int>(nums.size());
    if (n <= 2) return n;
    // dp[i] は公差 -> iで終わる等差部分列の最大長
    std::vector<std::unordered_map<int, int>> dp(n);
    int ans = 2;
    for (int i = 0; i < n; i++) {
        for (int j = 0; j < i; j++) {
            int d = nums[i] - nums[j];
            auto it = dp[j].find(d);
            int length = (it == dp[j].end() ? 1 : it->second) + 1;
            dp[i][d] = std::max(dp[i][d], length);
            ans = std::max(ans, length);
        }
    }
    return ans;
}
```

```rust
use std::collections::HashMap;

fn longest_arith_seq_length(nums: &[i32]) -> i32 {
    let n = nums.len();
    if n <= 2 {
        return n as i32;
    }
    // dp[i] は公差 -> iで終わる等差部分列の最大長
    let mut dp: Vec<HashMap<i32, i32>> = vec![HashMap::new(); n];
    let mut ans = 2;
    for i in 0..n {
        for j in 0..i {
            let d = nums[i] - nums[j];
            let length = dp[j].get(&d).copied().unwrap_or(1) + 1;
            let entry = dp[i].entry(d).or_insert(0);
            *entry = (*entry).max(length);
            ans = ans.max(length);
        }
    }
    ans
}
```

```csharp
static int LongestArithSeqLength(int[] nums)
{
    int n = nums.Length;
    if (n <= 2) return n;
    // dp[i] は公差 -> iで終わる等差部分列の最大長
    var dp = new Dictionary<int, int>[n];
    for (int i = 0; i < n; i++) dp[i] = new Dictionary<int, int>();
    int ans = 2;
    for (int i = 0; i < n; i++)
    {
        for (int j = 0; j < i; j++)
        {
            int d = nums[i] - nums[j];
            int length = (dp[j].TryGetValue(d, out int prev) ? prev : 1) + 1;
            dp[i][d] = dp[i].TryGetValue(d, out int cur)
                ? Math.Max(cur, length) : length;
            ans = Math.Max(ans, length);
        }
    }
    return ans;
}
```
