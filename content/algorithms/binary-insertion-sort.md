---
name: 二分挿入ソート
category: ソート
subcategory: 比較ベース
complexity: 比較 O(n log n)・移動 O(n²)
summary: 入れる位置を二分探索で決めてから、まとめて右へずらす挿入ソート。
---

## 概要

挿入ソートは、整列済みの部分に新しい値を入れる位置を、右から順に比べて探す。整列済みなら二分探索が使えるはずだ、という発想で比較の回数を減らしたのがこの方法。文字列や構造体のように「比べる」ことが高くつくデータで効く。

## 仕組み

1. 先頭の 1 個を、整列済みの部分とみなす
2. 次の値を取り出し、整列済みの部分の中で入れる位置を二分探索する
3. その位置から右を 1 つずつずらして、空いた所に入れる
4. 最後の値まで繰り返す

## 特性・トレードオフ

- **比較の回数**: 1 個につき log₂ i 回ほどで済み、全体で O(n log n)
- **移動の回数**: ずらす手間は減らないので、全体では O(n²) のまま
- **安定性**: 同じ値の「右側」に入れれば、元の順番が保たれる
- **使いどころ**: TimSort が、短い区間を整えるときに使っている

## 実装例

`binaryInsertionSort([7,3,9,5,1,8,5,2])` の結果は `[1,2,3,5,5,7,8,9]`(図と同じ入力)。

```python
def binary_insertion_sort(a: list[int]) -> list[int]:
    a = a[:]
    for i in range(1, len(a)):
        x = a[i]
        lo = 0
        hi = i
        # 入れる位置を二分探索で決める
        while lo < hi:
            mid = (lo + hi) // 2
            if a[mid] <= x:
                lo = mid + 1
            else:
                hi = mid
        for j in range(i, lo, -1):
            a[j] = a[j - 1]
        a[lo] = x
    return a
```

```typescript
function binaryInsertionSort(a: number[]): number[] {
  a = [...a];
  for (let i = 1; i < a.length; i++) {
    const x = a[i];
    let lo = 0;
    let hi = i;
    // 入れる位置を二分探索で決める
    while (lo < hi) {
      const mid = Math.floor((lo + hi) / 2);
      if (a[mid] <= x) {
        lo = mid + 1;
      } else {
        hi = mid;
      }
    }
    for (let j = i; j > lo; j--) {
      a[j] = a[j - 1];
    }
    a[lo] = x;
  }
  return a;
}
```

```cpp
#include <vector>

std::vector<int> binaryInsertionSort(std::vector<int> a) {
    for (int i = 1; i < (int)a.size(); i++) {
        int x = a[i];
        int lo = 0;
        int hi = i;
        // 入れる位置を二分探索で決める
        while (lo < hi) {
            int mid = (lo + hi) / 2;
            if (a[mid] <= x) {
                lo = mid + 1;
            } else {
                hi = mid;
            }
        }
        for (int j = i; j > lo; j--) {
            a[j] = a[j - 1];
        }
        a[lo] = x;
    }
    return a;
}
```

```rust
fn binary_insertion_sort(a: &[i32]) -> Vec<i32> {
    let mut a = a.to_vec();
    for i in 1..a.len() as i32 {
        let x = a[i as usize];
        let mut lo: i32 = 0;
        let mut hi = i;
        // 入れる位置を二分探索で決める
        while lo < hi {
            let mid = (lo + hi) / 2;
            if a[mid as usize] <= x {
                lo = mid + 1;
            } else {
                hi = mid;
            }
        }
        for j in (lo + 1..=i).rev() {
            a[j as usize] = a[(j - 1) as usize];
        }
        a[lo as usize] = x;
    }
    a
}
```

```csharp
static List<int> BinaryInsertionSort(List<int> a)
{
    a = new List<int>(a);
    for (int i = 1; i < a.Count; i++)
    {
        int x = a[i];
        int lo = 0;
        int hi = i;
        // 入れる位置を二分探索で決める
        while (lo < hi)
        {
            int mid = (lo + hi) / 2;
            if (a[mid] <= x)
            {
                lo = mid + 1;
            }
            else
            {
                hi = mid;
            }
        }
        for (int j = i; j > lo; j--)
        {
            a[j] = a[j - 1];
        }
        a[lo] = x;
    }
    return a;
}
```
