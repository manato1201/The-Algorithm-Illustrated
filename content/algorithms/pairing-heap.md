---
name: ペアリングヒープ
category: データ構造
subcategory: 木構造
complexity: 追加 O(1)、取り出し ならし O(log n)
summary: 根どうしを比べて片方の下につなぐだけの、とても簡単で速いヒープ。
---

## 概要

フィボナッチヒープは理論では最速だが、作りが複雑で実際には遅い。1986 年に「比べて、つなぐ」だけの簡単な形が示された。取り出すときに、子を 2 つずつ組にして合わせるのが名前の由来。実際に測ると、たいていこちらの方が速い。

## 仕組み

1. 追加・合併は、根を比べて大きい方を小さい方の子にする
2. 最小の取り出しは、根の子を左から 2 つずつ組にして合わせる
3. できた木を、右から順に 1 つに合わせる

## 特性・トレードオフ

- **計算量**: 追加が O(1)、取り出しはならして O(log n)
- **長所**: 番号の管理がいらず、短く書ける
- **使いどころ**: ダイクストラ法の優先度付きキュー

## 実装例

`pairingHeap([5,9,3,7,8,2,6])` の結果は `[2,3,5]`(図と同じ入力)。

```python
def link(key: list[int], kids: list[list[int]], a: int, b: int) -> int:
    if key[a] <= key[b]:
        kids[a].append(b)
        return a
    kids[b].append(a)
    return b


def pairing_heap(a: list[int]) -> list[int]:
    kids = [[] for _ in range(len(a))]
    out: list[int] = []
    root = 0
    for i in range(1, len(a)):
        root = link(a, kids, root, i)
    for t in range(3):
        out.append(a[root])
        row = kids[root][:]
        half: list[int] = []
        for i in range(0, len(row), 2):
            half.append(link(a, kids, row[i], row[i + 1]) if i < len(row) - 1 else row[i])
        root = half[len(half) - 1]
        for i in range(len(half) - 2, -1, -1):
            root = link(a, kids, root, half[i])
    return out
```

```typescript
function link(key: number[], kids: number[][], a: number, b: number): number {
  if (key[a] <= key[b]) {
    kids[a].push(b);
    return a;
  }
  kids[b].push(a);
  return b;
}

function pairingHeap(a: number[]): number[] {
  const kids: number[][] = Array.from({ length: a.length }, () => []);
  const out: number[] = [];
  let root = 0;
  for (let i = 1; i < a.length; i++) {
    root = link(a, kids, root, i);
  }
  for (let t = 0; t < 3; t++) {
    out.push(a[root]);
    const row = [...kids[root]];
    const half: number[] = [];
    for (let i = 0; i < row.length; i += 2) {
      half.push(i < row.length - 1 ? link(a, kids, row[i], row[i + 1]) : row[i]);
    }
    root = half[half.length - 1];
    for (let i = half.length - 2; i >= 0; i--) {
      root = link(a, kids, root, half[i]);
    }
  }
  return out;
}
```

```cpp
#include <vector>

int link(const std::vector<int>& key, std::vector<std::vector<int>>& kids, int a, int b) {
    if (key[a] <= key[b]) {
        kids[a].push_back(b);
        return a;
    }
    kids[b].push_back(a);
    return b;
}

std::vector<int> pairingHeap(const std::vector<int>& a) {
    std::vector<std::vector<int>> kids((int)a.size());
    std::vector<int> out;
    int root = 0;
    for (int i = 1; i < (int)a.size(); i++) {
        root = link(a, kids, root, i);
    }
    for (int t = 0; t < 3; t++) {
        out.push_back(a[root]);
        std::vector<int> row = kids[root];
        std::vector<int> half;
        for (int i = 0; i < (int)row.size(); i += 2) {
            half.push_back(i < (int)row.size() - 1 ? link(a, kids, row[i], row[i + 1]) : row[i]);
        }
        root = half[(int)half.size() - 1];
        for (int i = (int)half.size() - 2; i >= 0; i--) {
            root = link(a, kids, root, half[i]);
        }
    }
    return out;
}
```

```rust
fn link(key: &[i32], kids: &mut Vec<Vec<i32>>, a: i32, b: i32) -> i32 {
    if key[a as usize] <= key[b as usize] {
        kids[a as usize].push(b);
        return a;
    }
    kids[b as usize].push(a);
    b
}

fn pairing_heap(a: &[i32]) -> Vec<i32> {
    let mut kids: Vec<Vec<i32>> = vec![Vec::new(); (a.len() as i32) as usize];
    let mut out: Vec<i32> = vec![];
    let mut root: i32 = 0;
    for i in 1..a.len() as i32 {
        root = link(a, &mut kids, root, i);
    }
    for t in 0..3 {
        out.push(a[root as usize]);
        let row = kids[root as usize].clone();
        let mut half: Vec<i32> = vec![];
        for i in (0..row.len() as i32).step_by(2) {
            half.push(if i < row.len() as i32 - 1 { link(a, &mut kids, row[i as usize], row[(i + 1) as usize]) } else { row[i as usize] });
        }
        root = half[(half.len() as i32 - 1) as usize];
        for i in (0..=half.len() as i32 - 2).rev() {
            root = link(a, &mut kids, root, half[i as usize]);
        }
    }
    out
}
```

```csharp
static int Link(List<int> key, List<List<int>> kids, int a, int b)
{
    if (key[a] <= key[b])
    {
        kids[a].Add(b);
        return a;
    }
    kids[b].Add(a);
    return b;
}

static List<int> PairingHeap(List<int> a)
{
    List<List<int>> kids = Enumerable.Range(0, a.Count).Select(_ => new List<int>()).ToList();
    var @out = new List<int>();
    int root = 0;
    for (int i = 1; i < a.Count; i++)
    {
        root = Link(a, kids, root, i);
    }
    for (int t = 0; t < 3; t++)
    {
        @out.Add(a[root]);
        var row = new List<int>(kids[root]);
        var half = new List<int>();
        for (int i = 0; i < row.Count; i += 2)
        {
            half.Add(i < row.Count - 1 ? Link(a, kids, row[i], row[i + 1]) : row[i]);
        }
        root = half[half.Count - 1];
        for (int i = half.Count - 2; i >= 0; i--)
        {
            root = Link(a, kids, root, half[i]);
        }
    }
    return @out;
}
```
