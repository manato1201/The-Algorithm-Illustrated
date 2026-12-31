---
name: "2 つの都市への振り分け"
category: 貪欲法
subcategory: 基本貪欲法
complexity: O(n log n)
summary: "2n 人を半分ずつ 2 つの都市へ送るとき、費用の合計を最小にする。"
---

## 概要

まず全員を A 市へ送ると考える。そのうち半分を B 市へ変えるとき、変えると得になる人から選べばよい。見るべきなのは費用そのものではなく「差」だと気づくのが鍵。

## 仕組み

1. 全員について「B の費用 − A の費用」を計算する
2. 差の小さい順に並べる
3. 前の半分を B 市、残りを A 市へ送る

## 特性・トレードオフ

- **計算量**: 並べ替えの O(n log n)
- **考え方**: 基準を 1 つ決めて、そこからの差だけを見る
- **半分ずつという決まりがなければ**: 1 人ずつ安い方を選ぶだけ

## 実装例

`twoCities([[10,20],[30,200],[400,50],[30,20],[90,60],[70,80]])` の結果は `240`(図と同じ入力)。

```python
def two_cities(cost: list[list[int]]) -> int:
    cost = [row[:] for row in cost]
    half = len(cost) // 2
    cost.sort(key=lambda x: x[1] - x[0])
    total = 0
    for i in range(len(cost)):
        total += cost[i][1] if i < half else cost[i][0]
    return total
```

```typescript
function twoCities(cost: number[][]): number {
  cost = cost.map((row) => [...row]);
  const half = Math.floor(cost.length / 2);
  cost.sort((x, y) => x[1] - x[0] - (y[1] - y[0]));
  let total = 0;
  for (let i = 0; i < cost.length; i++) {
    total += i < half ? cost[i][1] : cost[i][0];
  }
  return total;
}
```

```cpp
#include <algorithm>
#include <vector>

int twoCities(std::vector<std::vector<int>> cost) {
    int half = (int)cost.size() / 2;
    std::stable_sort(cost.begin(), cost.end(), [&](const auto& x, const auto& y) { return x[1] - x[0] < y[1] - y[0]; });
    int total = 0;
    for (int i = 0; i < (int)cost.size(); i++) {
        total += i < half ? cost[i][1] : cost[i][0];
    }
    return total;
}
```

```rust
fn two_cities(cost: &[Vec<i32>]) -> i32 {
    let mut cost = cost.to_vec();
    let half = cost.len() as i32 / 2;
    cost.sort_by_key(|x| x[1] - x[0]);
    let mut total: i32 = 0;
    for i in 0..cost.len() as i32 {
        total += if i < half { cost[i as usize][1] } else { cost[i as usize][0] };
    }
    total
}
```

```csharp
static int TwoCities(List<List<int>> cost)
{
    cost = cost.Select(row => new List<int>(row)).ToList();
    int half = cost.Count / 2;
    cost = cost.OrderBy(x => x[1] - x[0]).ToList();
    int total = 0;
    for (int i = 0; i < cost.Count; i++)
    {
        total += i < half ? cost[i][1] : cost[i][0];
    }
    return total;
}
```
