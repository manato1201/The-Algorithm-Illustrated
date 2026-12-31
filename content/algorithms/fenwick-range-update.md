---
name: フェニック木の区間加算
category: データ構造
subcategory: 区間・累積クエリ構造
complexity: O(log n)
summary: 差の列をフェニック木で持ち、区間に足す・1 点を読む、を速くする。
---

## 概要

フェニック木は「1 点に足す・先頭からの和を読む」のが得意。区間に足したいときは、もとの列の代わりに「となりとの差」を入れておく。区間への足し算は両端 2 か所の変更になり、1 点の値は先頭からの和になる。役割が入れ替わるおもしろさがある。

## 仕組み

1. 差の列をフェニック木で持つ
2. [l, r) に x を足すには、l に +x、r に −x
3. i 番の値は、差の先頭から i までの和

## 特性・トレードオフ

- **計算量**: どちらも O(log n)
- **区間の和も読みたいとき**: フェニック木を 2 本使う
- **仲間**: いもす法(更新が全部先に終わっている場合)

## 実装例

`rangeAddPoint(8,[[1,6,5],[3,8,2]],4)` の結果は `7`(図と同じ入力)。

```python
def range_add_point(n: int, adds: list[list[int]], at: int) -> int:
    tree = [0] * (n + 1)
    for l, r, x in adds:
        i = l + 1
        while i <= n:
            tree[i] += x
            i += i & -i
        i = r + 1
        while i <= n:
            tree[i] -= x
            i += i & -i
    sum_ = 0
    i = at + 1
    while i > 0:
        sum_ += tree[i]
        i -= i & -i
    return sum_
```

```typescript
function rangeAddPoint(n: number, adds: number[][], at: number): number {
  const tree = Array<number>(n + 1).fill(0);
  for (const [l, r, x] of adds) {
    for (let i = l + 1; i <= n; i += i & -i) {
      tree[i] += x;
    }
    for (let i = r + 1; i <= n; i += i & -i) {
      tree[i] -= x;
    }
  }
  let sum = 0;
  for (let i = at + 1; i > 0; i -= i & -i) {
    sum += tree[i];
  }
  return sum;
}
```

```cpp
#include <vector>

int rangeAddPoint(int n, const std::vector<std::vector<int>>& adds, int at) {
    std::vector<int> tree(n + 1, 0);
    for (const auto& item : adds) {
        int l = item[0], r = item[1], x = item[2];
        for (int i = l + 1; i <= n; i += i & -i) {
            tree[i] += x;
        }
        for (int i = r + 1; i <= n; i += i & -i) {
            tree[i] -= x;
        }
    }
    int sum = 0;
    for (int i = at + 1; i > 0; i -= i & -i) {
        sum += tree[i];
    }
    return sum;
}
```

```rust
fn range_add_point(n: i32, adds: &[Vec<i32>], at: i32) -> i32 {
    let mut tree = vec![0; (n + 1) as usize];
    for item in adds {
        let (l, r, x) = (item[0], item[1], item[2]);
        let mut i = l + 1;
        while i <= n {
            tree[i as usize] += x;
            i += i & -i;
        }
        let mut i = r + 1;
        while i <= n {
            tree[i as usize] -= x;
            i += i & -i;
        }
    }
    let mut sum: i32 = 0;
    let mut i = at + 1;
    while i > 0 {
        sum += tree[i as usize];
        i -= i & -i;
    }
    sum
}
```

```csharp
static int RangeAddPoint(int n, List<List<int>> adds, int at)
{
    List<int> tree = Enumerable.Repeat(0, n + 1).ToList();
    foreach (var item in adds)
    {
        int l = item[0], r = item[1], x = item[2];
        for (int i = l + 1; i <= n; i += i & -i)
        {
            tree[i] += x;
        }
        for (int i = r + 1; i <= n; i += i & -i)
        {
            tree[i] -= x;
        }
    }
    int sum = 0;
    for (int i = at + 1; i > 0; i -= i & -i)
    {
        sum += tree[i];
    }
    return sum;
}
```
