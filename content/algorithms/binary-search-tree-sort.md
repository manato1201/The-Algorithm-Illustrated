---
name: 二分探索木ソート
category: ソート
subcategory: 比較ベース
complexity: 平均 O(n log n)・最悪 O(n²)
summary: 値を二分探索木に順に入れ、左・自分・右の順にたどって取り出すソート。
---

## 概要

「木に入れて、順にたどる」だけで整列ができることを示す、いちばん素直な木のソート。クイックソートと同じ比較を、木の形で行っていると見ることもできる(根が最初の基準値にあたる)。

## 仕組み

1. 根から、入れる値が小さければ左、そうでなければ右へ進む
2. 空いている所に着いたら、そこに新しい節を付ける
3. すべて入れたら、左の部分木・自分・右の部分木の順にたどる
4. たどった順に並べると、整列した列になる

## 特性・トレードオフ

- **計算量**: 平均 O(n log n)。整列済みの入力では木が一本に伸び、O(n²) になる
- **場所**: 節ごとに左右の番号が要るので O(n)
- **安定性**: 同じ値を右へ送れば、元の順番が保たれる
- **改良**: 赤黒木などの平衡木にすると、最悪でも O(n log n)

## 実装例

`treeSort([50,30,70,20,40,60,80,35])` の結果は `[20,30,35,40,50,60,70,80]`(図と同じ入力)。

```python
def walk(v: int, key: list[int], left: list[int], right: list[int], out: list[int]) -> None:
    if v < 0:
        return
    walk(left[v], key, left, right, out)
    out.append(key[v])
    walk(right[v], key, left, right, out)


def tree_sort(a: list[int]) -> list[int]:
    key: list[int] = []
    left: list[int] = []
    right: list[int] = []
    for x in a:
        node = len(key)
        key.append(x)
        left.append(-1)
        right.append(-1)
        v = 0
        from_ = -1
        # 根から下りて、空いている所を探す
        while v != node and v >= 0:
            from_ = v
            v = left[v] if x < key[v] else right[v]
        if from_ >= 0 and x < key[from_]:
            left[from_] = node
        elif from_ >= 0:
            right[from_] = node
    out: list[int] = []
    walk(0, key, left, right, out)
    return out
```

```typescript
function walk(v: number, key: number[], left: number[], right: number[], out: number[]): void {
  if (v < 0) {
    return;
  }
  walk(left[v], key, left, right, out);
  out.push(key[v]);
  walk(right[v], key, left, right, out);
}

function treeSort(a: number[]): number[] {
  const key: number[] = [];
  const left: number[] = [];
  const right: number[] = [];
  for (const x of a) {
    const node = key.length;
    key.push(x);
    left.push(-1);
    right.push(-1);
    let v = 0;
    let from = -1;
    // 根から下りて、空いている所を探す
    while (v !== node && v >= 0) {
      from = v;
      v = x < key[v] ? left[v] : right[v];
    }
    if (from >= 0 && x < key[from]) {
      left[from] = node;
    } else if (from >= 0) {
      right[from] = node;
    }
  }
  const out: number[] = [];
  walk(0, key, left, right, out);
  return out;
}
```

```cpp
#include <vector>

void walk(int v, const std::vector<int>& key, const std::vector<int>& left, const std::vector<int>& right, std::vector<int>& out) {
    if (v < 0) {
        return;
    }
    walk(left[v], key, left, right, out);
    out.push_back(key[v]);
    walk(right[v], key, left, right, out);
}

std::vector<int> treeSort(const std::vector<int>& a) {
    std::vector<int> key;
    std::vector<int> left;
    std::vector<int> right;
    for (int x : a) {
        int node = (int)key.size();
        key.push_back(x);
        left.push_back(-1);
        right.push_back(-1);
        int v = 0;
        int from = -1;
        // 根から下りて、空いている所を探す
        while (v != node && v >= 0) {
            from = v;
            v = x < key[v] ? left[v] : right[v];
        }
        if (from >= 0 && x < key[from]) {
            left[from] = node;
        } else if (from >= 0) {
            right[from] = node;
        }
    }
    std::vector<int> out;
    walk(0, key, left, right, out);
    return out;
}
```

```rust
fn walk(v: i32, key: &[i32], left: &[i32], right: &[i32], out: &mut Vec<i32>) {
    if v < 0 {
        return;
    }
    walk(left[v as usize], key, left, right, out);
    out.push(key[v as usize]);
    walk(right[v as usize], key, left, right, out);
}

fn tree_sort(a: &[i32]) -> Vec<i32> {
    let mut key: Vec<i32> = vec![];
    let mut left: Vec<i32> = vec![];
    let mut right: Vec<i32> = vec![];
    for &x in a {
        let node = key.len() as i32;
        key.push(x);
        left.push(-1);
        right.push(-1);
        let mut v: i32 = 0;
        let mut from: i32 = -1;
        // 根から下りて、空いている所を探す
        while v != node && v >= 0 {
            from = v;
            v = if x < key[v as usize] { left[v as usize] } else { right[v as usize] };
        }
        if from >= 0 && x < key[from as usize] {
            left[from as usize] = node;
        } else if from >= 0 {
            right[from as usize] = node;
        }
    }
    let mut out: Vec<i32> = vec![];
    walk(0, &key, &left, &right, &mut out);
    out
}
```

```csharp
static void Walk(int v, List<int> key, List<int> left, List<int> right, List<int> @out)
{
    if (v < 0)
    {
        return;
    }
    Walk(left[v], key, left, right, @out);
    @out.Add(key[v]);
    Walk(right[v], key, left, right, @out);
}

static List<int> TreeSort(List<int> a)
{
    var key = new List<int>();
    var left = new List<int>();
    var right = new List<int>();
    foreach (int x in a)
    {
        int node = key.Count;
        key.Add(x);
        left.Add(-1);
        right.Add(-1);
        int v = 0;
        int from = -1;
        // 根から下りて、空いている所を探す
        while (v != node && v >= 0)
        {
            from = v;
            v = x < key[v] ? left[v] : right[v];
        }
        if (from >= 0 && x < key[from])
        {
            left[from] = node;
        }
        else if (from >= 0)
        {
            right[from] = node;
        }
    }
    var @out = new List<int>();
    Walk(0, key, left, right, @out);
    return @out;
}
```
