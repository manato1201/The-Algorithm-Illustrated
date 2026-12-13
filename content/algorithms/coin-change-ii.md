---
name: 硬貨交換問題II(組み合わせ数)
category: 動的計画法
subcategory: ナップサック・組合せ最適化
complexity: O(n・W)
summary: 硬貨の組み合わせで目的金額を作る方法の総数を、順序の重複を避けて数える。
---

## 概要

硬貨交換問題の「最小枚数」版に対して、こちらは「何通りの組み合わせがあるか」を数える亜種である。1円・2円・5円で5円を作る方法は、順序を区別すれば9通りになるが、組み合わせとしては4通りしかない。数え上げでは「同じ組み合わせを何度も数えない」ことが本質的な難しさになり、ループの順序という一見些細な選択が答えを決める。

## 仕組み

1. `dp[a]` を「金額aを作る組み合わせ数」とし、`dp[0]=1`(何も使わない1通り)から始める。
2. 硬貨の種類を外側のループに置き、種類ごとに金額を小さい方から更新する: `dp[a] += dp[a-coin]`。
3. 種類を外側にすると、組み合わせは「種類の順に使う」形で一度だけ数えられ、順列の重複が生じない。
4. `dp[amount]` が答えになる。

## 特性・トレードオフ

- **計算量**: O(n・W)(n=種類数、W=目的金額)。メモリは O(W)。
- **ループ順序が意味を変える**: 金額を外側・硬貨を内側にすると順序を区別する数え方(順列数)になる。最小枚数版では順序を変えても答えは変わらないが、数え上げでは決定的に違う。
- **数の爆発**: 組み合わせ数は急速に大きくなるため、大きな金額では64ビット整数でも溢れることがある。必要なら剰余を取るか多倍長整数を使う。

## 使うときの注意

「5円を2+1+1+1と1+2+1+1は別か」を先に決めること。組み合わせとして数えるなら硬貨が外側、順列として数えるなら金額が外側である。

## 実装例

```python
def coin_change_ways(coins: list[int], amount: int) -> int:
    dp = [0] * (amount + 1)
    dp[0] = 1  # 何も使わない1通り
    # 硬貨を外側に置くことで順序の重複を避ける
    for coin in coins:
        for a in range(coin, amount + 1):
            dp[a] += dp[a - coin]
    return dp[amount]
```

```typescript
function coinChangeWays(coins: number[], amount: number): number {
  const dp = new Array<number>(amount + 1).fill(0);
  dp[0] = 1; // 何も使わない1通り
  // 硬貨を外側に置くことで順序の重複を避ける
  for (const coin of coins) {
    for (let a = coin; a <= amount; a++) {
      dp[a] += dp[a - coin];
    }
  }
  return dp[amount];
}
```

```cpp
#include <vector>

long long coinChangeWays(const std::vector<int>& coins, int amount) {
    std::vector<long long> dp(amount + 1, 0);
    dp[0] = 1;  // 何も使わない1通り
    // 硬貨を外側に置くことで順序の重複を避ける
    for (int coin : coins) {
        for (int a = coin; a <= amount; a++) {
            dp[a] += dp[a - coin];
        }
    }
    return dp[amount];
}
```

```rust
fn coin_change_ways(coins: &[i32], amount: usize) -> i64 {
    let mut dp = vec![0i64; amount + 1];
    dp[0] = 1; // 何も使わない1通り
    // 硬貨を外側に置くことで順序の重複を避ける
    for &coin in coins {
        let coin = coin as usize;
        for a in coin..=amount {
            dp[a] += dp[a - coin];
        }
    }
    dp[amount]
}
```

```csharp
static long CoinChangeWays(int[] coins, int amount)
{
    var dp = new long[amount + 1];
    dp[0] = 1; // 何も使わない1通り
    // 硬貨を外側に置くことで順序の重複を避ける
    foreach (int coin in coins)
    {
        for (int a = coin; a <= amount; a++)
        {
            dp[a] += dp[a - coin];
        }
    }
    return dp[amount];
}
```
