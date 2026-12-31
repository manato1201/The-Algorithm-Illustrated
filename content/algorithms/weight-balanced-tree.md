---
name: 重みつりあい木
category: データ構造
subcategory: 木構造
complexity: O(log n)
summary: 部分木の「点の数」だけを見てつりあいを保つ二分探索木。数を持っているので、何番目かもすぐ分かる。
---

## 概要

高さや色を覚える木は、その数がほかの役に立たない。1972 年、ニーバーグとラインゴールドは、部分木の大きさでつりあいを取る木を考えた。大きさは「k 番目は何か」「何番目か」にそのまま使える。いまも、関数型の言語の標準の辞書によく使われている。

## 仕組み

1. ふつうの二分探索木と同じ所に入れる
2. 戻りながら、大きさを数え直す
3. 片方がもう片方の 3 倍を超えたら回転する
4. 内側が重いときは 2 回回す

## 特性・トレードオフ

- **長所**: 集合どうしを合わせる計算がとても速い
- **覚える数**: 大きさだけ

## 実装例

`weightBalanced([1,2,3,4,5,6,7,8],3)` の結果は `4`(図と同じ入力)。

```python
def spin(v: int, near: list[int], far: list[int], size: list[int]) -> int:
    # near 側の子を持ち上げる
    up = near[v]
    near[v] = far[up]
    far[up] = v
    size[v] = 1 + (0 if near[v] < 0 else size[near[v]]) + (0 if far[v] < 0 else size[far[v]])
    size[up] = 1 + (0 if near[up] < 0 else size[near[up]]) + size[v]
    return up


def insert(v: int, x: int, left: list[int], right: list[int], size: list[int], fixed: list[int]) -> int:
    if v < 0:
        return x
    if x < v:
        left[v] = insert(left[v], x, left, right, size, fixed)
    else:
        right[v] = insert(right[v], x, left, right, size, fixed)
    l = 0 if left[v] < 0 else size[left[v]]
    r = 0 if right[v] < 0 else size[right[v]]
    size[v] = 1 + l + r
    if l + r < 2:
        return v
    if r > 3 * l:
        fixed.append(v)
        c = right[v]
        a = 0 if left[c] < 0 else size[left[c]]
        b = 0 if right[c] < 0 else size[right[c]]
        if a >= 2 * b:
            right[v] = spin(c, left, right, size)
        return spin(v, right, left, size)
    if l > 3 * r:
        fixed.append(v)
        c = left[v]
        a = 0 if right[c] < 0 else size[right[c]]
        b = 0 if left[c] < 0 else size[left[c]]
        if a >= 2 * b:
            left[v] = spin(c, right, left, size)
        return spin(v, left, right, size)
    return v


def weight_balanced(a: list[int], k: int) -> int:
    # 点の番号 = 値。大きさは size に入れる
    left = [-1] * 20
    right = [-1] * 20
    size = [1] * 20
    root = -1
    for x in a:
        fixed: list[int] = []
        root = insert(root, x, left, right, size, fixed)
    v = root
    need = k
    while True:
        l = 0 if left[v] < 0 else size[left[v]]
        if need == l:
            return v
        if need < l:
            v = left[v]
        else:
            need -= l + 1
            v = right[v]
```

```typescript
function spin(v: number, near: number[], far: number[], size: number[]): number {
  // near 側の子を持ち上げる
  const up = near[v];
  near[v] = far[up];
  far[up] = v;
  size[v] = 1 + (near[v] < 0 ? 0 : size[near[v]]) + (far[v] < 0 ? 0 : size[far[v]]);
  size[up] = 1 + (near[up] < 0 ? 0 : size[near[up]]) + size[v];
  return up;
}

function insert(v: number, x: number, left: number[], right: number[], size: number[], fixed: number[]): number {
  if (v < 0) {
    return x;
  }
  if (x < v) {
    left[v] = insert(left[v], x, left, right, size, fixed);
  } else {
    right[v] = insert(right[v], x, left, right, size, fixed);
  }
  const l = left[v] < 0 ? 0 : size[left[v]];
  const r = right[v] < 0 ? 0 : size[right[v]];
  size[v] = 1 + l + r;
  if (l + r < 2) {
    return v;
  }
  if (r > 3 * l) {
    fixed.push(v);
    const c = right[v];
    const a = left[c] < 0 ? 0 : size[left[c]];
    const b = right[c] < 0 ? 0 : size[right[c]];
    if (a >= 2 * b) {
      right[v] = spin(c, left, right, size);
    }
    return spin(v, right, left, size);
  }
  if (l > 3 * r) {
    fixed.push(v);
    const c = left[v];
    const a = right[c] < 0 ? 0 : size[right[c]];
    const b = left[c] < 0 ? 0 : size[left[c]];
    if (a >= 2 * b) {
      left[v] = spin(c, right, left, size);
    }
    return spin(v, left, right, size);
  }
  return v;
}

function weightBalanced(a: number[], k: number): number {
  // 点の番号 = 値。大きさは size に入れる
  const left = Array<number>(20).fill(-1);
  const right = Array<number>(20).fill(-1);
  const size = Array<number>(20).fill(1);
  let root = -1;
  for (const x of a) {
    const fixed: number[] = [];
    root = insert(root, x, left, right, size, fixed);
  }
  let v = root;
  let need = k;
  while (true) {
    const l = left[v] < 0 ? 0 : size[left[v]];
    if (need === l) {
      return v;
    }
    if (need < l) {
      v = left[v];
    } else {
      need -= l + 1;
      v = right[v];
    }
  }
}
```

