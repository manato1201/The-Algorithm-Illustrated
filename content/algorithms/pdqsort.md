---
name: PDQソート(Pattern-Defeating Quicksort)
category: ソート
subcategory: 比較ベース
complexity: 平均O(n log n)、最悪O(n log n)
summary: クイックソートの弱点である「悪い入力パターン」を検出して対策する改良版。Rustの標準ライブラリの不安定ソートに長く採用されていた。
---

## 概要

クイックソートは平均的には高速だが、ピボットの選び方が悪い入力(既に整列済み、重複が多い、など)では分割が偏ってO(n²)に落ち込む。PDQソート(Pattern-Defeating Quicksort)は、こうした「パターンに負けない」ことを目標に、分割の偏りを検出して対策を切り替える改良版として提案された。Rustの標準ライブラリの不安定ソートにも長く採用されていた(現在は後継のipnsortに置き換わっている)。

## 仕組み

実物はブロック分割などの最適化を含むが、骨格は次の組み合わせである。実装例もこの簡略版を示す。

1. ピボットは先頭・中央・末尾の中央値(median-of-three)で選び、整列済み入力でも偏りにくくする
2. ピボットと等しい要素はまとめて確定させ、再帰の対象から外す(重複が多い入力で分割が痩せ細らない)
3. 区間が小さくなったら挿入ソートで仕上げる(小さい区間では定数倍が小さい)
4. 分割の偏りが続いたら「悪さ」カウンタを増やし、閾値を超えた区間はヒープソートへ退避して最悪計算量を保証する

## 特性・トレードオフ

- **計算量**: 平均O(n log n)で定数倍も小さく、最悪でもヒープソートへの退避によりO(n log n)が保証される
- **不安定ソート**: 分割で離れた要素を交換するため、同じ値の順序は保たれない。安定性が必要ならマージソート系を選ぶ
- **in-place**: 追加バッファはほぼ不要(再帰スタック分のみ。実装例は入力をコピーしてから並べ替える)
- **実務での立ち位置**: 「平均の速さ」と「最悪ケースの保証」を両立させる設計の好例。イントロソートと同じ問題意識だが、等値の扱いや偏り検出の方法が異なる

## 実装例(簡略版)

```python
def pdqsort(arr: list[int]) -> list[int]:
    # 簡略版: 中央値ピボット+等値の除外+小さい区間は挿入ソート
    #         +偏りが続けばヒープソートへ退避
    a = arr[:]
    n = len(a)
    bad_limit = n.bit_length() + 1

    def insertion(lo: int, hi: int) -> None:
        for i in range(lo + 1, hi + 1):
            v = a[i]
            j = i - 1
            while j >= lo and a[j] > v:
                a[j + 1] = a[j]
                j -= 1
            a[j + 1] = v

    def heap_sort(lo: int, hi: int) -> None:
        size = hi - lo + 1
        def sift(root: int, end: int) -> None:
            r = root
            while True:
                child = 2 * r + 1
                if child > end:
                    break
                if child + 1 <= end and a[lo + child] < a[lo + child + 1]:
                    child += 1
                if a[lo + r] >= a[lo + child]:
                    break
                a[lo + r], a[lo + child] = a[lo + child], a[lo + r]
                r = child
        for i in range(size // 2 - 1, -1, -1):
            sift(i, size - 1)
        for end in range(size - 1, 0, -1):
            a[lo], a[lo + end] = a[lo + end], a[lo]
            sift(0, end - 1)

    def sort(lo: int, hi: int, badness: int) -> None:
        size = hi - lo + 1
        if size <= 1:
            return
        if size <= 12:
            insertion(lo, hi)
            return
        if badness > bad_limit:
            heap_sort(lo, hi)
            return
        mid = (lo + hi) // 2
        pivot = sorted([a[lo], a[mid], a[hi]])[1]
        lt, i, gt = lo, lo, hi  # 3方向分割
        while i <= gt:
            if a[i] < pivot:
                a[lt], a[i] = a[i], a[lt]
                lt += 1; i += 1
            elif a[i] > pivot:
                a[i], a[gt] = a[gt], a[i]
                gt -= 1
            else:
                i += 1
        unbalanced = min(lt - lo, hi - gt) < size // 8
        next_bad = badness + 1 if unbalanced else badness
        sort(lo, lt - 1, next_bad)
        sort(gt + 1, hi, next_bad)

    sort(0, n - 1, 0)
    return a
```

