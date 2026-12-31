---
name: その場マージソート(回転)
category: ソート
subcategory: 比較ベース
complexity: O(n log² n)
summary: 別の配列を使わず、区間の回転だけで混ぜるマージソート。
---

## 概要

マージソートの弱点は、混ぜるためにもう 1 本の配列が要ること。左の列の後半と右の列の前半を「回転」で入れ替えると、混ぜる問題が半分の大きさの 2 つに分かれる。C++ の inplace_merge が、メモリの足りないときに使う方法。

## 仕組み

1. 左の列の真ん中の値を選び、右の列の中での位置を二分探索する
2. その間の 2 つの区間を、回転で入れ替える
3. 真ん中の値の左と右で、同じことを繰り返す

## 特性・トレードオフ

- **回転**: 「前を逆順・後ろを逆順・全体を逆順」の 3 回でできる
- **計算量**: 混ぜるのが O(n log n)、全体で O(n log² n)
- **安定性**: 等しい値の扱いをそろえれば安定

## 実装例

`inPlaceMergeSort([4,7,1,8,3,6,2,5])` の結果は `[1,2,3,4,5,6,7,8]`(図と同じ入力)。

```python
def flip(a: list[int], lo: int, hi: int) -> None:
    i = lo
    j = hi - 1
    while i < j:
        a[i], a[j] = a[j], a[i]
        i += 1
        j -= 1


def merge_here(a: list[int], lo: int, mid: int, hi: int) -> None:
    if lo >= mid or mid >= hi:
        return
    if hi - lo == 2:
        if a[mid] < a[lo]:
            a[lo], a[mid] = a[mid], a[lo]
        return
    cut1 = (lo + mid) // 2
    cut2 = mid
    if mid - lo >= hi - mid:
        while cut2 < hi and a[cut2] < a[cut1]:
            cut2 += 1
    else:
        cut2 = (mid + hi) // 2
        cut1 = lo
        while cut1 < mid and a[cut1] <= a[cut2]:
            cut1 += 1
    # 3 回の逆順で、2 つの区間を入れ替える
    flip(a, cut1, mid)
    flip(a, mid, cut2)
    flip(a, cut1, cut2)
    at = cut1 + cut2 - mid
    merge_here(a, lo, cut1, at)
    merge_here(a, at, cut2, hi)


def sort_here(a: list[int], lo: int, hi: int) -> None:
    if hi - lo < 2:
        return
    mid = (lo + hi) // 2
    sort_here(a, lo, mid)
    sort_here(a, mid, hi)
    merge_here(a, lo, mid, hi)


def in_place_merge_sort(a: list[int]) -> list[int]:
    b = a[:]
    sort_here(b, 0, len(b))
    return b
```

```typescript
function flip(a: number[], lo: number, hi: number): void {
  let i = lo;
  let j = hi - 1;
  while (i < j) {
    [a[i], a[j]] = [a[j], a[i]];
    i++;
    j--;
  }
}

function mergeHere(a: number[], lo: number, mid: number, hi: number): void {
  if (lo >= mid || mid >= hi) {
    return;
  }
  if (hi - lo === 2) {
    if (a[mid] < a[lo]) {
      [a[lo], a[mid]] = [a[mid], a[lo]];
    }
    return;
  }
  let cut1 = Math.floor((lo + mid) / 2);
  let cut2 = mid;
  if (mid - lo >= hi - mid) {
    while (cut2 < hi && a[cut2] < a[cut1]) {
      cut2++;
    }
  } else {
    cut2 = Math.floor((mid + hi) / 2);
    cut1 = lo;
    while (cut1 < mid && a[cut1] <= a[cut2]) {
      cut1++;
    }
  }
  // 3 回の逆順で、2 つの区間を入れ替える
  flip(a, cut1, mid);
  flip(a, mid, cut2);
  flip(a, cut1, cut2);
  const at = cut1 + cut2 - mid;
  mergeHere(a, lo, cut1, at);
  mergeHere(a, at, cut2, hi);
}

function sortHere(a: number[], lo: number, hi: number): void {
  if (hi - lo < 2) {
    return;
  }
  const mid = Math.floor((lo + hi) / 2);
  sortHere(a, lo, mid);
  sortHere(a, mid, hi);
  mergeHere(a, lo, mid, hi);
}

function inPlaceMergeSort(a: number[]): number[] {
  const b = [...a];
  sortHere(b, 0, b.length);
  return b;
}
```

