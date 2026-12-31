---
name: スキューヒープ
category: データ構造
subcategory: 木構造
complexity: O(log n)(ならし)
summary: 合わせるたびに左右の子を必ず入れ替えるだけで、つりあいの記録を何も持たずに速さを保つヒープ。
---

## 概要

左右の深さを覚えておくヒープは、合わせるのは速いが、点ごとに余分な数が要る。1986 年、スレイターとタージャンは、覚えるのをやめて「いつも左右を入れ替える」だけにしても、ならせば同じ速さになることを示した。1 回だけ遅いことはあっても、続けて遅くはならない。

## 仕組み

1. 2 つの根を比べ、小さい方を根にする
2. 残りを、その右の子と合わせる
3. 合わせた後、左右の子を入れ替える
4. 追加は 1 点のヒープと合わせる。取り出しは、根の左右を合わせる

## 特性・トレードオフ

- **長所**: 書くのがとても短い
- **弱点**: 1 回の操作は、いちばん悪いと O(n)

## 実装例

`skewHeap([7,3,9,1,8,5,2])` の結果は `[1,2,3]`(図と同じ入力)。

```python
def merge(a: int, b: int, key: list[int], left: list[int], right: list[int], path: list[int]) -> int:
    if a < 0:
        return b
    if b < 0:
        return a
    x = a
    y = b
    if key[y] < key[x]:
        x = b
        y = a
    path.append(x)
    down = merge(right[x], y, key, left, right, path)
    right[x] = left[x]
    left[x] = down
    return x


def skew_heap(a: list[int]) -> list[int]:
    key: list[int] = []
    left: list[int] = []
    right: list[int] = []
    out: list[int] = []
    root = -1
    for v in a:
        key.append(v)
        left.append(-1)
        right.append(-1)
        path: list[int] = []
        root = merge(root, len(key) - 1, key, left, right, path)
    for t in range(3):
        out.append(key[root])
        path: list[int] = []
        root = merge(left[root], right[root], key, left, right, path)
    return out
```

```typescript
function merge(a: number, b: number, key: number[], left: number[], right: number[], path: number[]): number {
  if (a < 0) {
    return b;
  }
  if (b < 0) {
    return a;
  }
  let x = a;
  let y = b;
  if (key[y] < key[x]) {
    x = b;
    y = a;
  }
  path.push(x);
  const down = merge(right[x], y, key, left, right, path);
  right[x] = left[x];
  left[x] = down;
  return x;
}

function skewHeap(a: number[]): number[] {
  const key: number[] = [];
  const left: number[] = [];
  const right: number[] = [];
  const out: number[] = [];
  let root = -1;
  for (const v of a) {
    key.push(v);
    left.push(-1);
    right.push(-1);
    const path: number[] = [];
    root = merge(root, key.length - 1, key, left, right, path);
  }
  for (let t = 0; t < 3; t++) {
    out.push(key[root]);
    const path: number[] = [];
    root = merge(left[root], right[root], key, left, right, path);
  }
  return out;
}
```

```cpp
#include <vector>

int merge(int a, int b, const std::vector<int>& key, std::vector<int>& left, std::vector<int>& right, std::vector<int>& path) {
    if (a < 0) {
        return b;
    }
    if (b < 0) {
        return a;
    }
    int x = a;
    int y = b;
    if (key[y] < key[x]) {
        x = b;
        y = a;
    }
    path.push_back(x);
    int down = merge(right[x], y, key, left, right, path);
    right[x] = left[x];
    left[x] = down;
    return x;
}

std::vector<int> skewHeap(const std::vector<int>& a) {
    std::vector<int> key;
    std::vector<int> left;
    std::vector<int> right;
    std::vector<int> out;
    int root = -1;
    for (int v : a) {
        key.push_back(v);
        left.push_back(-1);
        right.push_back(-1);
        std::vector<int> path;
        root = merge(root, (int)key.size() - 1, key, left, right, path);
    }
    for (int t = 0; t < 3; t++) {
        out.push_back(key[root]);
        std::vector<int> path;
        root = merge(left[root], right[root], key, left, right, path);
    }
    return out;
}
```

```rust
fn merge(a: i32, b: i32, key: &[i32], left: &mut Vec<i32>, right: &mut Vec<i32>, path: &mut Vec<i32>) -> i32 {
    if a < 0 {
        return b;
    }
    if b < 0 {
        return a;
    }
    let mut x = a;
    let mut y = b;
    if key[y as usize] < key[x as usize] {
        x = b;
        y = a;
    }
    path.push(x);
    let a_now = right[x as usize];
    let down = merge(a_now, y, key, left, right, path);
    right[x as usize] = left[x as usize];
    left[x as usize] = down;
    x
}

fn skew_heap(a: &[i32]) -> Vec<i32> {
    let mut key: Vec<i32> = vec![];
    let mut left: Vec<i32> = vec![];
    let mut right: Vec<i32> = vec![];
    let mut out: Vec<i32> = vec![];
    let mut root: i32 = -1;
    for &v in a {
        key.push(v);
        left.push(-1);
        right.push(-1);
        let mut path: Vec<i32> = vec![];
        root = merge(root, key.len() as i32 - 1, &key, &mut left, &mut right, &mut path);
    }
    for t in 0..3 {
        out.push(key[root as usize]);
        let mut path: Vec<i32> = vec![];
        let a_now = left[root as usize];
        let b = right[root as usize];
        root = merge(a_now, b, &key, &mut left, &mut right, &mut path);
    }
    out
}
```

```csharp
static int Merge(int a, int b, List<int> key, List<int> left, List<int> right, List<int> path)
{
    if (a < 0)
    {
        return b;
    }
    if (b < 0)
    {
        return a;
    }
    int x = a;
    int y = b;
    if (key[y] < key[x])
    {
        x = b;
        y = a;
    }
    path.Add(x);
    int down = Merge(right[x], y, key, left, right, path);
    right[x] = left[x];
    left[x] = down;
    return x;
}

static List<int> SkewHeap(List<int> a)
{
    var key = new List<int>();
    var left = new List<int>();
    var right = new List<int>();
    var @out = new List<int>();
    int root = -1;
    foreach (int v in a)
    {
        key.Add(v);
        left.Add(-1);
        right.Add(-1);
        var path = new List<int>();
        root = Merge(root, key.Count - 1, key, left, right, path);
    }
    for (int t = 0; t < 3; t++)
    {
        @out.Add(key[root]);
        var path = new List<int>();
        root = Merge(left[root], right[root], key, left, right, path);
    }
    return @out;
}
```
