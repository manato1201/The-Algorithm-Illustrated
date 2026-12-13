---
name: オランダ国旗問題(3方向分割)
category: ゲーム/競技プログラミング
subcategory: 競技プログラミング典型
complexity: O(n)時間、O(1)追加メモリ
summary: 0・1・2の3種類の値を、3つのポインタで1回の走査で振り分ける。クイックソートの3方向分割の原型でもある。
---

## 概要

赤・白・青の3色の玉を色順に並べ替える問題で、ダイクストラが提起したことで知られる。数えてから書き直せば簡単だが、交換だけで1回の走査で済ませる方法が本題である。同じ考え方は、ピボットより小さい・等しい・大きい、の3区間に分けるクイックソートの3方向分割として、重複の多い入力への対策に使われている。

## 仕組み

3つのポインタ lo・mid・hi で、配列を4つの領域に分けて保つ。

1. `[0, lo)` は0の領域、`[lo, mid)` は1の領域、`[mid, hi]` は未調査、`(hi, n)` は2の領域
2. `a[mid]` が0なら `a[lo]` と交換し、loとmidを両方進める
3. `a[mid]` が1ならmidだけを進める
4. `a[mid]` が2なら `a[hi]` と交換し、hiだけを戻す。交換で来た要素は未調査なのでmidは進めない
5. midがhiを超えたら未調査領域が消え、振り分けが完了する

## 特性・トレードオフ

- **計算量**: 各要素は最大1回だけ調べるのでO(n)時間、追加メモリはO(1)
- **不安定**: 交換で並べ替えるため、同じ値同士の順序は保たれない
- **間違えやすい点**: 2の場合にmidを進めてしまうと、交換で来た未調査の要素を見落とす。0の場合にmidを進めてよいのは、交換相手が「1の領域の先頭」か自分自身で、調査済みだからである
- **応用**: 値を「ピボット未満・ピボットと等しい・ピボットより大きい」に読み替えると、そのまま3方向クイックソートの分割になる

## 実装例

```python
def dutch_flag_partition(arr: list[int]) -> list[int]:
    # 値は0・1・2のいずれか。1回の走査で振り分ける
    a = arr[:]
    lo, mid, hi = 0, 0, len(a) - 1
    while mid <= hi:
        if a[mid] == 0:
            a[lo], a[mid] = a[mid], a[lo]
            lo += 1
            mid += 1
        elif a[mid] == 2:
            a[mid], a[hi] = a[hi], a[mid]
            hi -= 1  # 交換で来た要素は未調査なのでmidは進めない
        else:
            mid += 1
    return a
```

```typescript
function dutchFlagPartition(arr: number[]): number[] {
  // 値は0・1・2のいずれか。1回の走査で振り分ける
  const a = [...arr];
  let lo = 0;
  let mid = 0;
  let hi = a.length - 1;
  while (mid <= hi) {
    if (a[mid] === 0) {
      [a[lo], a[mid]] = [a[mid], a[lo]];
      lo++;
      mid++;
    } else if (a[mid] === 2) {
      [a[mid], a[hi]] = [a[hi], a[mid]];
      hi--; // 交換で来た要素は未調査なのでmidは進めない
    } else {
      mid++;
    }
  }
  return a;
}
```

```cpp
#include <utility>
#include <vector>

std::vector<int> dutchFlagPartition(std::vector<int> a) {
    // 値は0・1・2のいずれか。1回の走査で振り分ける
    int lo = 0, mid = 0, hi = static_cast<int>(a.size()) - 1;
    while (mid <= hi) {
        if (a[mid] == 0) {
            std::swap(a[lo], a[mid]);
            lo++;
            mid++;
        } else if (a[mid] == 2) {
            std::swap(a[mid], a[hi]);
            hi--;  // 交換で来た要素は未調査なのでmidは進めない
        } else {
            mid++;
        }
    }
    return a;
}
```

```rust
fn dutch_flag_partition(arr: &[i32]) -> Vec<i32> {
    // 値は0・1・2のいずれか。1回の走査で振り分ける
    let mut a = arr.to_vec();
    let (mut lo, mut mid) = (0isize, 0isize);
    let mut hi = a.len() as isize - 1;
    while mid <= hi {
        match a[mid as usize] {
            0 => {
                a.swap(lo as usize, mid as usize);
                lo += 1;
                mid += 1;
            }
            2 => {
                a.swap(mid as usize, hi as usize);
                hi -= 1; // 交換で来た要素は未調査なのでmidは進めない
            }
            _ => mid += 1,
        }
    }
    a
}
```

```csharp
using System;
using System.Collections.Generic;
using System.Linq;

static int[] DutchFlagPartition(int[] arr)
{
    // 値は0・1・2のいずれか。1回の走査で振り分ける
    var a = (int[])arr.Clone();
    int lo = 0, mid = 0, hi = a.Length - 1;
    while (mid <= hi)
    {
        if (a[mid] == 0)
        {
            (a[lo], a[mid]) = (a[mid], a[lo]);
            lo++;
            mid++;
        }
        else if (a[mid] == 2)
        {
            (a[mid], a[hi]) = (a[hi], a[mid]);
            hi--; // 交換で来た要素は未調査なのでmidは進めない
        }
        else
        {
            mid++;
        }
    }
    return a;
}
```
