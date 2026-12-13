---
name: ダンジョンゲーム(初期体力の最小化)
category: 動的計画法
subcategory: ナップサック・組合せ最適化
complexity: O(mn)
summary: ダメージと回復のある格子を生き延びるために必要な、開始時点の最小体力を逆向きDPで求める。
---

## 概要

格子の各マスにダメージ(負)か回復(正)があり、体力が1以上を保ちながら右下のゴールへ進む。問われるのは経路の合計ではなく「出発時に最低いくらの体力が必要か」である。前向きに進むと「途中で体力が尽きるかどうか」は出発時の体力に依存して決められないため、ゴールから逆向きに「このマスに入る時点で必要な体力」を計算するのが鍵になる。

## 仕組み

1. `dp[i][j]` を「マス(i,j)に入る時点で必要な最小体力」と定義し、ゴール側から逆向きに埋める。
2. 次に進む先は右か下で、必要な体力の小さい方を選ぶ。マスの効果を引いた分がこのマスで必要な体力になる。
3. `dp[i][j] = max(1, min(dp[i+1][j], dp[i][j+1]) - dungeon[i][j])`。回復マスでも必要体力は1未満にはならない。
4. 番兵として、ゴールの右と下に必要体力1を置くと端の分岐が消える。答えは `dp[0][0]`。

## 特性・トレードオフ

- **計算量**: O(mn)時間。1行分に圧縮すればメモリは O(n)。
- **前向きDPが使えない理由**: 「到達時点の残り体力の最大化」と「必要初期体力の最小化」は目的がずれ、残り体力が多くても途中の谷が深い経路がありうる。逆向きに必要量を伝播させることで谷の深さが正しく反映される。
- **二分探索+判定でも解ける**: 初期体力を決めれば前向きに到達可能性を判定できるため、二分探索と組み合わせる方法もある。

## 使うときの注意

`max(1, …)` を忘れると、回復の大きい経路で必要体力が0や負になり、体力0で出発できるという誤った答えになる。

## 実装例

```python
def calculate_minimum_hp(dungeon: list[list[int]]) -> int:
    m, n = len(dungeon), len(dungeon[0])
    inf = 10 ** 9
    # 番兵付きの表をゴール側から逆向きに埋める
    dp = [[inf] * (n + 1) for _ in range(m + 1)]
    dp[m][n - 1] = dp[m - 1][n] = 1
    for i in range(m - 1, -1, -1):
        for j in range(n - 1, -1, -1):
            need = min(dp[i + 1][j], dp[i][j + 1]) - dungeon[i][j]
            dp[i][j] = max(1, need)
    return dp[0][0]
```

```typescript
function calculateMinimumHp(dungeon: number[][]): number {
  const m = dungeon.length, n = dungeon[0].length;
  // 番兵付きの表をゴール側から逆向きに埋める
  const dp = Array.from({ length: m + 1 },
    () => new Array<number>(n + 1).fill(Number.MAX_SAFE_INTEGER));
  dp[m][n - 1] = 1;
  dp[m - 1][n] = 1;
  for (let i = m - 1; i >= 0; i--) {
    for (let j = n - 1; j >= 0; j--) {
      const need = Math.min(dp[i + 1][j], dp[i][j + 1]) - dungeon[i][j];
      dp[i][j] = Math.max(1, need);
    }
  }
  return dp[0][0];
}
```

```cpp
#include <vector>
#include <algorithm>

int calculateMinimumHp(const std::vector<std::vector<int>>& dungeon) {
    int m = static_cast<int>(dungeon.size());
    int n = static_cast<int>(dungeon[0].size());
    const int INF = 1e9;
    // 番兵付きの表をゴール側から逆向きに埋める
    std::vector<std::vector<int>> dp(m + 1, std::vector<int>(n + 1, INF));
    dp[m][n - 1] = dp[m - 1][n] = 1;
    for (int i = m - 1; i >= 0; i--) {
        for (int j = n - 1; j >= 0; j--) {
            int need = std::min(dp[i + 1][j], dp[i][j + 1]) - dungeon[i][j];
            dp[i][j] = std::max(1, need);
        }
    }
    return dp[0][0];
}
```

```rust
fn calculate_minimum_hp(dungeon: &[Vec<i32>]) -> i32 {
    let (m, n) = (dungeon.len(), dungeon[0].len());
    // 番兵付きの表をゴール側から逆向きに埋める
    let mut dp = vec![vec![i32::MAX / 2; n + 1]; m + 1];
    dp[m][n - 1] = 1;
    dp[m - 1][n] = 1;
    for i in (0..m).rev() {
        for j in (0..n).rev() {
            let need = dp[i + 1][j].min(dp[i][j + 1]) - dungeon[i][j];
            dp[i][j] = need.max(1);
        }
    }
    dp[0][0]
}
```

```csharp
static int CalculateMinimumHp(int[][] dungeon)
{
    int m = dungeon.Length, n = dungeon[0].Length;
    // 番兵付きの表をゴール側から逆向きに埋める
    var dp = new int[m + 1, n + 1];
    for (int i = 0; i <= m; i++)
        for (int j = 0; j <= n; j++)
            dp[i, j] = int.MaxValue / 2;
    dp[m, n - 1] = 1;
    dp[m - 1, n] = 1;
    for (int i = m - 1; i >= 0; i--)
    {
        for (int j = n - 1; j >= 0; j--)
        {
            int need = Math.Min(dp[i + 1, j], dp[i, j + 1]) - dungeon[i][j];
            dp[i, j] = Math.Max(1, need);
        }
    }
    return dp[0, 0];
}
```