```typescript
function pdqsort(arr: number[]): number[] {
  // 簡略版: 中央値ピボット+等値の除外+小さい区間は挿入ソート
  //         +偏りが続けばヒープソートへ退避
  const a = [...arr];
  const n = a.length;
  const badLimit = Math.floor(Math.log2(Math.max(n, 1))) + 2;

  const insertion = (lo: number, hi: number): void => {
    for (let i = lo + 1; i <= hi; i++) {
      const v = a[i];
      let j = i - 1;
      while (j >= lo && a[j] > v) {
        a[j + 1] = a[j];
        j--;
      }
      a[j + 1] = v;
    }
  };

  const heapSort = (lo: number, hi: number): void => {
    const size = hi - lo + 1;
    const sift = (root: number, end: number): void => {
      let r = root;
      for (;;) {
        let child = 2 * r + 1;
        if (child > end) break;
        if (child + 1 <= end && a[lo + child] < a[lo + child + 1]) child++;
        if (a[lo + r] >= a[lo + child]) break;
        [a[lo + r], a[lo + child]] = [a[lo + child], a[lo + r]];
        r = child;
      }
    };
    for (let i = Math.floor(size / 2) - 1; i >= 0; i--) sift(i, size - 1);
    for (let end = size - 1; end > 0; end--) {
      [a[lo], a[lo + end]] = [a[lo + end], a[lo]];
      sift(0, end - 1);
    }
  };

  const sort = (lo: number, hi: number, badness: number): void => {
    const size = hi - lo + 1;
    if (size <= 1) return;
    if (size <= 12) {
      insertion(lo, hi);
      return;
    }
    if (badness > badLimit) {
      heapSort(lo, hi);
      return;
    }
    const mid = Math.floor((lo + hi) / 2);
    const pivot = [a[lo], a[mid], a[hi]].sort((x, y) => x - y)[1];
    let lt = lo;
    let i = lo;
    let gt = hi; // 3方向分割
    while (i <= gt) {
      if (a[i] < pivot) {
        [a[lt], a[i]] = [a[i], a[lt]];
        lt++; i++;
      } else if (a[i] > pivot) {
        [a[i], a[gt]] = [a[gt], a[i]];
        gt--;
      } else {
        i++;
      }
    }
    const unbalanced = Math.min(lt - lo, hi - gt) < Math.floor(size / 8);
    const nextBad = unbalanced ? badness + 1 : badness;
    sort(lo, lt - 1, nextBad);
    sort(gt + 1, hi, nextBad);
  };

  sort(0, n - 1, 0);
  return a;
}
```

```cpp
#include <algorithm>
#include <utility>
#include <vector>

// 簡略版PDQソート。区間[lo, hi]を対象に、配列aを直接書き換える
struct PdqSorter {
    std::vector<int>& a;
    int badLimit;

    void insertion(int lo, int hi) {
        for (int i = lo + 1; i <= hi; i++) {
            int v = a[i];
            int j = i - 1;
            while (j >= lo && a[j] > v) {
                a[j + 1] = a[j];
                j--;
            }
            a[j + 1] = v;
        }
    }

    void heapSort(int lo, int hi) {
        int size = hi - lo + 1;
        auto sift = [&](int root, int end) {
            int r = root;
            while (true) {
                int child = 2 * r + 1;
                if (child > end) break;
                if (child + 1 <= end && a[lo + child] < a[lo + child + 1]) child++;
                if (a[lo + r] >= a[lo + child]) break;
                std::swap(a[lo + r], a[lo + child]);
                r = child;
            }
        };
        for (int i = size / 2 - 1; i >= 0; i--) sift(i, size - 1);
        for (int end = size - 1; end > 0; end--) {
            std::swap(a[lo], a[lo + end]);
            sift(0, end - 1);
        }
    }

    void sort(int lo, int hi, int badness) {
        int size = hi - lo + 1;
        if (size <= 1) return;
        if (size <= 12) {
            insertion(lo, hi);
            return;
        }
        if (badness > badLimit) {
            heapSort(lo, hi);
            return;
        }
        int mid = (lo + hi) / 2;
        int trio[3] = {a[lo], a[mid], a[hi]};
        std::sort(trio, trio + 3);
        int pivot = trio[1];
        int lt = lo, i = lo, gt = hi;  // 3方向分割
        while (i <= gt) {
            if (a[i] < pivot) {
                std::swap(a[lt], a[i]);
                lt++; i++;
            } else if (a[i] > pivot) {
                std::swap(a[i], a[gt]);
                gt--;
            } else {
                i++;
            }
        }
        bool unbalanced = std::min(lt - lo, hi - gt) < size / 8;
        int nextBad = unbalanced ? badness + 1 : badness;
        sort(lo, lt - 1, nextBad);
        sort(gt + 1, hi, nextBad);
    }
};

std::vector<int> pdqsort(std::vector<int> arr) {
    int n = static_cast<int>(arr.size());
    int badLimit = 2;
    while ((1 << badLimit) <= n) badLimit++;
    PdqSorter sorter{arr, badLimit};
    sorter.sort(0, n - 1, 0);
    return arr;
}
```

