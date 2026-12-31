---
name: イントロセレクト
category: 探索
subcategory: 配列探索
complexity: 最悪 O(n)
summary: ふだんはクイックセレクト、分け方が悪いときだけ中央値の中央値に切り替える選択。
---

## 概要

クイックセレクトは速いが、運が悪いと O(n²) になる。中央値の中央値は最悪でも O(n) だが、ふだんは遅い。範囲が思うように縮まないときだけ基準の選び方を切り替えれば、両方の良い所が取れる。C++ の nth_element の考え方。

## 仕組み

1. 先頭の値を基準に分け、k 番目がある側だけに進む
2. 範囲が半分以上残ることが続いたら、悪い分け方と判断する
3. その後は、5 個ずつの中央値から基準を選ぶ

## 特性・トレードオフ

- **計算量**: 平均も最悪も O(n)
- **名前**: 自分の様子を見て(introspective)切り替えることから
- **場所**: 入れ替えだけなので、余分な配列はほとんど要らない

## 実装例

`introselect([1,2,3,4,5,6,7,8,9,10],6)` の結果は `7`(図と同じ入力)。

```python
def good_pivot(a: list[int], lo: int, hi: int) -> int:
    # 5 個ずつの中央値を集め、その真ん中の値を返す
    mids: list[int] = []
    for i in range(lo, hi + 1, 5):
        part = a[i:min(i + 5, hi + 1)]
        part.sort()
        mids.append(part[len(part) // 2])
    mids.sort()
    return mids[len(mids) // 2]


def introselect(a: list[int], k: int) -> int:
    a = a[:]
    lo = 0
    hi = len(a) - 1
    bad = 0
    while lo < hi:
        pivot = good_pivot(a, lo, hi) if bad >= 2 else a[lo]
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
        size = hi - lo + 1
        if k < lt:
            hi = lt - 1
        elif k > gt:
            lo = gt + 1
        else:
            lo = k
            hi = k
        slow = hi - lo + 1 > size / 2
        if slow:
            bad += 1
    return a[lo]
```

```typescript
function goodPivot(a: number[], lo: number, hi: number): number {
  // 5 個ずつの中央値を集め、その真ん中の値を返す
  const mids: number[] = [];
  for (let i = lo; i <= hi; i += 5) {
    const part = a.slice(i, Math.min(i + 5, hi + 1));
    part.sort((x, y) => x - y);
    mids.push(part[Math.floor(part.length / 2)]);
  }
  mids.sort((x, y) => x - y);
  return mids[Math.floor(mids.length / 2)];
}

function introselect(a: number[], k: number): number {
  a = [...a];
  let lo = 0;
  let hi = a.length - 1;
  let bad = 0;
  while (lo < hi) {
    const pivot = bad >= 2 ? goodPivot(a, lo, hi) : a[lo];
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
    const size = hi - lo + 1;
    if (k < lt) {
      hi = lt - 1;
    } else if (k > gt) {
      lo = gt + 1;
    } else {
      lo = k;
      hi = k;
    }
    const slow = hi - lo + 1 > size / 2;
    if (slow) {
      bad++;
    }
  }
  return a[lo];
}
```

```cpp
#include <algorithm>
#include <utility>
#include <vector>

int goodPivot(const std::vector<int>& a, int lo, int hi) {
    // 5 個ずつの中央値を集め、その真ん中の値を返す
    std::vector<int> mids;
    for (int i = lo; i <= hi; i += 5) {
        std::vector<int> part = std::vector<int>(a.begin() + i, a.begin() + std::min(i + 5, hi + 1));
        std::sort(part.begin(), part.end());
        mids.push_back(part[(int)part.size() / 2]);
    }
    std::sort(mids.begin(), mids.end());
    return mids[(int)mids.size() / 2];
}

int introselect(std::vector<int> a, int k) {
    int lo = 0;
    int hi = (int)a.size() - 1;
    int bad = 0;
    while (lo < hi) {
        int pivot = bad >= 2 ? goodPivot(a, lo, hi) : a[lo];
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
        int size = hi - lo + 1;
        if (k < lt) {
            hi = lt - 1;
        } else if (k > gt) {
            lo = gt + 1;
        } else {
            lo = k;
            hi = k;
        }
        bool slow = hi - lo + 1 > size / 2.0;
        if (slow) {
            bad++;
        }
    }
    return a[lo];
}
```

```rust
fn good_pivot(a: &[i32], lo: i32, hi: i32) -> i32 {
    // 5 個ずつの中央値を集め、その真ん中の値を返す
    let mut mids: Vec<i32> = vec![];
    for i in (lo..=hi).step_by(5) {
        let mut part = a[i as usize..(i + 5).min(hi + 1) as usize].to_vec();
        part.sort();
        mids.push(part[(part.len() as i32 / 2) as usize]);
    }
    mids.sort();
    mids[(mids.len() as i32 / 2) as usize]
}

fn introselect(a: &[i32], k: i32) -> i32 {
    let mut a = a.to_vec();
    let mut lo: i32 = 0;
    let mut hi = a.len() as i32 - 1;
    let mut bad: i32 = 0;
    while lo < hi {
        let pivot = if bad >= 2 { good_pivot(&a, lo, hi) } else { a[lo as usize] };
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
        let size = hi - lo + 1;
        if k < lt {
            hi = lt - 1;
        } else if k > gt {
            lo = gt + 1;
        } else {
            lo = k;
            hi = k;
        }
        let slow = (hi - lo + 1) as f64 > size as f64 / 2.0;
        if slow {
            bad += 1;
        }
    }
    a[lo as usize]
}
```

```csharp
static int GoodPivot(List<int> a, int lo, int hi)
{
    // 5 個ずつの中央値を集め、その真ん中の値を返す
    var mids = new List<int>();
    for (int i = lo; i <= hi; i += 5)
    {
        List<int> part = a.GetRange(i, Math.Min(i + 5, hi + 1) - i);
        part.Sort();
        mids.Add(part[part.Count / 2]);
    }
    mids.Sort();
    return mids[mids.Count / 2];
}

static int Introselect(List<int> a, int k)
{
    a = new List<int>(a);
    int lo = 0;
    int hi = a.Count - 1;
    int bad = 0;
    while (lo < hi)
    {
        int pivot = bad >= 2 ? GoodPivot(a, lo, hi) : a[lo];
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
        int size = hi - lo + 1;
        if (k < lt)
        {
            hi = lt - 1;
        }
        else if (k > gt)
        {
            lo = gt + 1;
        }
        else
        {
            lo = k;
            hi = k;
        }
        bool slow = hi - lo + 1 > size / 2.0;
        if (slow)
        {
            bad++;
        }
    }
    return a[lo];
}
```