```cpp
#include <utility>
#include <vector>

void flip(std::vector<int>& a, int lo, int hi) {
    int i = lo;
    int j = hi - 1;
    while (i < j) {
        std::swap(a[i], a[j]);
        i++;
        j--;
    }
}

void mergeHere(std::vector<int>& a, int lo, int mid, int hi) {
    if (lo >= mid || mid >= hi) {
        return;
    }
    if (hi - lo == 2) {
        if (a[mid] < a[lo]) {
            std::swap(a[lo], a[mid]);
        }
        return;
    }
    int cut1 = (lo + mid) / 2;
    int cut2 = mid;
    if (mid - lo >= hi - mid) {
        while (cut2 < hi && a[cut2] < a[cut1]) {
            cut2++;
        }
    } else {
        cut2 = (mid + hi) / 2;
        cut1 = lo;
        while (cut1 < mid && a[cut1] <= a[cut2]) {
            cut1++;
        }
    }
    // 3 回の逆順で、2 つの区間を入れ替える
    flip(a, cut1, mid);
    flip(a, mid, cut2);
    flip(a, cut1, cut2);
    int at = cut1 + cut2 - mid;
    mergeHere(a, lo, cut1, at);
    mergeHere(a, at, cut2, hi);
}

void sortHere(std::vector<int>& a, int lo, int hi) {
    if (hi - lo < 2) {
        return;
    }
    int mid = (lo + hi) / 2;
    sortHere(a, lo, mid);
    sortHere(a, mid, hi);
    mergeHere(a, lo, mid, hi);
}

std::vector<int> inPlaceMergeSort(const std::vector<int>& a) {
    std::vector<int> b = a;
    sortHere(b, 0, (int)b.size());
    return b;
}
```

```rust
fn flip(a: &mut Vec<i32>, lo: i32, hi: i32) {
    let mut i = lo;
    let mut j = hi - 1;
    while i < j {
        a.swap(i as usize, j as usize);
        i += 1;
        j -= 1;
    }
}

fn merge_here(a: &mut Vec<i32>, lo: i32, mid: i32, hi: i32) {
    if lo >= mid || mid >= hi {
        return;
    }
    if hi - lo == 2 {
        if a[mid as usize] < a[lo as usize] {
            a.swap(lo as usize, mid as usize);
        }
        return;
    }
    let mut cut1 = (lo + mid) / 2;
    let mut cut2 = mid;
    if mid - lo >= hi - mid {
        while cut2 < hi && a[cut2 as usize] < a[cut1 as usize] {
            cut2 += 1;
        }
    } else {
        cut2 = (mid + hi) / 2;
        cut1 = lo;
        while cut1 < mid && a[cut1 as usize] <= a[cut2 as usize] {
            cut1 += 1;
        }
    }
    // 3 回の逆順で、2 つの区間を入れ替える
    flip(a, cut1, mid);
    flip(a, mid, cut2);
    flip(a, cut1, cut2);
    let at = cut1 + cut2 - mid;
    merge_here(a, lo, cut1, at);
    merge_here(a, at, cut2, hi);
}

fn sort_here(a: &mut Vec<i32>, lo: i32, hi: i32) {
    if hi - lo < 2 {
        return;
    }
    let mid = (lo + hi) / 2;
    sort_here(a, lo, mid);
    sort_here(a, mid, hi);
    merge_here(a, lo, mid, hi);
}

fn in_place_merge_sort(a: &[i32]) -> Vec<i32> {
    let mut b = a.to_vec();
    let hi = b.len() as i32;
    sort_here(&mut b, 0, hi);
    b
}
```

```csharp
static void Flip(List<int> a, int lo, int hi)
{
    int i = lo;
    int j = hi - 1;
    while (i < j)
    {
        (a[i], a[j]) = (a[j], a[i]);
        i++;
        j--;
    }
}

static void MergeHere(List<int> a, int lo, int mid, int hi)
{
    if (lo >= mid || mid >= hi)
    {
        return;
    }
    if (hi - lo == 2)
    {
        if (a[mid] < a[lo])
        {
            (a[lo], a[mid]) = (a[mid], a[lo]);
        }
        return;
    }
    int cut1 = (lo + mid) / 2;
    int cut2 = mid;
    if (mid - lo >= hi - mid)
    {
        while (cut2 < hi && a[cut2] < a[cut1])
        {
            cut2++;
        }
    }
    else
    {
        cut2 = (mid + hi) / 2;
        cut1 = lo;
        while (cut1 < mid && a[cut1] <= a[cut2])
        {
            cut1++;
        }
    }
    // 3 回の逆順で、2 つの区間を入れ替える
    Flip(a, cut1, mid);
    Flip(a, mid, cut2);
    Flip(a, cut1, cut2);
    int at = cut1 + cut2 - mid;
    MergeHere(a, lo, cut1, at);
    MergeHere(a, at, cut2, hi);
}

static void SortHere(List<int> a, int lo, int hi)
{
    if (hi - lo < 2)
    {
        return;
    }
    int mid = (lo + hi) / 2;
    SortHere(a, lo, mid);
    SortHere(a, mid, hi);
    MergeHere(a, lo, mid, hi);
}

static List<int> InPlaceMergeSort(List<int> a)
{
    var b = new List<int>(a);
    SortHere(b, 0, b.Count);
    return b;
}
```
