---
name: 家の塗装問題
category: 動的計画法
subcategory: 数列・部分列
complexity: O(n)
summary: 隣り合う家を同じ色にできない条件で、3色の塗装コストの合計を最小化する。
---

## 概要

一列に並んだ家を3色で塗り、隣り合う家は同じ色にできないとき、塗装コストの合計を最小にする問題。各家の色ごとにコストが違うため、「安い色を交互に使う」単純な方法は最適とは限らない。状態が「直前の家の色」だけに集約できることがDPの鍵で、状態遷移型DPの入門として扱いやすい。

## 仕組み

1. `dp[c]` を「直前の家を色cで塗ったときの、そこまでの最小コスト」とする。
2. 次の家を色cで塗る場合、直前はc以外の2色のどちらかで、安い方を選ぶ: `new[c] = cost[c] + min(dp[他の2色])`。
3. 家ごとに3色分を更新し、最後に3色の最小値を取る。
4. 保持するのは直前の家の3値だけなので、メモリは定数で済む。

## 特性・トレードオフ

- **計算量**: O(n)時間、O(1)メモリ。色がk色の場合、各色で他の全色を走査すると O(nk²) になるが、直前の最小値と2番目に小さい値を先に求めておけば O(nk) にできる。
- **状態の設計が本質**: 「直前の色」さえ分かれば将来のコストは過去と切り離せる、という状態の切り方がDPの核心である。
- **色の復元**: 各家で選んだ色を記録すれば、最適な塗り方自体も取り出せる。

## 使うときの注意

更新は3色同時に(古いdpを参照して)行うこと。1色ずつ上書きすると、同じ家の色を直前の色として誤って参照してしまう。

## 実装例

```python
def min_cost_paint(costs: list[list[int]]) -> int:
    dp = costs[0][:]  # 直前の家を各色で塗った最小コスト
    for i in range(1, len(costs)):
        dp = [
            costs[i][0] + min(dp[1], dp[2]),
            costs[i][1] + min(dp[0], dp[2]),
            costs[i][2] + min(dp[0], dp[1]),
        ]
    return min(dp)
```

```typescript
function minCostPaint(costs: number[][]): number {
  let dp = [...costs[0]]; // 直前の家を各色で塗った最小コスト
  for (let i = 1; i < costs.length; i++) {
    dp = [
      costs[i][0] + Math.min(dp[1], dp[2]),
      costs[i][1] + Math.min(dp[0], dp[2]),
      costs[i][2] + Math.min(dp[0], dp[1]),
    ];
  }
  return Math.min(...dp);
}
```

```cpp
#include <vector>
#include <algorithm>

int minCostPaint(const std::vector<std::vector<int>>& costs) {
    std::vector<int> dp = costs[0];  // 直前の家を各色で塗った最小コスト
    for (size_t i = 1; i < costs.size(); i++) {
        dp = {
            costs[i][0] + std::min(dp[1], dp[2]),
            costs[i][1] + std::min(dp[0], dp[2]),
            costs[i][2] + std::min(dp[0], dp[1]),
        };
    }
    return *std::min_element(dp.begin(), dp.end());
}
```

```rust
fn min_cost_paint(costs: &[Vec<i32>]) -> i32 {
    let mut dp = costs[0].clone(); // 直前の家を各色で塗った最小コスト
    for i in 1..costs.len() {
        dp = vec![
            costs[i][0] + dp[1].min(dp[2]),
            costs[i][1] + dp[0].min(dp[2]),
            costs[i][2] + dp[0].min(dp[1]),
        ];
    }
    *dp.iter().min().unwrap()
}
```

```csharp
static int MinCostPaint(int[][] costs)
{
    var dp = (int[])costs[0].Clone(); // 直前の家を各色で塗った最小コスト
    for (int i = 1; i < costs.Length; i++)
    {
        dp = new[]
        {
            costs[i][0] + Math.Min(dp[1], dp[2]),
            costs[i][1] + Math.Min(dp[0], dp[2]),
            costs[i][2] + Math.Min(dp[0], dp[1]),
        };
    }
    return Math.Min(dp[0], Math.Min(dp[1], dp[2]));
}
```
