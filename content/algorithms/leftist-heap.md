---
name: 左偏ヒープ
category: データ構造
subcategory: 木構造
complexity: 合併 O(log n)
summary: "2 つのヒープを素早く 1 つに合わせられるように、左側を深くしておく木。"
---

## 概要

配列の二分ヒープは速いが、2 つを合わせるには作り直しになる。右の道をいつも短く保っておけば、右側だけをたどって合わせることができ、log n 回で済む。1972 年に考えられた、合わせられるヒープの最初の例。

## 仕組み

1. 2 つの根を比べ、小さい方を全体の根にする
2. その右の子と、もう一方のヒープを合わせる
3. 左より右が深くなったら、左右を入れ替える

## 特性・トレードオフ

- **計算量**: 合併・追加・取り出しが O(log n)
- **深さの測り方**: いちばん近い空きまでの距離を使う
- **仲間**: 距離も持たない、もっと簡単なねじれヒープ

## 実装例

`leftist([3,10,8,21,14,17],[6,12,7,18,24])` の結果は `3`(図と同じ入力)。

```python
def merge(key: list[int], left: list[int], right: list[int], dist: list[int], a: int, b: int) -> int:
    if a < 0:
        return b
    if b < 0:
        return a
    top = a if key[a] <= key[b] else b
    low = b if top == a else a
    right[top] = merge(key, left, right, dist, right[top], low)
    l = left[top]
    r = right[top]
    if (0 if l < 0 else dist[l]) < (0 if r < 0 else dist[r]):
        left[top] = r
        right[top] = l
    dist[top] = 1 + (0 if right[top] < 0 else dist[right[top]])
    return top


def leftist(a: list[int], b: list[int]) -> int:
    key: list[int] = []
    left: list[int] = []
    right: list[int] = []
    dist: list[int] = []
    root = -1
    other = -1
    for v in a:
        key.append(v)
        left.append(-1)
        right.append(-1)
        dist.append(1)
    for v in b:
        key.append(v)
        left.append(-1)
        right.append(-1)
        dist.append(1)
    # 1 つ目は 3 を根、2 つ目は 6 を根とする、手で作った左偏の木
    left[0] = 1
    right[0] = 2
    left[1] = 3
    right[1] = 4
    left[2] = 5
    left[6] = 7
    right[6] = 8
    left[7] = 9
    left[8] = 10
    dist[0] = 2
    dist[1] = 2
    dist[6] = 2
    root = 0
    other = 6
    root = merge(key, left, right, dist, root, other)
    return key[root]
```

```typescript
function merge(key: number[], left: number[], right: number[], dist: number[], a: number, b: number): number {
  if (a < 0) {
    return b;
  }
  if (b < 0) {
    return a;
  }
  const top = key[a] <= key[b] ? a : b;
  const low = top === a ? b : a;
  right[top] = merge(key, left, right, dist, right[top], low);
  const l = left[top];
  const r = right[top];
  if ((l < 0 ? 0 : dist[l]) < (r < 0 ? 0 : dist[r])) {
    left[top] = r;
    right[top] = l;
  }
  dist[top] = 1 + (right[top] < 0 ? 0 : dist[right[top]]);
  return top;
}

function leftist(a: number[], b: number[]): number {
  const key: number[] = [];
  const left: number[] = [];
  const right: number[] = [];
  const dist: number[] = [];
  let root = -1;
  let other = -1;
  for (const v of a) {
    key.push(v);
    left.push(-1);
    right.push(-1);
    dist.push(1);
  }
  for (const v of b) {
    key.push(v);
    left.push(-1);
    right.push(-1);
    dist.push(1);
  }
  // 1 つ目は 3 を根、2 つ目は 6 を根とする、手で作った左偏の木
  left[0] = 1;
  right[0] = 2;
  left[1] = 3;
  right[1] = 4;
  left[2] = 5;
  left[6] = 7;
  right[6] = 8;
  left[7] = 9;
  left[8] = 10;
  dist[0] = 2;
  dist[1] = 2;
  dist[6] = 2;
  root = 0;
  other = 6;
  root = merge(key, left, right, dist, root, other);
  return key[root];
}
```

