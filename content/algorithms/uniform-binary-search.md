---
name: 一様二分探索
category: 探索
subcategory: 配列探索
complexity: O(log n)
summary: 範囲の両端を持たず、次に動く幅だけを表にしておく二分探索。
---

## 概要

ふつうの二分探索は、左端・右端・真ん中の 3 つを更新する。クヌースが紹介したこの形は、位置を 1 つだけ持ち、決まった幅の表に従って左右に動く。割り算がいらず、分岐も減るので、回路や古い計算機に向く。

## 仕組み

1. n に対する動きの幅を、先に表にしておく(およそ n/2, n/4, …)
2. 表の最初の幅から位置を決める
3. 小さければ右へ、大きければ左へ、次の幅だけ動く
4. 幅が 0 になったら、見つからない

## 特性・トレードオフ

- **計算量**: 比較は ⌊log₂ n⌋ + 1 回以内
- **良い所**: 持つ数は位置 1 つだけ。幅の表は同じ n なら使い回せる
- **注意**: 動きの幅は、切り上げで作る

## 実装例

`uniformSearch([3,8,15,21,27,34,40,48,55,61,70,77,82],34)` の結果は `5`(図と同じ入力)。

```python
def uniform_search(a: list[int], x: int) -> int:
    delta: list[int] = []
    half = 1
    while half <= len(a):
        delta.append((len(a) + half) // (2 * half))
        half *= 2
    delta.append(0)
    i = delta[0] - 1
    d = 0
    while True:
        if a[i] == x:
            return i
        if delta[d] == 0:
            return -1
        d += 1
        i += delta[d] if a[i] < x else -delta[d]
    return -1
```

```typescript
function uniformSearch(a: number[], x: number): number {
  const delta: number[] = [];
  let half = 1;
  while (half <= a.length) {
    delta.push(Math.floor((a.length + half) / (2 * half)));
    half *= 2;
  }
  delta.push(0);
  let i = delta[0] - 1;
  let d = 0;
  while (true) {
    if (a[i] === x) {
      return i;
    }
    if (delta[d] === 0) {
      return -1;
    }
    d++;
    i += a[i] < x ? delta[d] : -delta[d];
  }
  return -1;
}
```

```cpp
#include <vector>

int uniformSearch(const std::vector<int>& a, int x) {
    std::vector<int> delta;
    int half = 1;
    while (half <= (int)a.size()) {
        delta.push_back(((int)a.size() + half) / (2 * half));
        half *= 2;
    }
    delta.push_back(0);
    int i = delta[0] - 1;
    int d = 0;
    while (true) {
        if (a[i] == x) {
            return i;
        }
        if (delta[d] == 0) {
            return -1;
        }
        d++;
        i += a[i] < x ? delta[d] : -delta[d];
    }
    return -1;
}
```

```rust
fn uniform_search(a: &[i32], x: i32) -> i32 {
    let mut delta: Vec<i32> = vec![];
    let mut half: i32 = 1;
    while half <= a.len() as i32 {
        delta.push((a.len() as i32 + half) / (2 * half));
        half *= 2;
    }
    delta.push(0);
    let mut i = delta[0] - 1;
    let mut d: i32 = 0;
    loop {
        if a[i as usize] == x {
            return i;
        }
        if delta[d as usize] == 0 {
            return -1;
        }
        d += 1;
        i += if a[i as usize] < x { delta[d as usize] } else { -delta[d as usize] };
    }
    -1
}
```

```csharp
static int UniformSearch(List<int> a, int x)
{
    var delta = new List<int>();
    int half = 1;
    while (half <= a.Count)
    {
        delta.Add((a.Count + half) / (2 * half));
        half *= 2;
    }
    delta.Add(0);
    int i = delta[0] - 1;
    int d = 0;
    while (true)
    {
        if (a[i] == x)
        {
            return i;
        }
        if (delta[d] == 0)
        {
            return -1;
        }
        d++;
        i += a[i] < x ? delta[d] : -delta[d];
    }
    return -1;
}
```