```cpp
#include <vector>

int spin(int v, std::vector<int>& near_, std::vector<int>& far_, std::vector<int>& size) {
    // near 側の子を持ち上げる
    int up = near_[v];
    near_[v] = far_[up];
    far_[up] = v;
    size[v] = 1 + (near_[v] < 0 ? 0 : size[near_[v]]) + (far_[v] < 0 ? 0 : size[far_[v]]);
    size[up] = 1 + (near_[up] < 0 ? 0 : size[near_[up]]) + size[v];
    return up;
}

int insert(int v, int x, std::vector<int>& left, std::vector<int>& right, std::vector<int>& size, std::vector<int>& fixed) {
    if (v < 0) {
        return x;
    }
    if (x < v) {
        left[v] = insert(left[v], x, left, right, size, fixed);
    } else {
        right[v] = insert(right[v], x, left, right, size, fixed);
    }
    int l = left[v] < 0 ? 0 : size[left[v]];
    int r = right[v] < 0 ? 0 : size[right[v]];
    size[v] = 1 + l + r;
    if (l + r < 2) {
        return v;
    }
    if (r > 3 * l) {
        fixed.push_back(v);
        int c = right[v];
        int a = left[c] < 0 ? 0 : size[left[c]];
        int b = right[c] < 0 ? 0 : size[right[c]];
        if (a >= 2 * b) {
            right[v] = spin(c, left, right, size);
        }
        return spin(v, right, left, size);
    }
    if (l > 3 * r) {
        fixed.push_back(v);
        int c = left[v];
        int a = right[c] < 0 ? 0 : size[right[c]];
        int b = left[c] < 0 ? 0 : size[left[c]];
        if (a >= 2 * b) {
            left[v] = spin(c, right, left, size);
        }
        return spin(v, left, right, size);
    }
    return v;
}

int weightBalanced(const std::vector<int>& a, int k) {
    // 点の番号 = 値。大きさは size に入れる
    std::vector<int> left(20, -1);
    std::vector<int> right(20, -1);
    std::vector<int> size(20, 1);
    int root = -1;
    for (int x : a) {
        std::vector<int> fixed;
        root = insert(root, x, left, right, size, fixed);
    }
    int v = root;
    int need = k;
    while (true) {
        int l = left[v] < 0 ? 0 : size[left[v]];
        if (need == l) {
            return v;
        }
        if (need < l) {
            v = left[v];
        } else {
            need -= l + 1;
            v = right[v];
        }
    }
}
```

