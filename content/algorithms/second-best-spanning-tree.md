---
name: "2 番目に小さい全域木"
category: グラフ
subcategory: 最小全域木
complexity: O(V² + E log E)
summary: 最小全域木の辺を 1 本だけ入れ替えて、2 番目に小さい全域木を求める。
---

## 概要

1 本の橋が使えなくなったときの次の案や、最小全域木が 1 通りかどうかを知りたいとき。2 番目の木は、最小の木から辺を 1 本だけ入れ替えた形になることが分かっているので、全部の木を調べなくてよい。

## 仕組み

1. クラスカル法で最小全域木を作る
2. 使わなかった辺を 1 本加えると、輪が 1 つできる
3. 輪の中(新しい辺を除く)で最も重い辺を外す
4. 増える重みが最も小さい入れ替えを選ぶ

## 特性・トレードオフ

- **計算量**: 2 点の間の最も重い辺を先に求めれば O(V² + E)
- **1 通りか**: 増える重みが 0 なら、最小全域木がほかにもある
- **一般化**: 分けて探すと k 番目まで求められる

## 実装例

`secondBest(5,[[0,1,1],[1,2,2],[0,2,3],[2,3,4],[3,4,3],[1,4,6],[2,4,5]])` の結果は `11`(図と同じ入力)。

```python
def heaviest(n: int, edges: list[list[int]], tree: list[int], from_: int, to: int) -> int:
    # 木の上の道で、いちばん重い辺の番号
    via = [-1] * n
    stack = [from_]
    seen = [0] * n
    seen[from_] = 1
    while len(stack) > 0:
        v = stack.pop()
        for i in tree:
            if edges[i][0] != v and edges[i][1] != v:
                continue
            next_ = edges[i][1] if edges[i][0] == v else edges[i][0]
            if seen[next_] == 1:
                continue
            seen[next_] = 1
            via[next_] = i if via[v] < 0 or edges[i][2] > edges[via[v]][2] else via[v]
            stack.append(next_)
    return via[to]


def second_best(n: int, edges: list[list[int]]) -> int:
    order = list(range(len(edges)))
    order.sort(key=lambda i: edges[i][2])
    group = list(range(n))
    tree: list[int] = []
    total = 0
    for i in order:
        a = group[edges[i][0]]
        b = group[edges[i][1]]
        if a == b:
            continue
        for v in range(n):
            if group[v] == b:
                group[v] = a
        tree.append(i)
        total += edges[i][2]
    best = 10**9
    for i in range(len(edges)):
        if i in tree:
            continue
        out = heaviest(n, edges, tree, edges[i][0], edges[i][1])
        cost = total + edges[i][2] - edges[out][2]
        best = min(best, cost)
    return best
```

```typescript
function heaviest(n: number, edges: number[][], tree: number[], from: number, to: number): number {
  // 木の上の道で、いちばん重い辺の番号
  const via = Array<number>(n).fill(-1);
  const stack: number[] = [from];
  const seen = Array<number>(n).fill(0);
  seen[from] = 1;
  while (stack.length > 0) {
    const v = stack.pop()!;
    for (const i of tree) {
      if (edges[i][0] !== v && edges[i][1] !== v) {
        continue;
      }
      const next = edges[i][0] === v ? edges[i][1] : edges[i][0];
      if (seen[next] === 1) {
        continue;
      }
      seen[next] = 1;
      via[next] = via[v] < 0 || edges[i][2] > edges[via[v]][2] ? i : via[v];
      stack.push(next);
    }
  }
  return via[to];
}

function secondBest(n: number, edges: number[][]): number {
  const order = Array.from({ length: edges.length }, (_, i) => i);
  order.sort((x, y) => edges[x][2] - edges[y][2]);
  const group = Array.from({ length: n }, (_, i) => i);
  const tree: number[] = [];
  let total = 0;
  for (const i of order) {
    const a = group[edges[i][0]];
    const b = group[edges[i][1]];
    if (a === b) {
      continue;
    }
    for (let v = 0; v < n; v++) {
      if (group[v] === b) {
        group[v] = a;
      }
    }
    tree.push(i);
    total += edges[i][2];
  }
  let best = 1e9;
  for (let i = 0; i < edges.length; i++) {
    if (tree.includes(i)) {
      continue;
    }
    const out = heaviest(n, edges, tree, edges[i][0], edges[i][1]);
    const cost = total + edges[i][2] - edges[out][2];
    best = Math.min(best, cost);
  }
  return best;
}
```

