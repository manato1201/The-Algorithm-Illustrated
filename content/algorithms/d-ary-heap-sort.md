---
name: "3 分木ヒープソート"
category: ソート
subcategory: 比較ベース
complexity: O(n log n)
summary: 子を 3 つ持つヒープを使うヒープソート。木が浅くなる。
---

## 概要

二分ヒープの子を 2 つから 3 つ以上に増やすと、木の高さが減って、値を沈める段数が少なくなる。そのぶん 1 段で比べる子が増える。並んだ子はメモリの上で隣り合うので、キャッシュに乗りやすい。

## 仕組み

1. 配列を「親 i の子は 3i+1, 3i+2, 3i+3」の木と見る
2. 後ろの親から順に沈めて、親が子以上になるようにする
3. 根(最大)を末尾と入れ替え、ヒープを 1 つ縮める
4. 新しい根を沈める。これを繰り返す

## 特性・トレードオフ

- **計算量**: O(n log n)。段数は log₃ n、1 段の比較は 3 回
- **使い分け**: 入れる操作が多い優先度つきキューでは、子を増やすほど有利
- **安定性**: 安定ではない

## 実装例

`heapSort3([5,9,3,7,1,8,6,2,4])` の結果は `[1,2,3,4,5,6,7,8,9]`(図と同じ入力)。

```python
def sink(a: list[int], start: int, size: int) -> None:
    i = start
    while 3 * i + 1 < size:
        big = 3 * i + 1
        for c in range(3 * i + 2, min(3 * i + 3, size - 1) + 1):
            if a[c] > a[big]:
                big = c
        if a[i] >= a[big]:
            return
        a[i], a[big] = a[big], a[i]
        i = big


def heap_sort3(a: list[int]) -> list[int]:
    b = a[:]
    n = len(b)
    for i in range((n - 2) // 3, -1, -1):
        sink(b, i, n)
    for end in range(n - 1, 0, -1):
        b[0], b[end] = b[end], b[0]
        sink(b, 0, end)
    return b
```

```typescript
function sink(a: number[], start: number, size: number): void {
  let i = start;
  while (3 * i + 1 < size) {
    let big = 3 * i + 1;
    for (let c = 3 * i + 2; c <= Math.min(3 * i + 3, size - 1); c++) {
      if (a[c] > a[big]) {
        big = c;
      }
    }
    if (a[i] >= a[big]) {
      return;
    }
    [a[i], a[big]] = [a[big], a[i]];
    i = big;
  }
}

function heapSort3(a: number[]): number[] {
  const b = [...a];
  const n = b.length;
  for (let i = Math.floor((n - 2) / 3); i >= 0; i--) {
    sink(b, i, n);
  }
  for (let end = n - 1; end > 0; end--) {
    [b[0], b[end]] = [b[end], b[0]];
    sink(b, 0, end);
  }
  return b;
}
```

```cpp
#include <algorithm>
#include <utility>
#include <vector>

void sink(std::vector<int>& a, int start, int size) {
    int i = start;
    while (3 * i + 1 < size) {
        int big = 3 * i + 1;
        for (int c = 3 * i + 2; c <= std::min(3 * i + 3, size - 1); c++) {
            if (a[c] > a[big]) {
                big = c;
            }
        }
        if (a[i] >= a[big]) {
            return;
        }
        std::swap(a[i], a[big]);
        i = big;
    }
}

std::vector<int> heapSort3(const std::vector<int>& a) {
    std::vector<int> b = a;
    int n = (int)b.size();
    for (int i = (n - 2) / 3; i >= 0; i--) {
        sink(b, i, n);
    }
    for (int end = n - 1; end > 0; end--) {
        std::swap(b[0], b[end]);
        sink(b, 0, end);
    }
    return b;
}
```

```rust
fn sink(a: &mut Vec<i32>, start: i32, size: i32) {
    let mut i = start;
    while 3 * i + 1 < size {
        let mut big = 3 * i + 1;
        for c in 3 * i + 2..=(3 * i + 3).min(size - 1) {
            if a[c as usize] > a[big as usize] {
                big = c;
            }
        }
        if a[i as usize] >= a[big as usize] {
            return;
        }
        a.swap(i as usize, big as usize);
        i = big;
    }
}

fn heap_sort3(a: &[i32]) -> Vec<i32> {
    let mut b = a.to_vec();
    let n = b.len() as i32;
    for i in (0..=(n - 2) / 3).rev() {
        sink(&mut b, i, n);
    }
    for end in (1..=n - 1).rev() {
        b.swap(0, end as usize);
        sink(&mut b, 0, end);
    }
    b
}
```

```csharp
static void Sink(List<int> a, int start, int size)
{
    int i = start;
    while (3 * i + 1 < size)
    {
        int big = 3 * i + 1;
        for (int c = 3 * i + 2; c <= Math.Min(3 * i + 3, size - 1); c++)
        {
            if (a[c] > a[big])
            {
                big = c;
            }
        }
        if (a[i] >= a[big])
        {
            return;
        }
        (a[i], a[big]) = (a[big], a[i]);
        i = big;
    }
}

static List<int> HeapSort3(List<int> a)
{
    var b = new List<int>(a);
    int n = b.Count;
    for (int i = (n - 2) / 3; i >= 0; i--)
    {
        Sink(b, i, n);
    }
    for (int end = n - 1; end > 0; end--)
    {
        (b[0], b[end]) = (b[end], b[0]);
        Sink(b, 0, end);
    }
    return b;
}
```
