---
name: 重み付き仕事スケジューリング
category: 動的計画法
subcategory: ナップサック・組合せ最適化
complexity: O(n log n)
summary: 重ならない仕事の集合で利益の合計を最大化する問題を、終了時刻順のDPで解く。
---

## 概要

開始・終了時刻と利益を持つ仕事の集合から、時間が重ならない範囲で利益の合計を最大化する問題。利益がすべて等しければ「早く終わる仕事から貪欲に選ぶ」方法で最適になるが、利益に差があると貪欲は崩れる。仕事を終了時刻順に並べ、「その仕事を受けるか受けないか」の二択を表で処理するのが標準的な解法である。

## 仕組み

1. 仕事を終了時刻の昇順に並べる(実装例では並んでいることを前提とする)。
2. `dp[j]` を「最初のj件の仕事で得られる最大利益」と定義する。
3. j件目を受けない場合は `dp[j-1]`、受ける場合は「j件目と重ならない最後の仕事p」までの最適値に利益を足した `dp[p] + profit[j]`。
4. pは二分探索で求められる(実装例では線形探索)。答えは `dp[n]`。

## 特性・トレードオフ

- **計算量**: 整列と二分探索を合わせ O(n log n)。メモリは O(n)。
- **貪欲との境界**: 利益が均一なら貪欲で十分だが、利益に差がある場合はDPが必要になる。問題の条件が解法を分ける好例である。
- **復元**: 各jでどちらを選んだかを記録すれば、選ぶ仕事の集合も復元できる。

## 使うときの注意

「重ならない」の判定は、前の仕事の終了時刻が次の開始時刻以下であること。等しい場合に重なるとみなすかどうかは問題の定義に従う。

## 実装例

```python
def weighted_job_scheduling(starts: list[int], ends: list[int],
                            profits: list[int]) -> int:
    # 仕事は終了時刻の昇順に並んでいる前提
    n = len(starts)
    dp = [0] * (n + 1)
    for j in range(1, n + 1):
        # j件目と重ならない最後の仕事を探す
        p = j - 1
        while p > 0 and ends[p - 1] > starts[j - 1]:
            p -= 1
        dp[j] = max(dp[j - 1], dp[p] + profits[j - 1])
    return dp[n]
```

```typescript
function weightedJobScheduling(starts: number[], ends: number[],
                               profits: number[]): number {
  // 仕事は終了時刻の昇順に並んでいる前提
  const n = starts.length;
  const dp = new Array<number>(n + 1).fill(0);
  for (let j = 1; j <= n; j++) {
    // j件目と重ならない最後の仕事を探す
    let p = j - 1;
    while (p > 0 && ends[p - 1] > starts[j - 1]) p--;
    dp[j] = Math.max(dp[j - 1], dp[p] + profits[j - 1]);
  }
  return dp[n];
}
```

```cpp
#include <vector>
#include <algorithm>

int weightedJobScheduling(const std::vector<int>& starts,
                          const std::vector<int>& ends,
                          const std::vector<int>& profits) {
    // 仕事は終了時刻の昇順に並んでいる前提
    int n = static_cast<int>(starts.size());
    std::vector<int> dp(n + 1, 0);
    for (int j = 1; j <= n; j++) {
        // j件目と重ならない最後の仕事を探す
        int p = j - 1;
        while (p > 0 && ends[p - 1] > starts[j - 1]) p--;
        dp[j] = std::max(dp[j - 1], dp[p] + profits[j - 1]);
    }
    return dp[n];
}
```

```rust
fn weighted_job_scheduling(starts: &[i32], ends: &[i32],
                           profits: &[i32]) -> i32 {
    // 仕事は終了時刻の昇順に並んでいる前提
    let n = starts.len();
    let mut dp = vec![0i32; n + 1];
    for j in 1..=n {
        // j件目と重ならない最後の仕事を探す
        let mut p = j - 1;
        while p > 0 && ends[p - 1] > starts[j - 1] {
            p -= 1;
        }
        dp[j] = dp[j - 1].max(dp[p] + profits[j - 1]);
    }
    dp[n]
}
```

```csharp
static int WeightedJobScheduling(int[] starts, int[] ends, int[] profits)
{
    // 仕事は終了時刻の昇順に並んでいる前提
    int n = starts.Length;
    var dp = new int[n + 1];
    for (int j = 1; j <= n; j++)
    {
        // j件目と重ならない最後の仕事を探す
        int p = j - 1;
        while (p > 0 && ends[p - 1] > starts[j - 1]) p--;
        dp[j] = Math.Max(dp[j - 1], dp[p] + profits[j - 1]);
    }
    return dp[n];
}
```
