---
name: 三角形の最小経路和
category: 動的計画法
subcategory: ナップサック・組合せ最適化
complexity: O(n²)
summary: 三角形に並んだ数値を上から下へ辿り、隣接する数だけを通る経路の合計を最小化する。
---

## 概要

数値が三角形に並び、頂点から底辺まで「真下か右下の隣」だけを通って降りる経路の最小合計を求める問題。行数が増えると経路数は2の累乗で膨らむが、各マスでの最適な続きは「そのマスから下」だけで決まるため、下から上へ畳み込むDPで一気に解ける。格子上の最小経路和の三角形版であり、計算方向(下から上)が自然になる点が特徴である。

## 仕組み

1. 最下行をそのまま `dp` とする(底辺のマスから下はもう進まないので、その値自体が続きの合計)。
2. 1つ上の行のマスjからは、下のjかj+1へ進めるので、`dp[j] = triangle[i][j] + min(dp[j], dp[j+1])` と更新する。
3. これを頂点まで繰り返すと、`dp[0]` に全体の最小合計が残る。
4. 1次元配列を上書きしていくため、追加メモリは最下行の長さだけで済む。

## 特性・トレードオフ

- **計算量**: O(n²)時間(n=行数、要素数は約n²/2)。メモリは O(n)。
- **上から下でも解ける**: 各マスまでの最小合計を保持する方法もあるが、端のマスの分岐が増える。下からの畳み込みの方が分岐が少なく間違いにくい。
- **経路復元**: 選んだ方向を各マスで記録すれば、最適経路そのものも取り出せる。

## 使うときの注意

下の行の `dp[j]` と `dp[j+1]` は、更新前の値(1つ下の行の結果)でなければならない。左から右へ上書きする順序なら、右隣はまだ古い値なので安全である。

## 実装例

```python
def minimum_total(triangle: list[list[int]]) -> int:
    dp = triangle[-1][:]  # 最下行から始める
    for i in range(len(triangle) - 2, -1, -1):
        for j in range(i + 1):
            # 真下か右下の小さい方へ進む
            dp[j] = triangle[i][j] + min(dp[j], dp[j + 1])
    return dp[0]
```

```typescript
function minimumTotal(triangle: number[][]): number {
  const dp = [...triangle[triangle.length - 1]]; // 最下行から始める
  for (let i = triangle.length - 2; i >= 0; i--) {
    for (let j = 0; j <= i; j++) {
      // 真下か右下の小さい方へ進む
      dp[j] = triangle[i][j] + Math.min(dp[j], dp[j + 1]);
    }
  }
  return dp[0];
}
```

```cpp
#include <vector>
#include <algorithm>

int minimumTotal(const std::vector<std::vector<int>>& triangle) {
    std::vector<int> dp = triangle.back();  // 最下行から始める
    for (int i = static_cast<int>(triangle.size()) - 2; i >= 0; i--) {
        for (int j = 0; j <= i; j++) {
            // 真下か右下の小さい方へ進む
            dp[j] = triangle[i][j] + std::min(dp[j], dp[j + 1]);
        }
    }
    return dp[0];
}
```

```rust
fn minimum_total(triangle: &[Vec<i32>]) -> i32 {
    let mut dp = triangle[triangle.len() - 1].clone(); // 最下行から始める
    for i in (0..triangle.len() - 1).rev() {
        for j in 0..=i {
            // 真下か右下の小さい方へ進む
            dp[j] = triangle[i][j] + dp[j].min(dp[j + 1]);
        }
    }
    dp[0]
}
```

```csharp
static int MinimumTotal(int[][] triangle)
{
    var dp = (int[])triangle[triangle.Length - 1].Clone(); // 最下行から始める
    for (int i = triangle.Length - 2; i >= 0; i--)
    {
        for (int j = 0; j <= i; j++)
        {
            // 真下か右下の小さい方へ進む
            dp[j] = triangle[i][j] + Math.Min(dp[j], dp[j + 1]);
        }
    }
    return dp[0];
}
```