```cpp
#include <vector>

int merge(const std::vector<int>& key, std::vector<int>& left, std::vector<int>& right, std::vector<int>& dist, int a, int b) {
    if (a < 0) {
        return b;
    }
    if (b < 0) {
        return a;
    }
    int top = key[a] <= key[b] ? a : b;
    int low = top == a ? b : a;
    right[top] = merge(key, left, right, dist, right[top], low);
    int l = left[top];
    int r = right[top];
    if ((l < 0 ? 0 : dist[l]) < (r < 0 ? 0 : dist[r])) {
        left[top] = r;
        right[top] = l;
    }
    dist[top] = 1 + (right[top] < 0 ? 0 : dist[right[top]]);
    return top;
}

int leftist(const std::vector<int>& a, const std::vector<int>& b) {
    std::vector<int> key;
    std::vector<int> left;
    std::vector<int> right;
    std::vector<int> dist;
    int root = -1;
    int other = -1;
    for (int v : a) {
        key.push_back(v);
        left.push_back(-1);
        right.push_back(-1);
        dist.push_back(1);
    }
    for (int v : b) {
        key.push_back(v);
        left.push_back(-1);
        right.push_back(-1);
        dist.push_back(1);
    }
    // 1 つ目は 3 を根、2 つ目は 6 を根とする、手で作った左偏の木
    left[0] = 1;
    right[0] = 2;
    left[1] = 3;
    right[1] = 4;
    left[2] = 5;
    left[6] = 7;
    right[6] = 8;
    left[7] = 9;
    left[8] = 10;
    dist[0] = 2;
    dist[1] = 2;
    dist[6] = 2;
    root = 0;
    other = 6;
    root = merge(key, left, right, dist, root, other);
    return key[root];
}
```

```rust
fn merge(key: &[i32], left: &mut Vec<i32>, right: &mut Vec<i32>, dist: &mut Vec<i32>, a: i32, b: i32) -> i32 {
    if a < 0 {
        return b;
    }
    if b < 0 {
        return a;
    }
    let top = if key[a as usize] <= key[b as usize] { a } else { b };
    let low = if top == a { b } else { a };
    let a_now = right[top as usize];
    right[top as usize] = merge(key, left, right, dist, a_now, low);
    let l = left[top as usize];
    let r = right[top as usize];
    if (if l < 0 { 0 } else { dist[l as usize] }) < (if r < 0 { 0 } else { dist[r as usize] }) {
        left[top as usize] = r;
        right[top as usize] = l;
    }
    dist[top as usize] = 1 + (if right[top as usize] < 0 { 0 } else { dist[right[top as usize] as usize] });
    top
}

fn leftist(a: &[i32], b: &[i32]) -> i32 {
    let mut key: Vec<i32> = vec![];
    let mut left: Vec<i32> = vec![];
    let mut right: Vec<i32> = vec![];
    let mut dist: Vec<i32> = vec![];
    let mut root: i32 = -1;
    let mut other: i32 = -1;
    for &v in a {
        key.push(v);
        left.push(-1);
        right.push(-1);
        dist.push(1);
    }
    for &v in b {
        key.push(v);
        left.push(-1);
        right.push(-1);
        dist.push(1);
    }
    // 1 つ目は 3 を根、2 つ目は 6 を根とする、手で作った左偏の木
    left[0] = 1;
    right[0] = 2;
    left[1] = 3;
    right[1] = 4;
    left[2] = 5;
    left[6] = 7;
    right[6] = 8;
    left[7] = 9;
    left[8] = 10;
    dist[0] = 2;
    dist[1] = 2;
    dist[6] = 2;
    root = 0;
    other = 6;
    root = merge(&key, &mut left, &mut right, &mut dist, root, other);
    key[root as usize]
}
```

```csharp
static int Merge(List<int> key, List<int> left, List<int> right, List<int> dist, int a, int b)
{
    if (a < 0)
    {
        return b;
    }
    if (b < 0)
    {
        return a;
    }
    int top = key[a] <= key[b] ? a : b;
    int low = top == a ? b : a;
    right[top] = Merge(key, left, right, dist, right[top], low);
    int l = left[top];
    int r = right[top];
    if ((l < 0 ? 0 : dist[l]) < (r < 0 ? 0 : dist[r]))
    {
        left[top] = r;
        right[top] = l;
    }
    dist[top] = 1 + (right[top] < 0 ? 0 : dist[right[top]]);
    return top;
}

static int Leftist(List<int> a, List<int> b)
{
    var key = new List<int>();
    var left = new List<int>();
    var right = new List<int>();
    var dist = new List<int>();
    int root = -1;
    int other = -1;
    foreach (int v in a)
    {
        key.Add(v);
        left.Add(-1);
        right.Add(-1);
        dist.Add(1);
    }
    foreach (int v in b)
    {
        key.Add(v);
        left.Add(-1);
        right.Add(-1);
        dist.Add(1);
    }
    // 1 つ目は 3 を根、2 つ目は 6 を根とする、手で作った左偏の木
    left[0] = 1;
    right[0] = 2;
    left[1] = 3;
    right[1] = 4;
    left[2] = 5;
    left[6] = 7;
    right[6] = 8;
    left[7] = 9;
    left[8] = 10;
    dist[0] = 2;
    dist[1] = 2;
    dist[6] = 2;
    root = 0;
    other = 6;
    root = Merge(key, left, right, dist, root, other);
    return key[root];
}
```