```rust
// 簡略版PDQソート
fn pdqsort(arr: &[i32]) -> Vec<i32> {
    let mut a = arr.to_vec();
    let n = a.len() as isize;
    let bad_limit = (usize::BITS - a.len().max(1).leading_zeros()) as i32 + 1;
    pdq_sort(&mut a, 0, n - 1, 0, bad_limit);
    a
}

fn pdq_insertion(a: &mut [i32], lo: isize, hi: isize) {
    for i in (lo + 1)..=hi {
        let v = a[i as usize];
        let mut j = i - 1;
        while j >= lo && a[j as usize] > v {
            a[(j + 1) as usize] = a[j as usize];
            j -= 1;
        }
        a[(j + 1) as usize] = v;
    }
}

fn pdq_heap_sort(a: &mut [i32], lo: isize, hi: isize) {
    let size = hi - lo + 1;
    fn sift(a: &mut [i32], lo: isize, root: isize, end: isize) {
        let mut r = root;
        loop {
            let mut child = 2 * r + 1;
            if child > end {
                break;
            }
            if child + 1 <= end && a[(lo + child) as usize] < a[(lo + child + 1) as usize] {
                child += 1;
            }
            if a[(lo + r) as usize] >= a[(lo + child) as usize] {
                break;
            }
            a.swap((lo + r) as usize, (lo + child) as usize);
            r = child;
        }
    }
    for i in (0..=(size / 2 - 1)).rev() {
        sift(a, lo, i, size - 1);
    }
    for end in (1..size).rev() {
        a.swap(lo as usize, (lo + end) as usize);
        sift(a, lo, 0, end - 1);
    }
}

fn pdq_sort(a: &mut [i32], lo: isize, hi: isize, badness: i32, bad_limit: i32) {
    let size = hi - lo + 1;
    if size <= 1 {
        return;
    }
    if size <= 12 {
        pdq_insertion(a, lo, hi);
        return;
    }
    if badness > bad_limit {
        pdq_heap_sort(a, lo, hi);
        return;
    }
    let mid = (lo + hi) / 2;
    let mut trio = [a[lo as usize], a[mid as usize], a[hi as usize]];
    trio.sort();
    let pivot = trio[1];
    let (mut lt, mut i, mut gt) = (lo, lo, hi); // 3方向分割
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
    let unbalanced = (lt - lo).min(hi - gt) < size / 8;
    let next_bad = if unbalanced { badness + 1 } else { badness };
    pdq_sort(a, lo, lt - 1, next_bad, bad_limit);
    pdq_sort(a, gt + 1, hi, next_bad, bad_limit);
}
```

```csharp
using System;
using System.Collections.Generic;
using System.Linq;

// 簡略版PDQソート
static int[] Pdqsort(int[] arr)
{
    var a = (int[])arr.Clone();
    int badLimit = 2;
    while ((1 << badLimit) <= a.Length) badLimit++;
    PdqSort(a, 0, a.Length - 1, 0, badLimit);
    return a;
}

static void PdqInsertion(int[] a, int lo, int hi)
{
    for (int i = lo + 1; i <= hi; i++)
    {
        int v = a[i];
        int j = i - 1;
        while (j >= lo && a[j] > v)
        {
            a[j + 1] = a[j];
            j--;
        }
        a[j + 1] = v;
    }
}

static void PdqHeapSort(int[] a, int lo, int hi)
{
    int size = hi - lo + 1;
    void Sift(int root, int end)
    {
        int r = root;
        while (true)
        {
            int child = 2 * r + 1;
            if (child > end) break;
            if (child + 1 <= end && a[lo + child] < a[lo + child + 1]) child++;
            if (a[lo + r] >= a[lo + child]) break;
            (a[lo + r], a[lo + child]) = (a[lo + child], a[lo + r]);
            r = child;
        }
    }
    for (int i = size / 2 - 1; i >= 0; i--) Sift(i, size - 1);
    for (int end = size - 1; end > 0; end--)
    {
        (a[lo], a[lo + end]) = (a[lo + end], a[lo]);
        Sift(0, end - 1);
    }
}

static void PdqSort(int[] a, int lo, int hi, int badness, int badLimit)
{
    int size = hi - lo + 1;
    if (size <= 1) return;
    if (size <= 12)
    {
        PdqInsertion(a, lo, hi);
        return;
    }
    if (badness > badLimit)
    {
        PdqHeapSort(a, lo, hi);
        return;
    }
    int mid = (lo + hi) / 2;
    var trio = new[] { a[lo], a[mid], a[hi] };
    Array.Sort(trio);
    int pivot = trio[1];
    int lt = lo, i = lo, gt = hi; // 3方向分割
    while (i <= gt)
    {
        if (a[i] < pivot)
        {
            (a[lt], a[i]) = (a[i], a[lt]);
            lt++; i++;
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
    bool unbalanced = Math.Min(lt - lo, hi - gt) < size / 8;
    int nextBad = unbalanced ? badness + 1 : badness;
    PdqSort(a, lo, lt - 1, nextBad, badLimit);
    PdqSort(a, gt + 1, hi, nextBad, badLimit);
}
```
