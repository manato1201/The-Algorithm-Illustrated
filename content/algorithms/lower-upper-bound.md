---
name: 下限・上限の二分探索
category: 探索
subcategory: 配列探索
complexity: O(log n)
summary: 同じ値が並ぶ中の「最初の位置」と「最後の次の位置」を求める二分探索。
---

## 概要

「見つかったら終わり」の二分探索は、同じ値が何個もあるとどれに当たるか分からない。値以上になる最初の位置(下限)と、値より大きくなる最初の位置(上限)を求めれば、個数も範囲も分かる。C++ の lower_bound と upper_bound がこれ。

## 仕組み

1. 答えのありうる範囲を 0 から n まで(n も含む)にする
2. 真ん中が条件を満たすなら右端を、満たさないなら左端を動かす
3. 範囲が 1 点になったら、そこが境目
4. 下限は「値以上」、上限は「値より大きい」を条件にする

## 特性・トレードオフ

- **個数**: 上限 − 下限が、その値の個数
- **ないとき**: 下限と上限が同じになり、入れるべき位置を示す
- **まちがえにくさ**: 「見つけたら返す」より、境目を求める形の方が端の扱いで迷わない

## 実装例

`equalRange([1,3,3,3,5,7,7,9],3)` の結果は `[1,4]`(図と同じ入力)。

```python
def bound(a: list[int], x: int, over: bool) -> int:
    lo = 0
    hi = len(a)
    while lo < hi:
        mid = (lo + hi) // 2
        right = a[mid] <= x if over else a[mid] < x
        if right:
            lo = mid + 1
        else:
            hi = mid
    return lo


def equal_range(a: list[int], x: int) -> list[int]:
    return [bound(a, x, False), bound(a, x, True)]
```

```typescript
function bound(a: number[], x: number, over: boolean): number {
  let lo = 0;
  let hi = a.length;
  while (lo < hi) {
    const mid = Math.floor((lo + hi) / 2);
    const right = over ? a[mid] <= x : a[mid] < x;
    if (right) {
      lo = mid + 1;
    } else {
      hi = mid;
    }
  }
  return lo;
}

function equalRange(a: number[], x: number): number[] {
  return [bound(a, x, false), bound(a, x, true)];
}
```

```cpp
#include <vector>

int bound(const std::vector<int>& a, int x, bool over) {
    int lo = 0;
    int hi = (int)a.size();
    while (lo < hi) {
        int mid = (lo + hi) / 2;
        bool right = over ? a[mid] <= x : a[mid] < x;
        if (right) {
            lo = mid + 1;
        } else {
            hi = mid;
        }
    }
    return lo;
}

std::vector<int> equalRange(const std::vector<int>& a, int x) {
    return std::vector<int>{bound(a, x, false), bound(a, x, true)};
}
```

```rust
fn bound(a: &[i32], x: i32, over: bool) -> i32 {
    let mut lo: i32 = 0;
    let mut hi = a.len() as i32;
    while lo < hi {
        let mid = (lo + hi) / 2;
        let right = if over { a[mid as usize] <= x } else { a[mid as usize] < x };
        if right {
            lo = mid + 1;
        } else {
            hi = mid;
        }
    }
    lo
}

fn equal_range(a: &[i32], x: i32) -> Vec<i32> {
    vec![bound(a, x, false), bound(a, x, true)]
}
```

```csharp
static int Bound(List<int> a, int x, bool over)
{
    int lo = 0;
    int hi = a.Count;
    while (lo < hi)
    {
        int mid = (lo + hi) / 2;
        bool right = over ? a[mid] <= x : a[mid] < x;
        if (right)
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

static List<int> EqualRange(List<int> a, int x)
{
    return new List<int> { Bound(a, x, false), Bound(a, x, true) };
}
```
