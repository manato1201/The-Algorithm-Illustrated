---
name: ロープ
category: データ構造
subcategory: 木構造
complexity: 結合・分割 O(log n)
summary: 長い文字列を小さく分けて木の葉に置き、つなぐ・切るを速くする。
---

## 概要

1 本の長い配列に文を入れると、途中への挿入のたびに後ろを全部ずらすことになる。文を葉に分け、つなぐときは新しい親を 1 つ作るだけにすれば、何 MB の文章でもすぐに編集できる。文章を書く道具の中で使われている。

## 仕組み

1. 葉に短い文字列、内側の点に「左側の長さ」を持つ
2. i 番目の文字を探すとき、左の長さより小さければ左へ
3. そうでなければ左の長さを引いて右へ
4. つなぐときは、新しい根を 1 つ作るだけ

## 特性・トレードオフ

- **計算量**: i 番目を読むのが O(log n)、結合は O(1)
- **苦手**: 端から順に読むのは、1 本の配列より少し遅い
- **別の方法**: ギャップバッファ、ピーステーブル

## 実装例

`charAt(["Hello_","my_","na","me_i","s","_Simon"],11)` の結果は `"m"`(図と同じ入力)。

```python
def char_at(parts: list[str], at: int) -> str:
    # 葉の数だけの「左側の長さ」を持つ、右に下りる木として読む
    n = len(parts)
    weight: list[int] = []
    size = 1
    while size < n:
        size *= 2
    len_ = [0] * (2 * size)
    for i in range(n):
        len_[size + i] = len(parts[i])
    for u in range(size - 1, 0, -1):
        len_[u] = len_[2 * u] + len_[2 * u + 1]
    for u in range(1, size):
        weight.append(len_[2 * u])
    v = 1
    rest = at
    while v < size:
        go_left = rest < weight[v - 1]
        if go_left:
            v = 2 * v
        else:
            rest -= weight[v - 1]
            v = 2 * v + 1
    return parts[v - size][rest]
```

```typescript
function charAt(parts: string[], at: number): string {
  // 葉の数だけの「左側の長さ」を持つ、右に下りる木として読む
  const n = parts.length;
  const weight: number[] = [];
  let size = 1;
  while (size < n) {
    size *= 2;
  }
  const len = Array<number>(2 * size).fill(0);
  for (let i = 0; i < n; i++) {
    len[size + i] = parts[i].length;
  }
  for (let u = size - 1; u > 0; u--) {
    len[u] = len[2 * u] + len[2 * u + 1];
  }
  for (let u = 1; u < size; u++) {
    weight.push(len[2 * u]);
  }
  let v = 1;
  let rest = at;
  while (v < size) {
    const goLeft = rest < weight[v - 1];
    if (goLeft) {
      v = 2 * v;
    } else {
      rest -= weight[v - 1];
      v = 2 * v + 1;
    }
  }
  return parts[v - size][rest];
}
```

```cpp
#include <string>
#include <vector>

char charAt(const std::vector<std::string>& parts, int at) {
    // 葉の数だけの「左側の長さ」を持つ、右に下りる木として読む
    int n = (int)parts.size();
    std::vector<int> weight;
    int size = 1;
    while (size < n) {
        size *= 2;
    }
    std::vector<int> len(2 * size, 0);
    for (int i = 0; i < n; i++) {
        len[size + i] = (int)parts[i].size();
    }
    for (int u = size - 1; u > 0; u--) {
        len[u] = len[2 * u] + len[2 * u + 1];
    }
    for (int u = 1; u < size; u++) {
        weight.push_back(len[2 * u]);
    }
    int v = 1;
    int rest = at;
    while (v < size) {
        bool goLeft = rest < weight[v - 1];
        if (goLeft) {
            v = 2 * v;
        } else {
            rest -= weight[v - 1];
            v = 2 * v + 1;
        }
    }
    return parts[v - size][rest];
}
```

```rust
fn char_at(parts: &[String], at: i32) -> char {
    // 葉の数だけの「左側の長さ」を持つ、右に下りる木として読む
    let n = parts.len() as i32;
    let mut weight: Vec<i32> = vec![];
    let mut size: i32 = 1;
    while size < n {
        size *= 2;
    }
    let mut len = vec![0; (2 * size) as usize];
    for i in 0..n {
        len[(size + i) as usize] = parts[i as usize].len() as i32;
    }
    for u in (1..=size - 1).rev() {
        len[u as usize] = len[(2 * u) as usize] + len[(2 * u + 1) as usize];
    }
    for u in 1..size {
        weight.push(len[(2 * u) as usize]);
    }
    let mut v: i32 = 1;
    let mut rest = at;
    while v < size {
        let go_left = rest < weight[(v - 1) as usize];
        if go_left {
            v = 2 * v;
        } else {
            rest -= weight[(v - 1) as usize];
            v = 2 * v + 1;
        }
    }
    parts[(v - size) as usize].as_bytes()[rest as usize] as char
}
```

```csharp
static char CharAt(List<string> parts, int at)
{
    // 葉の数だけの「左側の長さ」を持つ、右に下りる木として読む
    int n = parts.Count;
    var weight = new List<int>();
    int size = 1;
    while (size < n)
    {
        size *= 2;
    }
    List<int> len = Enumerable.Repeat(0, 2 * size).ToList();
    for (int i = 0; i < n; i++)
    {
        len[size + i] = parts[i].Length;
    }
    for (int u = size - 1; u > 0; u--)
    {
        len[u] = len[2 * u] + len[2 * u + 1];
    }
    for (int u = 1; u < size; u++)
    {
        weight.Add(len[2 * u]);
    }
    int v = 1;
    int rest = at;
    while (v < size)
    {
        bool goLeft = rest < weight[v - 1];
        if (goLeft)
        {
            v = 2 * v;
        }
        else
        {
            rest -= weight[v - 1];
            v = 2 * v + 1;
        }
    }
    return parts[v - size][rest];
}
```
