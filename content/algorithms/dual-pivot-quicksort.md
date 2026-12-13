---
name: デュアルピボットクイックソート
category: ソート
subcategory: 比較ベース
complexity: 平均O(n log n)、最悪O(n²)
summary: ピボットを2個置いて配列を3区間に分けるクイックソート。Javaの標準ライブラリの基本型ソートに採用されたことで知られる。
---

## 概要

通常のクイックソートがピボット1個で2区間に分けるのに対し、こちらは小さい方のピボットpと大きい方のピボットqの2個を置き、「p未満 / p以上q未満 / q以上」の3区間に分ける。1回の走査で2個のピボットが確定するため、再帰の深さやメモリアクセスのパターンが改善する場合があるとして、Javaの基本型配列ソートに採用されたことで広く知られるようになった。

## 仕組み

1. 区間の両端を比べ、小さい方をp(左端)、大きい方をq(右端)とする
2. 左から走査し、p未満の要素は左区間へ、q以上の要素は右区間へ交換で送る。間の要素はそのまま残す
3. 走査が終わったらpとqを境界位置へ移し、両ピボットを確定させる
4. 左・中・右の3区間それぞれに再帰する

## 特性・トレードオフ

- **計算量**: 平均O(n log n)。比較回数そのものは通常版より少し増えることもあるが、実測ではキャッシュの効き方などで速くなる場合があると報告されている
- **最悪ケース**: ピボットの選び方が偏ると通常版同様O(n²)まで悪化しうる。実物の標準ライブラリ実装では、小さい区間の挿入ソートへの切り替えなどの工夫が入っている
- **不安定ソート**: 離れた要素を交換するため、同じ値の順序は保たれない
- **実装の注意**: 境界ポインタの更新順序を間違えると無限ループや要素の取りこぼしが起きやすい。実装例はよく知られた方式をそのまま写したもの

## 実装例

```python
def dual_pivot_quick_sort(arr: list[int]) -> list[int]:
    a = arr[:]
    _sort(a, 0, len(a) - 1)
    return a

def _sort(a: list[int], lo: int, hi: int) -> None:
    if lo >= hi:
        return
    if a[lo] > a[hi]:
        a[lo], a[hi] = a[hi], a[lo]
    p, q = a[lo], a[hi]  # 小さい方・大きい方のピボット
    l, g, k = lo + 1, hi - 1, lo + 1
    while k <= g:
        if a[k] < p:
            a[k], a[l] = a[l], a[k]
            l += 1
        elif a[k] >= q:
            while a[g] > q and k < g:
                g -= 1
            a[k], a[g] = a[g], a[k]
            g -= 1
            if a[k] < p:
                a[k], a[l] = a[l], a[k]
                l += 1
        k += 1
    l -= 1
    g += 1
    a[lo], a[l] = a[l], a[lo]  # pを確定位置へ
    a[hi], a[g] = a[g], a[hi]  # qを確定位置へ
    _sort(a, lo, l - 1)
    _sort(a, l + 1, g - 1)
    _sort(a, g + 1, hi)
```

```typescript
function dualPivotQuickSort(arr: number[]): number[] {
  const a = [...arr];
  sortRange(a, 0, a.length - 1);
  return a;
}

function sortRange(a: number[], lo: number, hi: number): void {
  if (lo >= hi) return;
  if (a[lo] > a[hi]) [a[lo], a[hi]] = [a[hi], a[lo]];
  const p = a[lo]; // 小さい方のピボット
  const q = a[hi]; // 大きい方のピボット
  let l = lo + 1;
  let g = hi - 1;
  let k = lo + 1;
  while (k <= g) {
    if (a[k] < p) {
      [a[k], a[l]] = [a[l], a[k]];
      l++;
    } else if (a[k] >= q) {
      while (a[g] > q && k < g) g--;
      [a[k], a[g]] = [a[g], a[k]];
      g--;
      if (a[k] < p) {
        [a[k], a[l]] = [a[l], a[k]];
        l++;
      }
    }
    k++;
  }
  l--;
  g++;
  [a[lo], a[l]] = [a[l], a[lo]]; // pを確定位置へ
  [a[hi], a[g]] = [a[g], a[hi]]; // qを確定位置へ
  sortRange(a, lo, l - 1);
  sortRange(a, l + 1, g - 1);
  sortRange(a, g + 1, hi);
}
```

