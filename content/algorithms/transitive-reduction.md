---
name: 推移的簡約
category: グラフ
subcategory: 連結性・順序
complexity: O(VE)
summary: 「行ける・行けない」を変えずに、なくてもよい辺をすべて取り除く。
---

## 概要

依存の図は、放っておくと線だらけになる。A → B → C とつながっていれば、A → C の線はなくても順番は伝わる。輪のないグラフなら、余分な辺を取り除いた形は 1 通りに決まる(ハッセ図と同じ)。

## 仕組み

1. 辺 a → b を 1 本選ぶ
2. その辺を使わずに a から b へ行けるかを調べる
3. 行けるなら、その辺は余分なので取り除く

## 特性・トレードオフ

- **計算量**: 辺ごとに探索して O(E(V + E))
- **1 通り**: 輪のないグラフなら、どの順に調べても同じ結果
- **応用**: 依存の図の整理、git の履歴の表示

## 実装例

`reduce(6,[[0,1],[0,2],[1,3],[0,3],[2,3],[3,4],[1,4],[3,5],[4,5]])` の結果は `[[0,1],[0,2],[1,3],[2,3],[3,4],[4,5]]`(図と同じ入力)。

```python
def reachable(n: int, edges: list[list[int]], skip: int, a: int, b: int) -> bool:
    seen = [0] * n
    stack = [a]
    while len(stack) > 0:
        v = stack.pop()
        if v == b:
            return True
        for i in range(len(edges)):
            if i != skip and edges[i][0] == v and seen[edges[i][1]] == 0:
                seen[edges[i][1]] = 1
                stack.append(edges[i][1])
    return False


def reduce(n: int, edges: list[list[int]]) -> list[list[int]]:
    out: list[list[int]] = []
    for i in range(len(edges)):
        extra = reachable(n, edges, i, edges[i][0], edges[i][1])
        if not extra:
            out.append(edges[i])
    return out
```

```typescript
function reachable(n: number, edges: number[][], skip: number, a: number, b: number): boolean {
  const seen = Array<number>(n).fill(0);
  const stack: number[] = [a];
  while (stack.length > 0) {
    const v = stack.pop()!;
    if (v === b) {
      return true;
    }
    for (let i = 0; i < edges.length; i++) {
      if (i !== skip && edges[i][0] === v && seen[edges[i][1]] === 0) {
        seen[edges[i][1]] = 1;
        stack.push(edges[i][1]);
      }
    }
  }
  return false;
}

function reduce(n: number, edges: number[][]): number[][] {
  const out: number[][] = [];
  for (let i = 0; i < edges.length; i++) {
    const extra = reachable(n, edges, i, edges[i][0], edges[i][1]);
    if (!extra) {
      out.push(edges[i]);
    }
  }
  return out;
}
```

```cpp
#include <vector>

bool reachable(int n, const std::vector<std::vector<int>>& edges, int skip, int a, int b) {
    std::vector<int> seen(n, 0);
    std::vector<int> stack = {a};
    while ((int)stack.size() > 0) {
        int v = stack.back();
        stack.pop_back();
        if (v == b) {
            return true;
        }
        for (int i = 0; i < (int)edges.size(); i++) {
            if (i != skip && edges[i][0] == v && seen[edges[i][1]] == 0) {
                seen[edges[i][1]] = 1;
                stack.push_back(edges[i][1]);
            }
        }
    }
    return false;
}

std::vector<std::vector<int>> reduce(int n, const std::vector<std::vector<int>>& edges) {
    std::vector<std::vector<int>> out;
    for (int i = 0; i < (int)edges.size(); i++) {
        bool extra = reachable(n, edges, i, edges[i][0], edges[i][1]);
        if (!extra) {
            out.push_back(edges[i]);
        }
    }
    return out;
}
```

```rust
fn reachable(n: i32, edges: &[Vec<i32>], skip: i32, a: i32, b: i32) -> bool {
    let mut seen = vec![0; n as usize];
    let mut stack = vec![a];
    while stack.len() as i32 > 0 {
        let v = stack.pop().unwrap();
        if v == b {
            return true;
        }
        for i in 0..edges.len() as i32 {
            if i != skip && edges[i as usize][0] == v && seen[edges[i as usize][1] as usize] == 0 {
                seen[edges[i as usize][1] as usize] = 1;
                stack.push(edges[i as usize][1]);
            }
        }
    }
    false
}

fn reduce(n: i32, edges: &[Vec<i32>]) -> Vec<Vec<i32>> {
    let mut out: Vec<Vec<i32>> = vec![];
    for i in 0..edges.len() as i32 {
        let extra = reachable(n, edges, i, edges[i as usize][0], edges[i as usize][1]);
        if !extra {
            out.push(edges[i as usize].clone());
        }
    }
    out
}
```

```csharp
static bool Reachable(int n, List<List<int>> edges, int skip, int a, int b)
{
    List<int> seen = Enumerable.Repeat(0, n).ToList();
    var stack = new List<int> { a };
    while (stack.Count > 0)
    {
        int v = stack[^1];
        stack.RemoveAt(stack.Count - 1);
        if (v == b)
        {
            return true;
        }
        for (int i = 0; i < edges.Count; i++)
        {
            if (i != skip && edges[i][0] == v && seen[edges[i][1]] == 0)
            {
                seen[edges[i][1]] = 1;
                stack.Add(edges[i][1]);
            }
        }
    }
    return false;
}

static List<List<int>> Reduce(int n, List<List<int>> edges)
{
    var @out = new List<List<int>>();
    for (int i = 0; i < edges.Count; i++)
    {
        bool extra = Reachable(n, edges, i, edges[i][0], edges[i][1]);
        if (!extra)
        {
            @out.Add(edges[i]);
        }
    }
    return @out;
}
```