```cpp
#include <algorithm>
#include <numeric>
#include <vector>

// 0, 1, …, n-1
std::vector<int> range(int n) {
    std::vector<int> v(n);
    std::iota(v.begin(), v.end(), 0);
    return v;
}

int heaviest(int n, const std::vector<std::vector<int>>& edges, const std::vector<int>& tree, int from, int to) {
    // 木の上の道で、いちばん重い辺の番号
    std::vector<int> via(n, -1);
    std::vector<int> stack = {from};
    std::vector<int> seen(n, 0);
    seen[from] = 1;
    while ((int)stack.size() > 0) {
        int v = stack.back();
        stack.pop_back();
        for (int i : tree) {
            if (edges[i][0] != v && edges[i][1] != v) {
                continue;
            }
            int next = edges[i][0] == v ? edges[i][1] : edges[i][0];
            if (seen[next] == 1) {
                continue;
            }
            seen[next] = 1;
            via[next] = via[v] < 0 || edges[i][2] > edges[via[v]][2] ? i : via[v];
            stack.push_back(next);
        }
    }
    return via[to];
}

int secondBest(int n, const std::vector<std::vector<int>>& edges) {
    std::vector<int> order = range((int)edges.size());
    std::stable_sort(order.begin(), order.end(), [&](const auto& x, const auto& y) { return edges[x][2] < edges[y][2]; });
    std::vector<int> group = range(n);
    std::vector<int> tree;
    int total = 0;
    for (int i : order) {
        int a = group[edges[i][0]];
        int b = group[edges[i][1]];
        if (a == b) {
            continue;
        }
        for (int v = 0; v < n; v++) {
            if (group[v] == b) {
                group[v] = a;
            }
        }
        tree.push_back(i);
        total += edges[i][2];
    }
    int best = 1000000000;
    for (int i = 0; i < (int)edges.size(); i++) {
        if (std::find(tree.begin(), tree.end(), i) != tree.end()) {
            continue;
        }
        int out = heaviest(n, edges, tree, edges[i][0], edges[i][1]);
        int cost = total + edges[i][2] - edges[out][2];
        best = std::min(best, cost);
    }
    return best;
}
```

```rust
fn heaviest(n: i32, edges: &[Vec<i32>], tree: &[i32], from: i32, to: i32) -> i32 {
    // 木の上の道で、いちばん重い辺の番号
    let mut via = vec![-1; n as usize];
    let mut stack = vec![from];
    let mut seen = vec![0; n as usize];
    seen[from as usize] = 1;
    while stack.len() as i32 > 0 {
        let v = stack.pop().unwrap();
        for &i in tree {
            if edges[i as usize][0] != v && edges[i as usize][1] != v {
                continue;
            }
            let next = if edges[i as usize][0] == v { edges[i as usize][1] } else { edges[i as usize][0] };
            if seen[next as usize] == 1 {
                continue;
            }
            seen[next as usize] = 1;
            via[next as usize] = if via[v as usize] < 0 || edges[i as usize][2] > edges[via[v as usize] as usize][2] { i } else { via[v as usize] };
            stack.push(next);
        }
    }
    via[to as usize]
}

fn second_best(n: i32, edges: &[Vec<i32>]) -> i32 {
    let mut order = (0..edges.len() as i32).collect::<Vec<i32>>();
    order.sort_by_key(|&i| edges[i as usize][2]);
    let mut group = (0..n).collect::<Vec<i32>>();
    let mut tree: Vec<i32> = vec![];
    let mut total: i32 = 0;
    for &i in &order {
        let a = group[edges[i as usize][0] as usize];
        let b = group[edges[i as usize][1] as usize];
        if a == b {
            continue;
        }
        for v in 0..n {
            if group[v as usize] == b {
                group[v as usize] = a;
            }
        }
        tree.push(i);
        total += edges[i as usize][2];
    }
    let mut best = 1_000_000_000;
    for i in 0..edges.len() as i32 {
        if tree.contains(&i) {
            continue;
        }
        let out = heaviest(n, edges, &tree, edges[i as usize][0], edges[i as usize][1]);
        let cost = total + edges[i as usize][2] - edges[out as usize][2];
        best = best.min(cost);
    }
    best
}
```

```csharp
static int Heaviest(int n, List<List<int>> edges, List<int> tree, int from, int to)
{
    // 木の上の道で、いちばん重い辺の番号
    List<int> via = Enumerable.Repeat(-1, n).ToList();
    var stack = new List<int> { from };
    List<int> seen = Enumerable.Repeat(0, n).ToList();
    seen[from] = 1;
    while (stack.Count > 0)
    {
        int v = stack[^1];
        stack.RemoveAt(stack.Count - 1);
        foreach (int i in tree)
        {
            if (edges[i][0] != v && edges[i][1] != v)
            {
                continue;
            }
            int next = edges[i][0] == v ? edges[i][1] : edges[i][0];
            if (seen[next] == 1)
            {
                continue;
            }
            seen[next] = 1;
            via[next] = via[v] < 0 || edges[i][2] > edges[via[v]][2] ? i : via[v];
            stack.Add(next);
        }
    }
    return via[to];
}

static int SecondBest(int n, List<List<int>> edges)
{
    List<int> order = Enumerable.Range(0, edges.Count).ToList();
    order = order.OrderBy(i => edges[i][2]).ToList();
    List<int> group = Enumerable.Range(0, n).ToList();
    var tree = new List<int>();
    int total = 0;
    foreach (int i in order)
    {
        int a = group[edges[i][0]];
        int b = group[edges[i][1]];
        if (a == b)
        {
            continue;
        }
        for (int v = 0; v < n; v++)
        {
            if (group[v] == b)
            {
                group[v] = a;
            }
        }
        tree.Add(i);
        total += edges[i][2];
    }
    int best = 1_000_000_000;
    for (int i = 0; i < edges.Count; i++)
    {
        if (tree.Contains(i))
        {
            continue;
        }
        int @out = Heaviest(n, edges, tree, edges[i][0], edges[i][1]);
        int cost = total + edges[i][2] - edges[@out][2];
        best = Math.Min(best, cost);
    }
    return best;
}
```
