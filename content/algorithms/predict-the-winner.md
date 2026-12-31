---
name: 端から取る 2 人のゲーム
category: 動的計画法
subcategory: 区間分割DP
complexity: O(n²)
summary: 両端のどちらかから交互に数を取るとき、先手が後手に何点差を付けられるかを求める。
---

## 概要

相手も最善を尽くすので、大きい方を取るだけでは勝てない。「自分の点 − 相手の点」という差で考えると、手番が替わるたびに符号が入れ替わるだけになり、2 人の点を別々に持たなくて済む。

## 仕組み

1. 区間が 1 つなら、差はその数
2. 左を取ると「左の数 − 残りの区間の差」、右も同じ
3. 大きい方を選ぶ

## 特性・トレードオフ

- **計算量**: 区間の数だけの O(n²)
- **差で持つ理由**: 相手の番の差は、自分から見ると符号が逆
- **関係**: 2 人で点を取り合うゲーム(ミニマックス)の、区間の形

## 実装例

`gameMargin([3,9,1,2,7])` の結果は `0`(図と同じ入力)。

```python
def game_margin(a: list[int]) -> int:
    n = len(a)
    gap = [[0] * n for _ in range(n)]
    for i in range(n):
        gap[i][i] = a[i]
    for len_ in range(2, n + 1):
        for i in range(n - len_ + 1):
            j = i + len_ - 1
            left = a[i] - gap[i + 1][j]
            right = a[j] - gap[i][j - 1]
            gap[i][j] = max(left, right)
    return gap[0][n - 1]
```

```typescript
function gameMargin(a: number[]): number {
  const n = a.length;
  const gap = Array.from({ length: n }, () => Array<number>(n).fill(0));
  for (let i = 0; i < n; i++) {
    gap[i][i] = a[i];
  }
  for (let len = 2; len <= n; len++) {
    for (let i = 0; i <= n - len; i++) {
      const j = i + len - 1;
      const left = a[i] - gap[i + 1][j];
      const right = a[j] - gap[i][j - 1];
      gap[i][j] = Math.max(left, right);
    }
  }
  return gap[0][n - 1];
}
```

```cpp
#include <algorithm>
#include <vector>

int gameMargin(const std::vector<int>& a) {
    int n = (int)a.size();
    std::vector<std::vector<int>> gap(n, std::vector<int>(n, 0));
    for (int i = 0; i < n; i++) {
        gap[i][i] = a[i];
    }
    for (int len = 2; len <= n; len++) {
        for (int i = 0; i <= n - len; i++) {
            int j = i + len - 1;
            int left = a[i] - gap[i + 1][j];
            int right = a[j] - gap[i][j - 1];
            gap[i][j] = std::max(left, right);
        }
    }
    return gap[0][n - 1];
}
```

```rust
fn game_margin(a: &[i32]) -> i32 {
    let n = a.len() as i32;
    let mut gap = vec![vec![0; n as usize]; n as usize];
    for i in 0..n {
        gap[i as usize][i as usize] = a[i as usize];
    }
    for len in 2..=n {
        for i in 0..=n - len {
            let j = i + len - 1;
            let left = a[i as usize] - gap[(i + 1) as usize][j as usize];
            let right = a[j as usize] - gap[i as usize][(j - 1) as usize];
            gap[i as usize][j as usize] = left.max(right);
        }
    }
    gap[0][(n - 1) as usize]
}
```

```csharp
static int GameMargin(List<int> a)
{
    int n = a.Count;
    List<List<int>> gap = Enumerable.Range(0, n).Select(_ => Enumerable.Repeat(0, n).ToList()).ToList();
    for (int i = 0; i < n; i++)
    {
        gap[i][i] = a[i];
    }
    for (int len = 2; len <= n; len++)
    {
        for (int i = 0; i <= n - len; i++)
        {
            int j = i + len - 1;
            int left = a[i] - gap[i + 1][j];
            int right = a[j] - gap[i][j - 1];
            gap[i][j] = Math.Max(left, right);
        }
    }
    return gap[0][n - 1];
}
```
