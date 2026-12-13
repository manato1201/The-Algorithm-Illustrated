---
name: 格子上の最小経路和
category: 動的計画法
subcategory: ナップサック・組合せ最適化
complexity: O(mn)
summary: 右と下だけに進める格子で、左上から右下までの経路の合計を最小化する。
---

## 概要

数値の書かれた格子を左上から右下まで、右か下への移動だけで進むとき、通ったマスの合計を最小にする問題。経路の総数は組み合わせ爆発を起こすが、「そのマスまでの最小合計」は上と左のどちらから来たかだけで決まるため、表を1回なめるだけで済む。画像処理の継ぎ目彫刻(シームカービング)や、コスト付き格子移動の基礎になる考え方である。

## 仕組み

1. `dp[i][j]` を「左上からマス(i,j)までの最小合計」と定義する。
2. 到達経路は上(i-1,j)か左(i,j-1)から来るしかないので、`dp[i][j] = grid[i][j] + min(dp[i-1][j], dp[i][j-1])`。
3. 最上行は左から、最左列は上からしか来られないので累積和になる。
4. 右下の `dp[m-1][n-1]` が答えになる。

## 特性・トレードオフ

- **計算量**: O(mn)時間。1行分だけ保持すればメモリは O(n)。
- **経路の復元**: 合計だけでなく経路自体が必要なら、各マスで選んだ方向を記録するか、表を右下から逆に辿る。
- **移動方向が増えると話が変わる**: 上や左にも戻れる場合はDPの順序が決まらず、最短路アルゴリズム(ダイクストラ法など)の出番になる。

## 使うときの注意

負の値があっても、移動が右と下だけなら閉路ができないためDPで正しく解ける。負辺で壊れるのはダイクストラ法の方である。

## 実装例

```python
def min_path_sum(grid: list[list[int]]) -> int:
    m, n = len(grid), len(grid[0])
    dp = [[0] * n for _ in range(m)]
    for i in range(m):
        for j in range(n):
            if i == 0 and j == 0:
                dp[i][j] = grid[i][j]
            elif i == 0:
                dp[i][j] = dp[i][j - 1] + grid[i][j]
            elif j == 0:
                dp[i][j] = dp[i - 1][j] + grid[i][j]
            else:
                dp[i][j] = min(dp[i - 1][j], dp[i][j - 1]) + grid[i][j]
    return dp[m - 1][n - 1]
```

```typescript
function minPathSum(grid: number[][]): number {
  const m = grid.length, n = grid[0].length;
  const dp = Array.from({ length: m }, () => new Array<number>(n).fill(0));
  for (let i = 0; i < m; i++) {
    for (let j = 0; j < n; j++) {
      if (i === 0 && j === 0) dp[i][j] = grid[i][j];
      else if (i === 0) dp[i][j] = dp[i][j - 1] + grid[i][j];
      else if (j === 0) dp[i][j] = dp[i - 1][j] + grid[i][j];
      else dp[i][j] = Math.min(dp[i - 1][j], dp[i][j - 1]) + grid[i][j];
    }
  }
  return dp[m - 1][n - 1];
}
```

```cpp
#include <vector>
#include <algorithm>

int minPathSum(const std::vector<std::vector<int>>& grid) {
    int m = static_cast<int>(grid.size());
    int n = static_cast<int>(grid[0].size());
    std::vector<std::vector<int>> dp(m, std::vector<int>(n, 0));
    for (int i = 0; i < m; i++) {
        for (int j = 0; j < n; j++) {
            if (i == 0 && j == 0) dp[i][j] = grid[i][j];
            else if (i == 0) dp[i][j] = dp[i][j - 1] + grid[i][j];
            else if (j == 0) dp[i][j] = dp[i - 1][j] + grid[i][j];
            else dp[i][j] = std::min(dp[i - 1][j], dp[i][j - 1]) + grid[i][j];
        }
    }
    return dp[m - 1][n - 1];
}
```

```rust
fn min_path_sum(grid: &[Vec<i32>]) -> i32 {
    let (m, n) = (grid.len(), grid[0].len());
    let mut dp = vec![vec![0i32; n]; m];
    for i in 0..m {
        for j in 0..n {
            dp[i][j] = grid[i][j]
                + match (i, j) {
                    (0, 0) => 0,
                    (0, _) => dp[i][j - 1],
                    (_, 0) => dp[i - 1][j],
                    _ => dp[i - 1][j].min(dp[i][j - 1]),
                };
        }
    }
    dp[m - 1][n - 1]
}
```

```csharp
static int MinPathSum(int[][] grid)
{
    int m = grid.Length, n = grid[0].Length;
    var dp = new int[m, n];
    for (int i = 0; i < m; i++)
    {
        for (int j = 0; j < n; j++)
        {
            if (i == 0 && j == 0) dp[i, j] = grid[i][j];
            else if (i == 0) dp[i, j] = dp[i, j - 1] + grid[i][j];
            else if (j == 0) dp[i, j] = dp[i - 1, j] + grid[i][j];
            else dp[i, j] = Math.Min(dp[i - 1, j], dp[i, j - 1]) + grid[i][j];
        }
    }
    return dp[m - 1, n - 1];
}
```