```rust
fn spin(v: i32, near: &mut Vec<i32>, far: &mut Vec<i32>, size: &mut Vec<i32>) -> i32 {
    // near 側の子を持ち上げる
    let up = near[v as usize];
    near[v as usize] = far[up as usize];
    far[up as usize] = v;
    size[v as usize] = 1 + (if near[v as usize] < 0 { 0 } else { size[near[v as usize] as usize] }) + (if far[v as usize] < 0 { 0 } else { size[far[v as usize] as usize] });
    size[up as usize] = 1 + (if near[up as usize] < 0 { 0 } else { size[near[up as usize] as usize] }) + size[v as usize];
    up
}

fn insert(v: i32, x: i32, left: &mut Vec<i32>, right: &mut Vec<i32>, size: &mut Vec<i32>, fixed: &mut Vec<i32>) -> i32 {
    if v < 0 {
        return x;
    }
    if x < v {
        let v_now = left[v as usize];
        left[v as usize] = insert(v_now, x, left, right, size, fixed);
    } else {
        let v_now = right[v as usize];
        right[v as usize] = insert(v_now, x, left, right, size, fixed);
    }
    let l = if left[v as usize] < 0 { 0 } else { size[left[v as usize] as usize] };
    let r = if right[v as usize] < 0 { 0 } else { size[right[v as usize] as usize] };
    size[v as usize] = 1 + l + r;
    if l + r < 2 {
        return v;
    }
    if r > 3 * l {
        fixed.push(v);
        let c = right[v as usize];
        let a = if left[c as usize] < 0 { 0 } else { size[left[c as usize] as usize] };
        let b = if right[c as usize] < 0 { 0 } else { size[right[c as usize] as usize] };
        if a >= 2 * b {
            right[v as usize] = spin(c, left, right, size);
        }
        return spin(v, right, left, size);
    }
    if l > 3 * r {
        fixed.push(v);
        let c = left[v as usize];
        let a = if right[c as usize] < 0 { 0 } else { size[right[c as usize] as usize] };
        let b = if left[c as usize] < 0 { 0 } else { size[left[c as usize] as usize] };
        if a >= 2 * b {
            left[v as usize] = spin(c, right, left, size);
        }
        return spin(v, left, right, size);
    }
    v
}

fn weight_balanced(a: &[i32], k: i32) -> i32 {
    // 点の番号 = 値。大きさは size に入れる
    let mut left = vec![-1; 20];
    let mut right = vec![-1; 20];
    let mut size = vec![1; 20];
    let mut root: i32 = -1;
    for &x in a {
        let mut fixed: Vec<i32> = vec![];
        root = insert(root, x, &mut left, &mut right, &mut size, &mut fixed);
    }
    let mut v = root;
    let mut need = k;
    loop {
        let l = if left[v as usize] < 0 { 0 } else { size[left[v as usize] as usize] };
        if need == l {
            return v;
        }
        if need < l {
            v = left[v as usize];
        } else {
            need -= l + 1;
            v = right[v as usize];
        }
    }
}
```

```csharp
static int Spin(int v, List<int> near, List<int> far, List<int> size)
{
    // near 側の子を持ち上げる
    int up = near[v];
    near[v] = far[up];
    far[up] = v;
    size[v] = 1 + (near[v] < 0 ? 0 : size[near[v]]) + (far[v] < 0 ? 0 : size[far[v]]);
    size[up] = 1 + (near[up] < 0 ? 0 : size[near[up]]) + size[v];
    return up;
}

static int Insert(int v, int x, List<int> left, List<int> right, List<int> size, List<int> @fixed)
{
    if (v < 0)
    {
        return x;
    }
    if (x < v)
    {
        left[v] = Insert(left[v], x, left, right, size, @fixed);
    }
    else
    {
        right[v] = Insert(right[v], x, left, right, size, @fixed);
    }
    int l = left[v] < 0 ? 0 : size[left[v]];
    int r = right[v] < 0 ? 0 : size[right[v]];
    size[v] = 1 + l + r;
    if (l + r < 2)
    {
        return v;
    }
    if (r > 3 * l)
    {
        @fixed.Add(v);
        int c = right[v];
        int a = left[c] < 0 ? 0 : size[left[c]];
        int b = right[c] < 0 ? 0 : size[right[c]];
        if (a >= 2 * b)
        {
            right[v] = Spin(c, left, right, size);
        }
        return Spin(v, right, left, size);
    }
    if (l > 3 * r)
    {
        @fixed.Add(v);
        int c = left[v];
        int a = right[c] < 0 ? 0 : size[right[c]];
        int b = left[c] < 0 ? 0 : size[left[c]];
        if (a >= 2 * b)
        {
            left[v] = Spin(c, right, left, size);
        }
        return Spin(v, left, right, size);
    }
    return v;
}

static int WeightBalanced(List<int> a, int k)
{
    // 点の番号 = 値。大きさは size に入れる
    List<int> left = Enumerable.Repeat(-1, 20).ToList();
    List<int> right = Enumerable.Repeat(-1, 20).ToList();
    List<int> size = Enumerable.Repeat(1, 20).ToList();
    int root = -1;
    foreach (int x in a)
    {
        var @fixed = new List<int>();
        root = Insert(root, x, left, right, size, @fixed);
    }
    int v = root;
    int need = k;
    while (true)
    {
        int l = left[v] < 0 ? 0 : size[left[v]];
        if (need == l)
        {
            return v;
        }
        if (need < l)
        {
            v = left[v];
        }
        else
        {
            need -= l + 1;
            v = right[v];
        }
    }
}
```
