---
name: ピーク探索
category: 探索
subcategory: 配列探索
complexity: O(log n)
summary: 隣より大きい場所(山)を、整列していない配列から二分探索で 1 つ見つける。
---

## 概要

二分探索は「整列していること」が条件だと思われがちだが、本当に要るのは「どちらの半分に答えがあるか」が分かること。右隣が高ければ、右のどこかに必ず山がある。だから登る方へ進めばよい。

## 仕組み

1. 真ん中と、その右隣を比べる
2. 右隣の方が高ければ、右側に山がある
3. そうでなければ、真ん中を含む左側に山がある
4. 範囲が 1 点になったら、そこが山

## 特性・トレードオフ

- **計算量**: O(log n)。端の外は「いちばん低い」とみなす
- **見つかるもの**: どれか 1 つの山。最も高い山とは限らない
- **次の一歩**: 2 次元の格子でも、列の最大を使えば同じ考えで解ける

## 実装例

`findPeak([2,5,4,6,9,8,3,7])` の結果は `4`(図と同じ入力)。

```python
def find_peak(a: list[int]) -> int:
    lo = 0
    hi = len(a) - 1
    while lo < hi:
        mid = (lo + hi) // 2
        up = a[mid] < a[mid + 1]
        if up:
            lo = mid + 1
        else:
            hi = mid
    return lo
```

```typescript
function findPeak(a: number[]): number {
  let lo = 0;
  let hi = a.length - 1;
  while (lo < hi) {
    const mid = Math.floor((lo + hi) / 2);
    const up = a[mid] < a[mid + 1];
    if (up) {
      lo = mid + 1;
    } else {
      hi = mid;
    }
  }
  return lo;
}
```

```cpp
#include <vector>

int findPeak(const std::vector<int>& a) {
    int lo = 0;
    int hi = (int)a.size() - 1;
    while (lo < hi) {
        int mid = (lo + hi) / 2;
        bool up = a[mid] < a[mid + 1];
        if (up) {
            lo = mid + 1;
        } else {
            hi = mid;
        }
    }
    return lo;
}
```

```rust
fn find_peak(a: &[i32]) -> i32 {
    let mut lo: i32 = 0;
    let mut hi = a.len() as i32 - 1;
    while lo < hi {
        let mid = (lo + hi) / 2;
        let up = a[mid as usize] < a[(mid + 1) as usize];
        if up {
            lo = mid + 1;
        } else {
            hi = mid;
        }
    }
    lo
}
```

```csharp
static int FindPeak(List<int> a)
{
    int lo = 0;
    int hi = a.Count - 1;
    while (lo < hi)
    {
        int mid = (lo + hi) / 2;
        bool up = a[mid] < a[mid + 1];
        if (up)
        {
            lo = mid + 1;
        }
        else
        {
            hi = mid;
        }
    }
    return lo;
}
```
