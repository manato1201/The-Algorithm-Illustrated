---
name: 回転した配列の二分探索
category: 探索
subcategory: 配列探索
complexity: O(log n)
summary: 途中で切って前後を入れ替えた整列配列から、二分探索で値を探す。
---

## 概要

整列した配列を途中で回すと、全体としては整列していない。それでも、真ん中で分けると「どちらか片方は必ず整列している」。その片方に値が入るかどうかだけを見れば、半分を捨てられる。

## 仕組み

1. 真ん中の値と左端を比べ、左半分が整列しているかを知る
2. 整列している側の範囲に探す値が入るなら、そちらへ
3. 入らないなら、反対側へ進む

## 特性・トレードオフ

- **計算量**: O(log n)。同じ値が混ざると、最悪 O(n) になる
- **応用**: 同じ考えで「切れ目の位置(最小値)」も求められる
- **実例**: 輪のように使う記録(リングバッファ)から時刻を探すとき

## 実装例

`searchRotated([9,11,13,14,16,18,1,2,4,5,6,8],5)` の結果は `9`(図と同じ入力)。

```python
def search_rotated(a: list[int], x: int) -> int:
    lo = 0
    hi = len(a) - 1
    while lo <= hi:
        mid = (lo + hi) // 2
        if a[mid] == x:
            return mid
        left_sorted = a[lo] <= a[mid]
        if left_sorted:
            if a[lo] <= x and x < a[mid]:
                hi = mid - 1
            else:
                lo = mid + 1
        else:
            if a[mid] < x and x <= a[hi]:
                lo = mid + 1
            else:
                hi = mid - 1
    return -1
```

```typescript
function searchRotated(a: number[], x: number): number {
  let lo = 0;
  let hi = a.length - 1;
  while (lo <= hi) {
    const mid = Math.floor((lo + hi) / 2);
    if (a[mid] === x) {
      return mid;
    }
    const leftSorted = a[lo] <= a[mid];
    if (leftSorted) {
      if (a[lo] <= x && x < a[mid]) {
        hi = mid - 1;
      } else {
        lo = mid + 1;
      }
    } else {
      if (a[mid] < x && x <= a[hi]) {
        lo = mid + 1;
      } else {
        hi = mid - 1;
      }
    }
  }
  return -1;
}
```

```cpp
#include <vector>

int searchRotated(const std::vector<int>& a, int x) {
    int lo = 0;
    int hi = (int)a.size() - 1;
    while (lo <= hi) {
        int mid = (lo + hi) / 2;
        if (a[mid] == x) {
            return mid;
        }
        bool leftSorted = a[lo] <= a[mid];
        if (leftSorted) {
            if (a[lo] <= x && x < a[mid]) {
                hi = mid - 1;
            } else {
                lo = mid + 1;
            }
        } else {
            if (a[mid] < x && x <= a[hi]) {
                lo = mid + 1;
            } else {
                hi = mid - 1;
            }
        }
    }
    return -1;
}
```

```rust
fn search_rotated(a: &[i32], x: i32) -> i32 {
    let mut lo: i32 = 0;
    let mut hi = a.len() as i32 - 1;
    while lo <= hi {
        let mid = (lo + hi) / 2;
        if a[mid as usize] == x {
            return mid;
        }
        let left_sorted = a[lo as usize] <= a[mid as usize];
        if left_sorted {
            if a[lo as usize] <= x && x < a[mid as usize] {
                hi = mid - 1;
            } else {
                lo = mid + 1;
            }
        } else {
            if a[mid as usize] < x && x <= a[hi as usize] {
                lo = mid + 1;
            } else {
                hi = mid - 1;
            }
        }
    }
    -1
}
```

```csharp
static int SearchRotated(List<int> a, int x)
{
    int lo = 0;
    int hi = a.Count - 1;
    while (lo <= hi)
    {
        int mid = (lo + hi) / 2;
        if (a[mid] == x)
        {
            return mid;
        }
        bool leftSorted = a[lo] <= a[mid];
        if (leftSorted)
        {
            if (a[lo] <= x && x < a[mid])
            {
                hi = mid - 1;
            }
            else
            {
                lo = mid + 1;
            }
        }
        else
        {
            if (a[mid] < x && x <= a[hi])
            {
                lo = mid + 1;
            }
            else
            {
                hi = mid - 1;
            }
        }
    }
    return -1;
}
```
