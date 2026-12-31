---
name: 木の中心(葉むき)
category: グラフ
subcategory: 連結性・順序
complexity: O(V)
summary: 葉を一斉に取り除くことを繰り返し、最後に残った 1 点か 2 点を中心とする。
---

## 概要

ネットワークのどこに親機を置けば、最も遠い端末までが近くなるか。木の外側から 1 皮ずつむいていくと、どの端からも同じ速さで近づくので、最後に残った所が中心になる。

## 仕組み

1. つながりが 1 本だけの点(葉)を全部集める
2. まとめて取り除き、隣のつながりの数を減らす
3. 残りが 2 点以下になるまで繰り返す

## 特性・トレードオフ

- **中心の数**: 必ず 1 つか 2 つ(隣どうし)
- **計算量**: どの点も 1 回取り除くだけ
- **応用**: 木の形を比べるとき、中心を根にすれば比べ方が決まる

## 実装例

`treeCenter(9,[[0,1],[1,2],[2,3],[3,4],[2,5],[5,6],[6,7],[5,8]])` の結果は `[2,5]`(図と同じ入力)。

```python
def tree_center(n: int, edges: list[list[int]]) -> list[int]:
    deg = [0] * n
    gone = [0] * n
    for a, b in edges:
        deg[a] += 1
        deg[b] += 1
    rest = n
    while rest > 2:
        leaves: list[int] = []
        for v in range(n):
            if gone[v] == 0 and deg[v] == 1:
                leaves.append(v)
        for v in leaves:
            gone[v] = 1
            rest -= 1
            for a, b in edges:
                if a == v:
                    deg[b] -= 1
                if b == v:
                    deg[a] -= 1
    center: list[int] = []
    for v in range(n):
        if gone[v] == 0:
            center.append(v)
    return center
```

```typescript
function treeCenter(n: number, edges: number[][]): number[] {
  const deg = Array<number>(n).fill(0);
  const gone = Array<number>(n).fill(0);
  for (const [a, b] of edges) {
    deg[a]++;
    deg[b]++;
  }
  let rest = n;
  while (rest > 2) {
    const leaves: number[] = [];
    for (let v = 0; v < n; v++) {
      if (gone[v] === 0 && deg[v] === 1) {
        leaves.push(v);
      }
    }
    for (const v of leaves) {
      gone[v] = 1;
      rest--;
      for (const [a, b] of edges) {
        if (a === v) {
          deg[b]--;
        }
        if (b === v) {
          deg[a]--;
        }
      }
    }
  }
  const center: number[] = [];
  for (let v = 0; v < n; v++) {
    if (gone[v] === 0) {
      center.push(v);
    }
  }
  return center;
}
```

```cpp
#include <vector>

std::vector<int> treeCenter(int n, const std::vector<std::vector<int>>& edges) {
    std::vector<int> deg(n, 0);
    std::vector<int> gone(n, 0);
    for (const auto& item : edges) {
        int a = item[0], b = item[1];
        deg[a]++;
        deg[b]++;
    }
    int rest = n;
    while (rest > 2) {
        std::vector<int> leaves;
        for (int v = 0; v < n; v++) {
            if (gone[v] == 0 && deg[v] == 1) {
                leaves.push_back(v);
            }
        }
        for (int v : leaves) {
            gone[v] = 1;
            rest--;
            for (const auto& item2 : edges) {
                int a = item2[0], b = item2[1];
                if (a == v) {
                    deg[b]--;
                }
                if (b == v) {
                    deg[a]--;
                }
            }
        }
    }
    std::vector<int> center;
    for (int v = 0; v < n; v++) {
        if (gone[v] == 0) {
            center.push_back(v);
        }
    }
    return center;
}
```

```rust
fn tree_center(n: i32, edges: &[Vec<i32>]) -> Vec<i32> {
    let mut deg = vec![0; n as usize];
    let mut gone = vec![0; n as usize];
    for item in edges {
        let (a, b) = (item[0], item[1]);
        deg[a as usize] += 1;
        deg[b as usize] += 1;
    }
    let mut rest = n;
    while rest > 2 {
        let mut leaves: Vec<i32> = vec![];
        for v in 0..n {
            if gone[v as usize] == 0 && deg[v as usize] == 1 {
                leaves.push(v);
            }
        }
        for &v in &leaves {
            gone[v as usize] = 1;
            rest -= 1;
            for item in edges {
                let (a, b) = (item[0], item[1]);
                if a == v {
                    deg[b as usize] -= 1;
                }
                if b == v {
                    deg[a as usize] -= 1;
                }
            }
        }
    }
    let mut center: Vec<i32> = vec![];
    for v in 0..n {
        if gone[v as usize] == 0 {
            center.push(v);
        }
    }
    center
}
```

```csharp
static List<int> TreeCenter(int n, List<List<int>> edges)
{
    List<int> deg = Enumerable.Repeat(0, n).ToList();
    List<int> gone = Enumerable.Repeat(0, n).ToList();
    foreach (var item in edges)
    {
        int a = item[0], b = item[1];
        deg[a]++;
        deg[b]++;
    }
    int rest = n;
    while (rest > 2)
    {
        var leaves = new List<int>();
        for (int v = 0; v < n; v++)
        {
            if (gone[v] == 0 && deg[v] == 1)
            {
                leaves.Add(v);
            }
        }
        foreach (int v in leaves)
        {
            gone[v] = 1;
            rest--;
            foreach (var item2 in edges)
            {
                int a = item2[0], b = item2[1];
                if (a == v)
                {
                    deg[b]--;
                }
                if (b == v)
                {
                    deg[a]--;
                }
            }
        }
    }
    var center = new List<int>();
    for (int v = 0; v < n; v++)
    {
        if (gone[v] == 0)
        {
            center.Add(v);
        }
    }
    return center;
}
```
