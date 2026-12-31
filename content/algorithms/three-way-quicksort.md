---
name: "3 分割クイックソート"
category: ソート
subcategory: 比較ベース
complexity: 平均 O(n log n)・同じ値が多いと O(n)
summary: 基準より小さい・等しい・大きいの 3 つに分けるクイックソート。
---

## 概要

同じ値が多い入力では、ふつうのクイックソートは等しい値を何度も分け直して遅くなる。等しい値を真ん中に集めて、以後は触らないようにするのがこの方法。ダイクストラの「オランダ国旗」の分け方を使う。

## 仕組み

1. 範囲の先頭を基準にする
2. i の値が基準より小さければ左の境目へ、大きければ右の境目へ入れ替える。等しければ進む
3. 等しい値は真ん中に固まり、そのまま位置が決まる
4. 左と右だけを同じように分ける

## 特性・トレードオフ

- **計算量**: 値の種類が k なら O(nk) 以下。種類が少ないほど速い
- **ふつうの分け方との差**: 違う値ばかりなら、入れ替えが少し多くなる
- **実例**: C の qsort の改良版(Bentley と McIlroy)が、この考え方を使った

## 実装例

`quickSort3([4,9,4,2,7,4,1,9,4])` の結果は `[1,2,4,4,4,4,7,9,9]`(図と同じ入力)。

```python
def sort_range(a: list[int], lo: int, hi: int) -> None:
    if lo >= hi:
        return
    pivot = a[lo]
    lt = lo
    i = lo
    gt = hi
    while i <= gt:
        if a[i] < pivot:
            a[lt], a[i] = a[i], a[lt]
            lt += 1
            i += 1
        elif a[i] > pivot:
            a[i], a[gt] = a[gt], a[i]
            gt -= 1
        else:
            i += 1
    sort_range(a, lo, lt - 1)
    sort_range(a, gt + 1, hi)


def quick_sort3(a: list[int]) -> list[int]:
    b = a[:]
    sort_range(b, 0, len(b) - 1)
    return b
```

```typescript
function sortRange(a: number[], lo: number, hi: number): void {
  if (lo >= hi) {
    return;
  }
  const pivot = a[lo];
  let lt = lo;
  let i = lo;
  let gt = hi;
  while (i <= gt) {
    if (a[i] < pivot) {
      [a[lt], a[i]] = [a[i], a[lt]];
      lt++;
      i++;
    } else if (a[i] > pivot) {
      [a[i], a[gt]] = [a[gt], a[i]];
      gt--;
    } else {
      i++;
    }
  }
  sortRange(a, lo, lt - 1);
  sortRange(a, gt + 1, hi);
}

function quickSort3(a: number[]): number[] {
  const b = [...a];
  sortRange(b, 0, b.length - 1);
  return b;
}
```

```cpp
#include <utility>
#include <vector>

void sortRange(std::vector<int>& a, int lo, int hi) {
    if (lo >= hi) {
        return;
    }
    int pivot = a[lo];
    int lt = lo;
    int i = lo;
    int gt = hi;
    while (i <= gt) {
        if (a[i] < pivot) {
            std::swap(a[lt], a[i]);
            lt++;
            i++;
        } else if (a[i] > pivot) {
            std::swap(a[i], a[gt]);
            gt--;
        } else {
            i++;
        }
    }
    sortRange(a, lo, lt - 1);
    sortRange(a, gt + 1, hi);
}

std::vector<int> quickSort3(const std::vector<int>& a) {
    std::vector<int> b = a;
    sortRange(b, 0, (int)b.size() - 1);
    return b;
}
```

```rust
fn sort_range(a: &mut Vec<i32>, lo: i32, hi: i32) {
    if lo >= hi {
        return;
    }
    let pivot = a[lo as usize];
    let mut lt = lo;
    let mut i = lo;
    let mut gt = hi;
    while i <= gt {
        if a[i as usize] < pivot {
            a.swap(lt as usize, i as usize);
            lt += 1;
            i += 1;
        } else if a[i as usize] > pivot {
            a.swap(i as usize, gt as usize);
            gt -= 1;
        } else {
            i += 1;
        }
    }
    sort_range(a, lo, lt - 1);
    sort_range(a, gt + 1, hi);
}

fn quick_sort3(a: &[i32]) -> Vec<i32> {
    let mut b = a.to_vec();
    let hi = b.len() as i32 - 1;
    sort_range(&mut b, 0, hi);
    b
}
```

```csharp
static void SortRange(List<int> a, int lo, int hi)
{
    if (lo >= hi)
    {
        return;
    }
    int pivot = a[lo];
    int lt = lo;
    int i = lo;
    int gt = hi;
    while (i <= gt)
    {
        if (a[i] < pivot)
        {
            (a[lt], a[i]) = (a[i], a[lt]);
            lt++;
            i++;
        }
        else if (a[i] > pivot)
        {
            (a[i], a[gt]) = (a[gt], a[i]);
            gt--;
        }
        else
        {
            i++;
        }
    }
    SortRange(a, lo, lt - 1);
    SortRange(a, gt + 1, hi);
}

static List<int> QuickSort3(List<int> a)
{
    var b = new List<int>(a);
    SortRange(b, 0, b.Count - 1);
    return b;
}
```
