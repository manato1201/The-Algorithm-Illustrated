---
name: 両はしから取るゲーム
category: 動的計画法
subcategory: 区間分割DP
complexity: O(n²)
summary: 並んだコインを 2 人が両はしから交代で取るとき、相手も最善を尽くすとして、先手が取れる最大の合計を区間ごとに求める。
---

## 概要

大きい方を取るだけでは負けることがある。取った後に、相手がもっと大きい物を取れるようになるからだ。「残った並びで、手番の人がどれだけ多く取れるか」を短い並びから順に表に入れていけば、相手の手を読み切れる。ゲームの読みと、区間の計算が重なる問題。

## 仕組み

1. 差[i][j] = i〜j が残ったときの、手番の人と相手の差の最大
2. 左を取る: 値[i] − 差[i+1][j]
3. 右を取る: 値[j] − 差[i][j−1]
4. 先手の取り分 = (合計 + 差) ÷ 2

## 特性・トレードオフ

- **枚数が偶数なら**: 先手は、奇数番目だけか偶数番目だけを取り続けられるので負けない

## 実装例

`bestTake([5,3,7,10,2,8])` の結果は `21`(図と同じ入力)。

```python
def best_take(coins: list[int]) -> int:
    n = len(coins)
    gap = [[0] * n for _ in range(n)]
    all = 0
    for i in range(n):
        gap[i][i] = coins[i]
        all += coins[i]
    for len_ in range(2, n + 1):
        i = 0
        while i + len_ <= n:
            j = i + len_ - 1
            l = coins[i] - gap[i + 1][j]
            r = coins[j] - gap[i][j - 1]
            gap[i][j] = max(l, r)
            i += 1
    out = (all + gap[0][n - 1]) // 2
    return out
```

```typescript
function bestTake(coins: number[]): number {
  const n = coins.length;
  const gap = Array.from({ length: n }, () => Array<number>(n).fill(0));
  let all = 0;
  for (let i = 0; i < n; i++) {
    gap[i][i] = coins[i];
    all += coins[i];
  }
  for (let len = 2; len <= n; len++) {
    for (let i = 0; i + len <= n; i++) {
      const j = i + len - 1;
      const l = coins[i] - gap[i + 1][j];
      const r = coins[j] - gap[i][j - 1];
      gap[i][j] = Math.max(l, r);
    }
  }
  const out = Math.floor((all + gap[0][n - 1]) / 2);
  return out;
}
```

```cpp
#include <algorithm>
#include <vector>

int bestTake(const std::vector<int>& coins) {
    int n = (int)coins.size();
    std::vector<std::vector<int>> gap(n, std::vector<int>(n, 0));
    int all = 0;
    for (int i = 0; i < n; i++) {
        gap[i][i] = coins[i];
        all += coins[i];
    }
    for (int len = 2; len <= n; len++) {
        for (int i = 0; i + len <= n; i++) {
            int j = i + len - 1;
            int l = coins[i] - gap[i + 1][j];
            int r = coins[j] - gap[i][j - 1];
            gap[i][j] = std::max(l, r);
        }
    }
    int out = (all + gap[0][n - 1]) / 2;
    return out;
}
```

```rust
fn best_take(coins: &[i32]) -> i32 {
    let n = coins.len() as i32;
    let mut gap = vec![vec![0; n as usize]; n as usize];
    let mut all: i32 = 0;
    for i in 0..n {
        gap[i as usize][i as usize] = coins[i as usize];
        all += coins[i as usize];
    }
    for len in 2..=n {
        let mut i: i32 = 0;
        while i + len <= n {
            let j = i + len - 1;
            let l = coins[i as usize] - gap[(i + 1) as usize][j as usize];
            let r = coins[j as usize] - gap[i as usize][(j - 1) as usize];
            gap[i as usize][j as usize] = l.max(r);
            i += 1;
        }
    }
    let out = (all + gap[0][(n - 1) as usize]) / 2;
    out
}
```

```csharp
static int BestTake(List<int> coins)
{
    int n = coins.Count;
    List<List<int>> gap = Enumerable.Range(0, n).Select(_ => Enumerable.Repeat(0, n).ToList()).ToList();
    int all = 0;
    for (int i = 0; i < n; i++)
    {
        gap[i][i] = coins[i];
        all += coins[i];
    }
    for (int len = 2; len <= n; len++)
    {
        for (int i = 0; i + len <= n; i++)
        {
            int j = i + len - 1;
            int l = coins[i] - gap[i + 1][j];
            int r = coins[j] - gap[i][j - 1];
            gap[i][j] = Math.Max(l, r);
        }
    }
    int @out = (all + gap[0][n - 1]) / 2;
    return @out;
}
```
