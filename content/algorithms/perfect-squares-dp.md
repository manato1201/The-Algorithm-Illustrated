---
name: 平方数の和の最小個数
category: 動的計画法
subcategory: ナップサック・組合せ最適化
complexity: O(n√n)
summary: 整数を平方数の和で表すとき、必要な平方数の個数の最小値を求める。
---

## 概要

12は4+4+4と3個の平方数で表せるが、9+1+1+1では4個かかる。大きい平方数から貪欲に使う方法は常に最適とは限らないため、「残りの数に対する最小個数」という部分問題を小さい方から積み上げるDPが確実である。硬貨交換問題で額面が平方数になった形とも見なせる。任意の自然数は高々4個の平方数の和で表せるというラグランジュの四平方定理が知られており、答えは1から4のいずれかになる。

## 仕組み

1. `dp[i]` を「iを表すのに必要な平方数の最小個数」とし、`dp[0]=0` とする。
2. i以下の平方数s²を1個使うと、残りは `dp[i-s²]+1` 個で表せる。
3. すべてのsについて最小値を取り、`dp[i] = min(dp[i-s²]) + 1` とする。
4. `dp[n]` が答えになる。

## 特性・トレードオフ

- **計算量**: O(n√n)時間、O(n)メモリ。各iで試す平方数は√n個まで。
- **答えの範囲**: 四平方定理により答えは最大で4。ただし「どの平方数の組み合わせか」や、条件を変えた亜種(立方数など)ではDPの汎用性が効く。
- **幅優先探索でも解ける**: 残り数を節点とするグラフの最短路としても定式化できる。

## 使うときの注意

貪欲に最大の平方数を使うと、12に対して9+1+1+1の4個となり最適の3個を逃す。反例として覚えておくとよい。

## 実装例

```python
def num_squares(n: int) -> int:
    dp = [10 ** 9] * (n + 1)
    dp[0] = 0
    for i in range(1, n + 1):
        s = 1
        while s * s <= i:
            dp[i] = min(dp[i], dp[i - s * s] + 1)
            s += 1
    return dp[n]
```

```typescript
function numSquares(n: number): number {
  const dp = new Array<number>(n + 1).fill(Number.MAX_SAFE_INTEGER);
  dp[0] = 0;
  for (let i = 1; i <= n; i++) {
    for (let s = 1; s * s <= i; s++) {
      dp[i] = Math.min(dp[i], dp[i - s * s] + 1);
    }
  }
  return dp[n];
}
```

```cpp
#include <vector>
#include <algorithm>

int numSquares(int n) {
    const int INF = 1e9;
    std::vector<int> dp(n + 1, INF);
    dp[0] = 0;
    for (int i = 1; i <= n; i++) {
        for (int s = 1; s * s <= i; s++) {
            dp[i] = std::min(dp[i], dp[i - s * s] + 1);
        }
    }
    return dp[n];
}
```

```rust
fn num_squares(n: usize) -> i32 {
    let mut dp = vec![i32::MAX / 2; n + 1];
    dp[0] = 0;
    for i in 1..=n {
        let mut s = 1;
        while s * s <= i {
            dp[i] = dp[i].min(dp[i - s * s] + 1);
            s += 1;
        }
    }
    dp[n]
}
```

```csharp
static int NumSquares(int n)
{
    var dp = new int[n + 1];
    for (int i = 0; i <= n; i++) dp[i] = int.MaxValue / 2;
    dp[0] = 0;
    for (int i = 1; i <= n; i++)
    {
        for (int s = 1; s * s <= i; s++)
        {
            dp[i] = Math.Min(dp[i], dp[i - s * s] + 1);
        }
    }
    return dp[n];
}
```
