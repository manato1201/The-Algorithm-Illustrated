---
name: バッチャー奇偶マージソート
category: ソート
subcategory: 比較ベース
complexity: O(log² n) 段(並列)
summary: 偶数番と奇数番を別々に混ぜ、最後に隣どうしを直す整列ネットワーク。
---

## 概要

比べる組が入力の値によらず決まっている「整列ネットワーク」の代表。1968 年にケン・バッチャーが発表した。同じ段の比較は互いに関係しないので、回路や GPU で一度に行える。

## 仕組み

1. 長さ 2 の組から始めて、整列済みの列の長さを倍にしていく
2. 混ぜるときは、離れた距離 k の組を比べ、k を半分にしながら続ける
3. どの段でも、比べる 2 か所は決まっていて、逆順なら入れ替えるだけ

## 特性・トレードオフ

- **比較の数**: O(n log² n)。ふつうのソートより多い
- **段の数**: n=8 で 6 段。並列なら段の数だけの時間で済む
- **制限**: 長さは 2 のべき乗にそろえる

## 実装例

`oddEvenMergeSort([7,2,6,3,8,1,5,4])` の結果は `[1,2,3,4,5,6,7,8]`(図と同じ入力)。

```python
def odd_even_merge_sort(a: list[int]) -> list[int]:
    a = a[:]
    n = len(a)
    p = 1
    while p < n:
        k = p
        while k >= 1:
            j = k % p
            while j + k < n:
                for i in range(k):
                    x = i + j
                    y = x + k
                    # 同じかたまりの中の組だけを比べる
                    if y < n and x // (2 * p) == y // (2 * p):
                        if a[x] > a[y]:
                            a[x], a[y] = a[y], a[x]
                j += 2 * k
            k = k // 2
        p *= 2
    return a
```

```typescript
function oddEvenMergeSort(a: number[]): number[] {
  a = [...a];
  const n = a.length;
  let p = 1;
  while (p < n) {
    let k = p;
    while (k >= 1) {
      for (let j = k % p; j + k < n; j += 2 * k) {
        for (let i = 0; i < k; i++) {
          const x = i + j;
          const y = x + k;
          // 同じかたまりの中の組だけを比べる
          if (y < n && Math.floor(x / (2 * p)) === Math.floor(y / (2 * p))) {
            if (a[x] > a[y]) {
              [a[x], a[y]] = [a[y], a[x]];
            }
          }
        }
      }
      k = Math.floor(k / 2);
    }
    p *= 2;
  }
  return a;
}
```

```cpp
#include <utility>
#include <vector>

std::vector<int> oddEvenMergeSort(std::vector<int> a) {
    int n = (int)a.size();
    int p = 1;
    while (p < n) {
        int k = p;
        while (k >= 1) {
            for (int j = k % p; j + k < n; j += 2 * k) {
                for (int i = 0; i < k; i++) {
                    int x = i + j;
                    int y = x + k;
                    // 同じかたまりの中の組だけを比べる
                    if (y < n && x / (2 * p) == y / (2 * p)) {
                        if (a[x] > a[y]) {
                            std::swap(a[x], a[y]);
                        }
                    }
                }
            }
            k = k / 2;
        }
        p *= 2;
    }
    return a;
}
```

```rust
fn odd_even_merge_sort(a: &[i32]) -> Vec<i32> {
    let mut a = a.to_vec();
    let n = a.len() as i32;
    let mut p: i32 = 1;
    while p < n {
        let mut k = p;
        while k >= 1 {
            let mut j = k % p;
            while j + k < n {
                for i in 0..k {
                    let x = i + j;
                    let y = x + k;
                    // 同じかたまりの中の組だけを比べる
                    if y < n && x / (2 * p) == y / (2 * p) {
                        if a[x as usize] > a[y as usize] {
                            a.swap(x as usize, y as usize);
                        }
                    }
                }
                j += 2 * k;
            }
            k = k / 2;
        }
        p *= 2;
    }
    a
}
```

```csharp
static List<int> OddEvenMergeSort(List<int> a)
{
    a = new List<int>(a);
    int n = a.Count;
    int p = 1;
    while (p < n)
    {
        int k = p;
        while (k >= 1)
        {
            for (int j = k % p; j + k < n; j += 2 * k)
            {
                for (int i = 0; i < k; i++)
                {
                    int x = i + j;
                    int y = x + k;
                    // 同じかたまりの中の組だけを比べる
                    if (y < n && x / (2 * p) == y / (2 * p))
                    {
                        if (a[x] > a[y])
                        {
                            (a[x], a[y]) = (a[y], a[x]);
                        }
                    }
                }
            }
            k = k / 2;
        }
        p *= 2;
    }
    return a;
}
```
