---
name: 両側選択ソート
category: ソート
subcategory: 比較ベース
complexity: O(n²)
summary: "1 回見渡すたびに最小と最大を同時に見つけ、両端に置いていくソート。"
---

## 概要

選択ソートは 1 回の見渡しで 1 個しか決まらない。どうせ全部を見るなら最大も覚えておこう、という改良で、見渡す回数が半分になる。

## 仕組み

1. 残りの範囲を見渡して、最小の場所と最大の場所を覚える
2. 最小を左端に入れ替える
3. 最大が左端にあったときは、入れ替えで動いた先に読みかえてから、右端に入れ替える
4. 範囲を両側から 1 つずつ縮める

## 特性・トレードオフ

- **計算量**: 見渡しは n/2 回だが、1 回に 2 つと比べるので O(n²) のまま
- **落とし穴**: 最大がちょうど左端にあると、最小との入れ替えで場所が動く
- **安定性**: 安定ではない

## 実装例

`doubleSelectionSort([9,3,7,1,8,2,5])` の結果は `[1,2,3,5,7,8,9]`(図と同じ入力)。

```python
def double_selection_sort(a: list[int]) -> list[int]:
    a = a[:]
    lo = 0
    hi = len(a) - 1
    while lo < hi:
        small = lo
        large = lo
        for i in range(lo, hi + 1):
            if a[i] < a[small]:
                small = i
            if a[i] > a[large]:
                large = i
        a[lo], a[small] = a[small], a[lo]
        # 最大が左端にあったなら、いまの入れ替えで small の場所へ動いている
        if large == lo:
            large = small
        a[hi], a[large] = a[large], a[hi]
        lo += 1
        hi -= 1
    return a
```

```typescript
function doubleSelectionSort(a: number[]): number[] {
  a = [...a];
  let lo = 0;
  let hi = a.length - 1;
  while (lo < hi) {
    let small = lo;
    let large = lo;
    for (let i = lo; i <= hi; i++) {
      if (a[i] < a[small]) {
        small = i;
      }
      if (a[i] > a[large]) {
        large = i;
      }
    }
    [a[lo], a[small]] = [a[small], a[lo]];
    // 最大が左端にあったなら、いまの入れ替えで small の場所へ動いている
    if (large === lo) {
      large = small;
    }
    [a[hi], a[large]] = [a[large], a[hi]];
    lo++;
    hi--;
  }
  return a;
}
```

```cpp
#include <utility>
#include <vector>

std::vector<int> doubleSelectionSort(std::vector<int> a) {
    int lo = 0;
    int hi = (int)a.size() - 1;
    while (lo < hi) {
        int small_ = lo;
        int large = lo;
        for (int i = lo; i <= hi; i++) {
            if (a[i] < a[small_]) {
                small_ = i;
            }
            if (a[i] > a[large]) {
                large = i;
            }
        }
        std::swap(a[lo], a[small_]);
        // 最大が左端にあったなら、いまの入れ替えで small の場所へ動いている
        if (large == lo) {
            large = small_;
        }
        std::swap(a[hi], a[large]);
        lo++;
        hi--;
    }
    return a;
}
```

```rust
fn double_selection_sort(a: &[i32]) -> Vec<i32> {
    let mut a = a.to_vec();
    let mut lo: i32 = 0;
    let mut hi = a.len() as i32 - 1;
    while lo < hi {
        let mut small = lo;
        let mut large = lo;
        for i in lo..=hi {
            if a[i as usize] < a[small as usize] {
                small = i;
            }
            if a[i as usize] > a[large as usize] {
                large = i;
            }
        }
        a.swap(lo as usize, small as usize);
        // 最大が左端にあったなら、いまの入れ替えで small の場所へ動いている
        if large == lo {
            large = small;
        }
        a.swap(hi as usize, large as usize);
        lo += 1;
        hi -= 1;
    }
    a
}
```

```csharp
static List<int> DoubleSelectionSort(List<int> a)
{
    a = new List<int>(a);
    int lo = 0;
    int hi = a.Count - 1;
    while (lo < hi)
    {
        int small = lo;
        int large = lo;
        for (int i = lo; i <= hi; i++)
        {
            if (a[i] < a[small])
            {
                small = i;
            }
            if (a[i] > a[large])
            {
                large = i;
            }
        }
        (a[lo], a[small]) = (a[small], a[lo]);
        // 最大が左端にあったなら、いまの入れ替えで small の場所へ動いている
        if (large == lo)
        {
            large = small;
        }
        (a[hi], a[large]) = (a[large], a[hi]);
        lo++;
        hi--;
    }
    return a;
}
```
