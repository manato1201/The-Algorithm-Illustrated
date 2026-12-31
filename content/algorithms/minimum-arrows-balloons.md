---
name: 風船を割る矢の数
category: 貪欲法
subcategory: 基本貪欲法
complexity: O(n log n)
summary: 横に広がる風船を、縦に撃つ矢で全部割るとき、矢の数を最小にする。
---

## 概要

いちばん早く終わる風船は、どこかで必ず割らなければならない。それなら、その右端を撃つのがいちばん得で、重なる風船を最も多く巻き込める。点で区間を刺す問題の、わかりやすい言いかえ。

## 仕組み

1. 風船を右端の順に並べる
2. まだ割れていない最初の風船の、右端を撃つ
3. その矢が当たる風船は、全部飛ばす

## 特性・トレードオフ

- **計算量**: 並べ替えの O(n log n)
- **同じ問題**: 区間点被覆問題
- **矢の数**: 互いに重ならない風船の最大の数と等しい

## 実装例

`arrows([[10,16],[2,8],[1,6],[7,12],[13,18],[5,7]])` の結果は `3`(図と同じ入力)。

```python
def arrows(list_: list[list[int]]) -> int:
    list_ = [row[:] for row in list_]
    list_.sort(key=lambda x: x[1])
    count = 0
    at = -1
    for i in range(len(list_)):
        miss = list_[i][0] > at
        if miss:
            at = list_[i][1]
            count += 1
    return count
```

```typescript
function arrows(list: number[][]): number {
  list = list.map((row) => [...row]);
  list.sort((x, y) => x[1] - y[1]);
  let count = 0;
  let at = -1;
  for (let i = 0; i < list.length; i++) {
    const miss = list[i][0] > at;
    if (miss) {
      at = list[i][1];
      count++;
    }
  }
  return count;
}
```

```cpp
#include <algorithm>
#include <vector>

int arrows(std::vector<std::vector<int>> list) {
    std::stable_sort(list.begin(), list.end(), [&](const auto& x, const auto& y) { return x[1] < y[1]; });
    int count = 0;
    int at = -1;
    for (int i = 0; i < (int)list.size(); i++) {
        bool miss = list[i][0] > at;
        if (miss) {
            at = list[i][1];
            count++;
        }
    }
    return count;
}
```

```rust
fn arrows(list: &[Vec<i32>]) -> i32 {
    let mut list = list.to_vec();
    list.sort_by_key(|x| x[1]);
    let mut count: i32 = 0;
    let mut at: i32 = -1;
    for i in 0..list.len() as i32 {
        let miss = list[i as usize][0] > at;
        if miss {
            at = list[i as usize][1];
            count += 1;
        }
    }
    count
}
```

```csharp
static int Arrows(List<List<int>> list)
{
    list = list.Select(row => new List<int>(row)).ToList();
    list = list.OrderBy(x => x[1]).ToList();
    int count = 0;
    int at = -1;
    for (int i = 0; i < list.Count; i++)
    {
        bool miss = list[i][0] > at;
        if (miss)
        {
            at = list[i][1];
            count++;
        }
    }
    return count;
}
```