```cpp
#include <utility>
#include <vector>

void dualPivotRange(std::vector<int>& a, int lo, int hi) {
    if (lo >= hi) return;
    if (a[lo] > a[hi]) std::swap(a[lo], a[hi]);
    int p = a[lo];  // 小さい方のピボット
    int q = a[hi];  // 大きい方のピボット
    int l = lo + 1, g = hi - 1, k = lo + 1;
    while (k <= g) {
        if (a[k] < p) {
            std::swap(a[k], a[l]);
            l++;
        } else if (a[k] >= q) {
            while (a[g] > q && k < g) g--;
            std::swap(a[k], a[g]);
            g--;
            if (a[k] < p) {
                std::swap(a[k], a[l]);
                l++;
            }
        }
        k++;
    }
    l--;
    g++;
    std::swap(a[lo], a[l]);  // pを確定位置へ
    std::swap(a[hi], a[g]);  // qを確定位置へ
    dualPivotRange(a, lo, l - 1);
    dualPivotRange(a, l + 1, g - 1);
    dualPivotRange(a, g + 1, hi);
}

std::vector<int> dualPivotQuickSort(std::vector<int> arr) {
    dualPivotRange(arr, 0, static_cast<int>(arr.size()) - 1);
    return arr;
}
```

```rust
fn dual_pivot_range(a: &mut [i32], lo: isize, hi: isize) {
    if lo >= hi {
        return;
    }
    if a[lo as usize] > a[hi as usize] {
        a.swap(lo as usize, hi as usize);
    }
    let p = a[lo as usize]; // 小さい方のピボット
    let q = a[hi as usize]; // 大きい方のピボット
    let (mut l, mut g, mut k) = (lo + 1, hi - 1, lo + 1);
    while k <= g {
        if a[k as usize] < p {
            a.swap(k as usize, l as usize);
            l += 1;
        } else if a[k as usize] >= q {
            while a[g as usize] > q && k < g {
                g -= 1;
            }
            a.swap(k as usize, g as usize);
            g -= 1;
            if a[k as usize] < p {
                a.swap(k as usize, l as usize);
                l += 1;
            }
        }
        k += 1;
    }
    l -= 1;
    g += 1;
    a.swap(lo as usize, l as usize); // pを確定位置へ
    a.swap(hi as usize, g as usize); // qを確定位置へ
    dual_pivot_range(a, lo, l - 1);
    dual_pivot_range(a, l + 1, g - 1);
    dual_pivot_range(a, g + 1, hi);
}

fn dual_pivot_quick_sort(arr: &[i32]) -> Vec<i32> {
    let mut result = arr.to_vec();
    let hi = result.len() as isize - 1;
    dual_pivot_range(&mut result, 0, hi);
    result
}
```

```csharp
using System;
using System.Collections.Generic;
using System.Linq;

static void DualPivotRange(int[] a, int lo, int hi)
{
    if (lo >= hi) return;
    if (a[lo] > a[hi]) (a[lo], a[hi]) = (a[hi], a[lo]);
    int p = a[lo]; // 小さい方のピボット
    int q = a[hi]; // 大きい方のピボット
    int l = lo + 1, g = hi - 1, k = lo + 1;
    while (k <= g)
    {
        if (a[k] < p)
        {
            (a[k], a[l]) = (a[l], a[k]);
            l++;
        }
        else if (a[k] >= q)
        {
            while (a[g] > q && k < g) g--;
            (a[k], a[g]) = (a[g], a[k]);
            g--;
            if (a[k] < p)
            {
                (a[k], a[l]) = (a[l], a[k]);
                l++;
            }
        }
        k++;
    }
    l--;
    g++;
    (a[lo], a[l]) = (a[l], a[lo]); // pを確定位置へ
    (a[hi], a[g]) = (a[g], a[hi]); // qを確定位置へ
    DualPivotRange(a, lo, l - 1);
    DualPivotRange(a, l + 1, g - 1);
    DualPivotRange(a, g + 1, hi);
}

static int[] DualPivotQuickSort(int[] arr)
{
    var result = (int[])arr.Clone();
    DualPivotRange(result, 0, result.Length - 1);
    return result;
}
```
