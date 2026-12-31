---
name: 組分けの数(第 2 種スターリング数)
category: 動的計画法
subcategory: 数列・部分列
complexity: O(n × k)
summary: n 人を、名前のない k 個の組に分ける方法が何通りあるかを、「最後の 1 人が新しい組を作るか、どこかに入るか」で数える。
---

## 概要

1730 年、スターリングは、べき乗を階段状のかけ算に書き直すときの係数としてこの数を見つけた。後になって、それが「組分けの数」そのものだと分かった。組に名前がないので、同じ分け方を何度も数えないように考えるのが難しいが、最後の 1 人に注目すると一気に整理できる。

## 仕組み

1. n 人目が 1 人で新しい組を作る: 表[n−1][k−1] 通り
2. n 人目が、いまある k 組のどれかに入る: k × 表[n−1][k] 通り
3. 両方を足す

## 特性・トレードオフ

- **横の合計**: 組の数を決めない分け方の数(ベル数)
- **名前のある組なら**: k! を掛ける

## 実装例

`stirling(6,3)` の結果は `90`(図と同じ入力)。

```python
def stirling(n: int, k: int) -> int:
    s = [[0] * (k + 1) for _ in range(n + 1)]
    s[0][0] = 1
    for i in range(1, n + 1):
        for j in range(1, min(i, k) + 1):
            s[i][j] = s[i - 1][j - 1] + j * s[i - 1][j]
    return s[n][k]
```

```typescript
function stirling(n: number, k: number): number {
  const s = Array.from({ length: n + 1 }, () => Array<number>(k + 1).fill(0));
  s[0][0] = 1;
  for (let i = 1; i <= n; i++) {
    for (let j = 1; j <= Math.min(i, k); j++) {
      s[i][j] = s[i - 1][j - 1] + j * s[i - 1][j];
    }
  }
  return s[n][k];
}
```

```cpp
#include <algorithm>
#include <vector>

int stirling(int n, int k) {
    std::vector<std::vector<int>> s(n + 1, std::vector<int>(k + 1, 0));
    s[0][0] = 1;
    for (int i = 1; i <= n; i++) {
        for (int j = 1; j <= std::min(i, k); j++) {
            s[i][j] = s[i - 1][j - 1] + j * s[i - 1][j];
        }
    }
    return s[n][k];
}
```

```rust
fn stirling(n: i32, k: i32) -> i32 {
    let mut s = vec![vec![0; (k + 1) as usize]; (n + 1) as usize];
    s[0][0] = 1;
    for i in 1..=n {
        for j in 1..=i.min(k) {
            s[i as usize][j as usize] = s[(i - 1) as usize][(j - 1) as usize] + j * s[(i - 1) as usize][j as usize];
        }
    }
    s[n as usize][k as usize]
}
```

```csharp
static int Stirling(int n, int k)
{
    List<List<int>> s = Enumerable.Range(0, n + 1).Select(_ => Enumerable.Repeat(0, k + 1).ToList()).ToList();
    s[0][0] = 1;
    for (int i = 1; i <= n; i++)
    {
        for (int j = 1; j <= Math.Min(i, k); j++)
        {
            s[i][j] = s[i - 1][j - 1] + j * s[i - 1][j];
        }
    }
    return s[n][k];
}
```
