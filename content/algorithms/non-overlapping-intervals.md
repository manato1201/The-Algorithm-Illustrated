---
name: 重ならないように取り除く
category: 貪欲法
subcategory: 基本貪欲法
complexity: O(n log n)
summary: 重なりがなくなるように取り除く区間の数を、最小にする。
---

## 概要

残せる区間を最大にするのと同じ問題。重なった 2 つのうち、終わりが遅い方を捨てれば、後の区間とぶつかりにくい。「早く終わるものを残す」という、区間の問題でいつも出てくる考え。

## 仕組み

1. 区間を終わりの順に並べる
2. 最後に残した区間の終わりより後に始まれば、残す
3. 重なっていれば取り除く

## 特性・トレードオフ

- **計算量**: 並べ替えの O(n log n)
- **始まりの順だと**: 長い区間を最初に選んでしまい、失敗する
- **関係**: 残る数は区間スケジューリング問題の答え

## 実装例

`removeOverlaps([[1,8],[2,4],[3,6],[5,7],[6,11],[9,10]])` の結果は `3`(図と同じ入力)。

```python
def remove_overlaps(list_: list[list[int]]) -> int:
    list_ = [row[:] for row in list_]
    list_.sort(key=lambda x: x[1])
    end = 0
    removed = 0
    for a, b in list_:
        ok = a >= end
        if ok:
            end = b
        else:
            removed += 1
    return removed
```

```typescript
function removeOverlaps(list: number[][]): number {
  list = list.map((row) => [...row]);
  list.sort((x, y) => x[1] - y[1]);
  let end = 0;
  let removed = 0;
  for (const [a, b] of list) {
    const ok = a >= end;
    if (ok) {
      end = b;
    } else {
      removed++;
    }
  }
  return removed;
}
```

```cpp
#include <algorithm>
#include <vector>

int removeOverlaps(std::vector<std::vector<int>> list) {
    std::stable_sort(list.begin(), list.end(), [&](const auto& x, const auto& y) { return x[1] < y[1]; });
    int end = 0;
    int removed = 0;
    for (const auto& item : list) {
        int a = item[0], b = item[1];
        bool ok = a >= end;
        if (ok) {
            end = b;
        } else {
            removed++;
        }
    }
    return removed;
}
```

```rust
fn remove_overlaps(list: &[Vec<i32>]) -> i32 {
    let mut list = list.to_vec();
    list.sort_by_key(|x| x[1]);
    let mut end: i32 = 0;
    let mut removed: i32 = 0;
    for item in &list {
        let (a, b) = (item[0], item[1]);
        let ok = a >= end;
        if ok {
            end = b;
        } else {
            removed += 1;
        }
    }
    removed
}
```

```csharp
static int RemoveOverlaps(List<List<int>> list)
{
    list = list.Select(row => new List<int>(row)).ToList();
    list = list.OrderBy(x => x[1]).ToList();
    int end = 0;
    int removed = 0;
    foreach (var item in list)
    {
        int a = item[0], b = item[1];
        bool ok = a >= end;
        if (ok)
        {
            end = b;
        }
        else
        {
            removed++;
        }
    }
    return removed;
}
```
