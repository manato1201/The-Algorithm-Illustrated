---
name: 弱ヒープソート
category: ソート
subcategory: 比較ベース
complexity: O(n log n)
summary: 左の子との大小を決めない「弱いヒープ」で、比較の回数を減らすヒープソート。
---

## 概要

二分ヒープは、1 段沈めるのに 2 回比べる。弱ヒープは「右の部分木だけが親以下」とゆるめて、どちらが右かを 1 ビットの印で入れ替えられるようにした。1 段 1 回の比較で済み、比較の総数が理論の下限に近づく。

## 仕組み

1. 各節に印 r を付け、左右の子を入れ替えたことにできるようにする
2. 後ろの節から、特別な祖先(自分が右の部分木に入る最初の親)と比べて合わせる
3. 根(最大)を末尾へ送り、残りの左の枝を下から順に根と合わせ直す

## 特性・トレードオフ

- **比較の回数**: 多くても n⌈log₂ n⌉ − 2^⌈log₂ n⌉ + n − 1 回
- **場所**: 要素ごとに 1 ビットだけ余分に使う
- **安定性**: 安定ではない

## 実装例

`weakHeapSort([4,9,2,7,5,1,8,3])` の結果は `[1,2,3,4,5,7,8,9]`(図と同じ入力)。

```python
def join(a: list[int], flip: list[int], up: int, down: int) -> None:
    if a[up] < a[down]:
        a[up], a[down] = a[down], a[up]
        flip[down] = 1 - flip[down]


def weak_heap_sort(a: list[int]) -> list[int]:
    a = a[:]
    n = len(a)
    flip = [0] * n
    for i in range(n - 1, 0, -1):
        j = i
        # 自分が右の部分木に入る、最初の祖先を探す
        while j % 2 == flip[j // 2]:
            j = j // 2
        g = j // 2
        join(a, flip, g, i)
    for end in range(n - 1, 1, -1):
        a[0], a[end] = a[end], a[0]
        x = 1
        while 2 * x + flip[x] < end:
            x = 2 * x + flip[x]
        while x > 0:
            join(a, flip, 0, x)
            x = x // 2
    a[0], a[1] = a[1], a[0]
    return a
```

```typescript
function join(a: number[], flip: number[], up: number, down: number): void {
  if (a[up] < a[down]) {
    [a[up], a[down]] = [a[down], a[up]];
    flip[down] = 1 - flip[down];
  }
}

function weakHeapSort(a: number[]): number[] {
  a = [...a];
  const n = a.length;
  const flip = Array<number>(n).fill(0);
  for (let i = n - 1; i > 0; i--) {
    let j = i;
    // 自分が右の部分木に入る、最初の祖先を探す
    while (j % 2 === flip[Math.floor(j / 2)]) {
      j = Math.floor(j / 2);
    }
    const g = Math.floor(j / 2);
    join(a, flip, g, i);
  }
  for (let end = n - 1; end >= 2; end--) {
    [a[0], a[end]] = [a[end], a[0]];
    let x = 1;
    while (2 * x + flip[x] < end) {
      x = 2 * x + flip[x];
    }
    while (x > 0) {
      join(a, flip, 0, x);
      x = Math.floor(x / 2);
    }
  }
  [a[0], a[1]] = [a[1], a[0]];
  return a;
}
```

```cpp
#include <utility>
#include <vector>

void join(std::vector<int>& a, std::vector<int>& flip, int up, int down) {
    if (a[up] < a[down]) {
        std::swap(a[up], a[down]);
        flip[down] = 1 - flip[down];
    }
}

std::vector<int> weakHeapSort(std::vector<int> a) {
    int n = (int)a.size();
    std::vector<int> flip(n, 0);
    for (int i = n - 1; i > 0; i--) {
        int j = i;
        // 自分が右の部分木に入る、最初の祖先を探す
        while (j % 2 == flip[j / 2]) {
            j = j / 2;
        }
        int g = j / 2;
        join(a, flip, g, i);
    }
    for (int end = n - 1; end >= 2; end--) {
        std::swap(a[0], a[end]);
        int x = 1;
        while (2 * x + flip[x] < end) {
            x = 2 * x + flip[x];
        }
        while (x > 0) {
            join(a, flip, 0, x);
            x = x / 2;
        }
    }
    std::swap(a[0], a[1]);
    return a;
}
```

```rust
fn join(a: &mut Vec<i32>, flip: &mut Vec<i32>, up: i32, down: i32) {
    if a[up as usize] < a[down as usize] {
        a.swap(up as usize, down as usize);
        flip[down as usize] = 1 - flip[down as usize];
    }
}

fn weak_heap_sort(a: &[i32]) -> Vec<i32> {
    let mut a = a.to_vec();
    let n = a.len() as i32;
    let mut flip = vec![0; n as usize];
    for i in (1..=n - 1).rev() {
        let mut j = i;
        // 自分が右の部分木に入る、最初の祖先を探す
        while j % 2 == flip[(j / 2) as usize] {
            j = j / 2;
        }
        let g = j / 2;
        join(&mut a, &mut flip, g, i);
    }
    for end in (2..=n - 1).rev() {
        a.swap(0, end as usize);
        let mut x: i32 = 1;
        while 2 * x + flip[x as usize] < end {
            x = 2 * x + flip[x as usize];
        }
        while x > 0 {
            join(&mut a, &mut flip, 0, x);
            x = x / 2;
        }
    }
    a.swap(0, 1);
    a
}
```

```csharp
static void Join(List<int> a, List<int> flip, int up, int down)
{
    if (a[up] < a[down])
    {
        (a[up], a[down]) = (a[down], a[up]);
        flip[down] = 1 - flip[down];
    }
}

static List<int> WeakHeapSort(List<int> a)
{
    a = new List<int>(a);
    int n = a.Count;
    List<int> flip = Enumerable.Repeat(0, n).ToList();
    for (int i = n - 1; i > 0; i--)
    {
        int j = i;
        // 自分が右の部分木に入る、最初の祖先を探す
        while (j % 2 == flip[j / 2])
        {
            j = j / 2;
        }
        int g = j / 2;
        Join(a, flip, g, i);
    }
    for (int end = n - 1; end >= 2; end--)
    {
        (a[0], a[end]) = (a[end], a[0]);
        int x = 1;
        while (2 * x + flip[x] < end)
        {
            x = 2 * x + flip[x];
        }
        while (x > 0)
        {
            Join(a, flip, 0, x);
            x = x / 2;
        }
    }
    (a[0], a[1]) = (a[1], a[0]);
    return a;
}
```
