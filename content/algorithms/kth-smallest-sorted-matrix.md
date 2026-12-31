---
name: 整列行列の k 番目
category: 探索
subcategory: 配列探索
complexity: O((行 + 列) log 値の幅)
summary: 行も列も増えていく表から、k 番目に小さい値を求める。
---

## 概要

表を全部並べかえれば求まるが、整列していることを使いたい。「x 以下は何個あるか」は、左下から階段状に歩けば 行 + 列 歩で数えられる。その個数を頼りに、値そのものを二分探索する。

## 仕組み

1. 値の範囲を、左上の値から右下の値までとする
2. 真ん中の値 x について、左下から階段状に歩いて x 以下の個数を数える
3. k 個以上あれば x 以下に答えがあり、足りなければ x より大きい

## 特性・トレードオフ

- **計算量**: 数えるのが O(行 + 列)、二分探索が log(値の幅) 回
- **なぜ表の値になるか**: 個数が k に届く最小の x は、必ず表にある値
- **別の方法**: ヒープで小さい順に k 個取り出すと O(k log 行)

## 実装例

`kthSmallest([[1,4,7,11],[2,5,8,12],[3,6,9,16],[10,13,14,17]],7)` の結果は `7`(図と同じ入力)。

```python
def count_up_to(m: list[list[int]], x: int) -> int:
    r = len(m) - 1
    c = 0
    count = 0
    while r >= 0 and c < len(m[0]):
        if m[r][c] <= x:
            # この列は、上から r 行目までがすべて x 以下
            count += r + 1
            c += 1
        else:
            r -= 1
    return count


def kth_smallest(m: list[list[int]], k: int) -> int:
    lo = m[0][0]
    hi = m[len(m) - 1][len(m[0]) - 1]
    while lo < hi:
        mid = (lo + hi) // 2
        if count_up_to(m, mid) >= k:
            hi = mid
        else:
            lo = mid + 1
    return lo
```

```typescript
function countUpTo(m: number[][], x: number): number {
  let r = m.length - 1;
  let c = 0;
  let count = 0;
  while (r >= 0 && c < m[0].length) {
    if (m[r][c] <= x) {
      // この列は、上から r 行目までがすべて x 以下
      count += r + 1;
      c++;
    } else {
      r--;
    }
  }
  return count;
}

function kthSmallest(m: number[][], k: number): number {
  let lo = m[0][0];
  let hi = m[m.length - 1][m[0].length - 1];
  while (lo < hi) {
    const mid = Math.floor((lo + hi) / 2);
    if (countUpTo(m, mid) >= k) {
      hi = mid;
    } else {
      lo = mid + 1;
    }
  }
  return lo;
}
```

```cpp
#include <vector>

int countUpTo(const std::vector<std::vector<int>>& m, int x) {
    int r = (int)m.size() - 1;
    int c = 0;
    int count = 0;
    while (r >= 0 && c < (int)m[0].size()) {
        if (m[r][c] <= x) {
            // この列は、上から r 行目までがすべて x 以下
            count += r + 1;
            c++;
        } else {
            r--;
        }
    }
    return count;
}

int kthSmallest(const std::vector<std::vector<int>>& m, int k) {
    int lo = m[0][0];
    int hi = m[(int)m.size() - 1][(int)m[0].size() - 1];
    while (lo < hi) {
        int mid = (lo + hi) / 2;
        if (countUpTo(m, mid) >= k) {
            hi = mid;
        } else {
            lo = mid + 1;
        }
    }
    return lo;
}
```

```rust
fn count_up_to(m: &[Vec<i32>], x: i32) -> i32 {
    let mut r = m.len() as i32 - 1;
    let mut c: i32 = 0;
    let mut count: i32 = 0;
    while r >= 0 && c < m[0].len() as i32 {
        if m[r as usize][c as usize] <= x {
            // この列は、上から r 行目までがすべて x 以下
            count += r + 1;
            c += 1;
        } else {
            r -= 1;
        }
    }
    count
}

fn kth_smallest(m: &[Vec<i32>], k: i32) -> i32 {
    let mut lo = m[0][0];
    let mut hi = m[(m.len() as i32 - 1) as usize][(m[0].len() as i32 - 1) as usize];
    while lo < hi {
        let mid = (lo + hi) / 2;
        if count_up_to(m, mid) >= k {
            hi = mid;
        } else {
            lo = mid + 1;
        }
    }
    lo
}
```

```csharp
static int CountUpTo(List<List<int>> m, int x)
{
    int r = m.Count - 1;
    int c = 0;
    int count = 0;
    while (r >= 0 && c < m[0].Count)
    {
        if (m[r][c] <= x)
        {
            // この列は、上から r 行目までがすべて x 以下
            count += r + 1;
            c++;
        }
        else
        {
            r--;
        }
    }
    return count;
}

static int KthSmallest(List<List<int>> m, int k)
{
    int lo = m[0][0];
    int hi = m[m.Count - 1][m[0].Count - 1];
    while (lo < hi)
    {
        int mid = (lo + hi) / 2;
        if (CountUpTo(m, mid) >= k)
        {
            hi = mid;
        }
        else
        {
            lo = mid + 1;
        }
    }
    return lo;
}
```
