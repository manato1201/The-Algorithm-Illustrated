---
name: 組挿入ソート
category: ソート
subcategory: 比較ベース
complexity: O(n²)
summary: "2 個ずつ取り出し、大きい方の場所から続けて小さい方を探す挿入ソート。"
---

## 概要

挿入ソートで隣り合う 2 個を別々に入れると、大きい値の列を 2 回ずらすことになる。先に 2 個を比べておけば、大きい方を入れた場所から左だけを見れば小さい方が入る。Java の双軸クイックソートが、短い区間で使っている。

## 仕組み

1. 隣り合う 2 個を取り出し、大小を決める
2. 大きい方より大きい値を、2 つ分ずつ右へずらす
3. 大きい方を入れたら、続きから小さい方を入れる

## 特性・トレードオフ

- **比較とずらし**: ふつうの挿入ソートの 3 分の 2 ほどに減る
- **使いどころ**: 数十個までの短い区間
- **安定性**: 組の中の扱いをそろえれば安定

## 実装例

`pairInsertionSort([6,2,8,5,1,9,4,3])` の結果は `[1,2,3,4,5,6,8,9]`(図と同じ入力)。

```python
def pair_insertion_sort(a: list[int]) -> list[int]:
    a = a[:]
    n = len(a)
    for i in range(0, n, 2):
        if i + 1 >= n:
            # 1 個余ったら、ふつうに入れる
            x = a[i]
            k = i - 1
            while k >= 0 and a[k] > x:
                a[k + 1] = a[k]
                k -= 1
            a[k + 1] = x
        else:
            big = max(a[i], a[i + 1])
            small = min(a[i], a[i + 1])
            k = i - 1
            while k >= 0 and a[k] > big:
                a[k + 2] = a[k]
                k -= 1
            a[k + 2] = big
            while k >= 0 and a[k] > small:
                a[k + 1] = a[k]
                k -= 1
            a[k + 1] = small
    return a
```

```typescript
function pairInsertionSort(a: number[]): number[] {
  a = [...a];
  const n = a.length;
  for (let i = 0; i < n; i += 2) {
    if (i + 1 >= n) {
      // 1 個余ったら、ふつうに入れる
      const x = a[i];
      let k = i - 1;
      while (k >= 0 && a[k] > x) {
        a[k + 1] = a[k];
        k--;
      }
      a[k + 1] = x;
    } else {
      const big = Math.max(a[i], a[i + 1]);
      const small = Math.min(a[i], a[i + 1]);
      let k = i - 1;
      while (k >= 0 && a[k] > big) {
        a[k + 2] = a[k];
        k--;
      }
      a[k + 2] = big;
      while (k >= 0 && a[k] > small) {
        a[k + 1] = a[k];
        k--;
      }
      a[k + 1] = small;
    }
  }
  return a;
}
```

```cpp
#include <algorithm>
#include <vector>

std::vector<int> pairInsertionSort(std::vector<int> a) {
    int n = (int)a.size();
    for (int i = 0; i < n; i += 2) {
        if (i + 1 >= n) {
            // 1 個余ったら、ふつうに入れる
            int x = a[i];
            int k = i - 1;
            while (k >= 0 && a[k] > x) {
                a[k + 1] = a[k];
                k--;
            }
            a[k + 1] = x;
        } else {
            int big = std::max(a[i], a[i + 1]);
            int small_ = std::min(a[i], a[i + 1]);
            int k = i - 1;
            while (k >= 0 && a[k] > big) {
                a[k + 2] = a[k];
                k--;
            }
            a[k + 2] = big;
            while (k >= 0 && a[k] > small_) {
                a[k + 1] = a[k];
                k--;
            }
            a[k + 1] = small_;
        }
    }
    return a;
}
```

```rust
fn pair_insertion_sort(a: &[i32]) -> Vec<i32> {
    let mut a = a.to_vec();
    let n = a.len() as i32;
    for i in (0..n).step_by(2) {
        if i + 1 >= n {
            // 1 個余ったら、ふつうに入れる
            let x = a[i as usize];
            let mut k = i - 1;
            while k >= 0 && a[k as usize] > x {
                a[(k + 1) as usize] = a[k as usize];
                k -= 1;
            }
            a[(k + 1) as usize] = x;
        } else {
            let big = a[i as usize].max(a[(i + 1) as usize]);
            let small = a[i as usize].min(a[(i + 1) as usize]);
            let mut k = i - 1;
            while k >= 0 && a[k as usize] > big {
                a[(k + 2) as usize] = a[k as usize];
                k -= 1;
            }
            a[(k + 2) as usize] = big;
            while k >= 0 && a[k as usize] > small {
                a[(k + 1) as usize] = a[k as usize];
                k -= 1;
            }
            a[(k + 1) as usize] = small;
        }
    }
    a
}
```

```csharp
static List<int> PairInsertionSort(List<int> a)
{
    a = new List<int>(a);
    int n = a.Count;
    for (int i = 0; i < n; i += 2)
    {
        if (i + 1 >= n)
        {
            // 1 個余ったら、ふつうに入れる
            int x = a[i];
            int k = i - 1;
            while (k >= 0 && a[k] > x)
            {
                a[k + 1] = a[k];
                k--;
            }
            a[k + 1] = x;
        }
        else
        {
            int big = Math.Max(a[i], a[i + 1]);
            int small = Math.Min(a[i], a[i + 1]);
            int k = i - 1;
            while (k >= 0 && a[k] > big)
            {
                a[k + 2] = a[k];
                k--;
            }
            a[k + 2] = big;
            while (k >= 0 && a[k] > small)
            {
                a[k + 1] = a[k];
                k--;
            }
            a[k + 1] = small;
        }
    }
    return a;
}
```
