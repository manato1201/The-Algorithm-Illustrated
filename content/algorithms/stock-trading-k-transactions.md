---
name: 株の売買を k 回まで
category: 動的計画法
subcategory: 数列・部分列
complexity: O(日数 × k)
summary: 買って売るのを最大 k 回までにして、いちばんもうかる額を、「持っている・いない」の 2 つの状態だけで求める。
---

## 概要

1 回だけなら、いちばん安い日と、その後の高い日を探せばよい。回数に限りがあると、小さなもうけを 2 つ取るか、大きな 1 つにまとめるかを選ばなければならない。回数ごとに「持っている」「持っていない」の最もよい額を覚えると、日ごとに 1 回見るだけで済む。

## 仕組み

1. 回数 j ごとに、持っている額と、持っていない額を覚える
2. 買う: 1 回少ない「持っていない」から、値段を引く
3. 売る: 同じ回数の「持っている」に、値段を足す
4. 毎日、良い方を残す

## 特性・トレードオフ

- **回数に限りがないとき**: 上がった日の差を全部足すだけ
- **広げると**: 手数料や休みの日も、状態を足せば扱える

## 実装例

`trade([3,2,6,5,0,3,8,4,9],2)` の結果は `13`(図と同じ入力)。

```python
def trade(price: list[int], k: int) -> int:
    have = [-10**9] * (k + 1)
    free = [0] * (k + 1)
    for d in range(len(price)):
        for j in range(1, k + 1):
            have[j] = max(have[j], free[j - 1] - price[d])
            free[j] = max(free[j], have[j] + price[d])
    return free[k]
```

```typescript
function trade(price: number[], k: number): number {
  const have = Array<number>(k + 1).fill(-1e9);
  const free = Array<number>(k + 1).fill(0);
  for (let d = 0; d < price.length; d++) {
    for (let j = 1; j <= k; j++) {
      have[j] = Math.max(have[j], free[j - 1] - price[d]);
      free[j] = Math.max(free[j], have[j] + price[d]);
    }
  }
  return free[k];
}
```

```cpp
#include <algorithm>
#include <vector>

int trade(const std::vector<int>& price, int k) {
    std::vector<int> have(k + 1, -1000000000);
    std::vector<int> free(k + 1, 0);
    for (int d = 0; d < (int)price.size(); d++) {
        for (int j = 1; j <= k; j++) {
            have[j] = std::max(have[j], free[j - 1] - price[d]);
            free[j] = std::max(free[j], have[j] + price[d]);
        }
    }
    return free[k];
}
```

```rust
fn trade(price: &[i32], k: i32) -> i32 {
    let mut have = vec![-1_000_000_000; (k + 1) as usize];
    let mut free = vec![0; (k + 1) as usize];
    for d in 0..price.len() as i32 {
        for j in 1..=k {
            have[j as usize] = have[j as usize].max(free[(j - 1) as usize] - price[d as usize]);
            free[j as usize] = free[j as usize].max(have[j as usize] + price[d as usize]);
        }
    }
    free[k as usize]
}
```

```csharp
static int Trade(List<int> price, int k)
{
    List<int> have = Enumerable.Repeat(-1_000_000_000, k + 1).ToList();
    List<int> free = Enumerable.Repeat(0, k + 1).ToList();
    for (int d = 0; d < price.Count; d++)
    {
        for (int j = 1; j <= k; j++)
        {
            have[j] = Math.Max(have[j], free[j - 1] - price[d]);
            free[j] = Math.Max(free[j], have[j] + price[d]);
        }
    }
    return free[k];
}
```
