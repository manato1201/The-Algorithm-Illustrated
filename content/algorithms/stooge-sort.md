---
name: ストゥージソート
category: ソート
subcategory: 比較ベース
complexity: O(n^2.71)(log 3 / log 1.5 ≈ 2.71)
summary: 両端を比べてから2/3ずつの区間を3回再帰する、わざと非効率な再帰ソート。再帰の計算量解析の教材として知られる。
---

## 概要

区間の両端を比べて逆なら交換し、区間を2/3ずつに切って「左2/3→右2/3→左2/3」の順に再帰すると、全体が整列する、という一見すると不思議なソートである。速さのためではなく、再帰の漸化式を解く練習や「正しく動くのに遅いアルゴリズム」の例として、教科書や講義で取り上げられてきた。

## 仕組み

1. 区間の両端を比べ、左が大きければ交換する
2. 区間の長さが3以上なら、左2/3の区間に再帰する
3. 次に右2/3の区間に再帰する
4. 最後にもう一度左2/3の区間に再帰する。重なった部分を繰り返し処理することで、両端の交換だけでも全体が整列する

## 特性・トレードオフ

- **計算量**: 漸化式 T(n)=3T(2n/3)+O(1) から O(n^(log 3/log 1.5)) ≈ O(n^2.71)。バブルソートのO(n²)よりも遅い
- **正しさ**: 2回目の左2/3の再帰が効いており、右2/3の処理で左へ押し出された小さい要素を最後に整える構造になっている
- **不安定ソート**: 離れた要素を交換するため、同じ値の順序は保たれない
- **実務での立ち位置**: 実用性はない。ただし「再帰の分割比と呼び出し回数から計算量が決まる」ことを体感する題材として優れている

## 実装例

```python
def stooge_sort(arr: list[int]) -> list[int]:
    result = arr[:]
    _stooge(result, 0, len(result) - 1)
    return result

def _stooge(a: list[int], lo: int, hi: int) -> None:
    if lo >= hi:
        return
    if a[lo] > a[hi]:
        a[lo], a[hi] = a[hi], a[lo]
    if hi - lo + 1 > 2:
        t = (hi - lo + 1) // 3
        _stooge(a, lo, hi - t)   # 左2/3
        _stooge(a, lo + t, hi)   # 右2/3
        _stooge(a, lo, hi - t)   # もう一度左2/3
```

```typescript
function stoogeSort(arr: number[]): number[] {
  const result = [...arr];
  stooge(result, 0, result.length - 1);
  return result;
}

function stooge(a: number[], lo: number, hi: number): void {
  if (lo >= hi) return;
  if (a[lo] > a[hi]) [a[lo], a[hi]] = [a[hi], a[lo]];
  if (hi - lo + 1 > 2) {
    const t = Math.floor((hi - lo + 1) / 3);
    stooge(a, lo, hi - t); // 左2/3
    stooge(a, lo + t, hi); // 右2/3
    stooge(a, lo, hi - t); // もう一度左2/3
  }
}
```

```cpp
#include <utility>
#include <vector>

void stoogeRange(std::vector<int>& a, int lo, int hi) {
    if (lo >= hi) return;
    if (a[lo] > a[hi]) std::swap(a[lo], a[hi]);
    if (hi - lo + 1 > 2) {
        int t = (hi - lo + 1) / 3;
        stoogeRange(a, lo, hi - t);  // 左2/3
        stoogeRange(a, lo + t, hi);  // 右2/3
        stoogeRange(a, lo, hi - t);  // もう一度左2/3
    }
}

std::vector<int> stoogeSort(std::vector<int> arr) {
    stoogeRange(arr, 0, static_cast<int>(arr.size()) - 1);
    return arr;
}
```

```rust
fn stooge_range(a: &mut [i32], lo: isize, hi: isize) {
    if lo >= hi {
        return;
    }
    if a[lo as usize] > a[hi as usize] {
        a.swap(lo as usize, hi as usize);
    }
    if hi - lo + 1 > 2 {
        let t = (hi - lo + 1) / 3;
        stooge_range(a, lo, hi - t); // 左2/3
        stooge_range(a, lo + t, hi); // 右2/3
        stooge_range(a, lo, hi - t); // もう一度左2/3
    }
}

fn stooge_sort(arr: &[i32]) -> Vec<i32> {
    let mut result = arr.to_vec();
    let hi = result.len() as isize - 1;
    stooge_range(&mut result, 0, hi);
    result
}
```

```csharp
using System;
using System.Collections.Generic;
using System.Linq;

static void StoogeRange(int[] a, int lo, int hi)
{
    if (lo >= hi) return;
    if (a[lo] > a[hi]) (a[lo], a[hi]) = (a[hi], a[lo]);
    if (hi - lo + 1 > 2)
    {
        int t = (hi - lo + 1) / 3;
        StoogeRange(a, lo, hi - t); // 左2/3
        StoogeRange(a, lo + t, hi); // 右2/3
        StoogeRange(a, lo, hi - t); // もう一度左2/3
    }
}

static int[] StoogeSort(int[] arr)
{
    var result = (int[])arr.Clone();
    StoogeRange(result, 0, result.Length - 1);
    return result;
}
```
