---
name: クラスカル再構築木
category: グラフ
subcategory: 最小全域木
complexity: O(E log E)
summary: クラスカル法の「合わせる」操作を木として残し、2 点の間の最大の辺をすぐに答える。
---

## 概要

「重さ w 以下の道だけで、a から b へ行けるか」を何度も聞かれるとき。クラスカル法は軽い辺から順に合わせるので、2 点が初めて同じ組になった辺が、その間の「避けられない最大の重み」になる。合わせるたびに新しい点を作れば、答えは共通の祖先に書いてある。

## 仕組み

1. 辺を軽い順に見る
2. 別の組をつなぐ辺なら、新しい点を作り、両方の組の根を子にする
3. 新しい点に、辺の重みを書いておく
4. 2 点の共通の祖先の値が、間の最大の重みの最小値

## 特性・トレードオフ

- **木の形**: 葉がもとの点、内側の点が合わせた辺。上へ行くほど重い
- **応用**: 「重さ w 以下で行ける点の数」は、祖先の下の葉の数になる
- **別名**: 最小全域木のデンドログラム(単連結法の木)と同じ形

## 実装例

`bottleneck(5,[[0,1,2],[2,3,3],[1,2,5],[3,4,4],[0,4,7]],0,3)` の結果は `5`(図と同じ入力)。

```python
def find(up: list[int], v: int) -> int:
    r = v
    while up[r] >= 0:
        r = up[r]
    return r


def bottleneck(n: int, edges: list[list[int]], a: int, b: int) -> int:
    order = list(range(len(edges)))
    order.sort(key=lambda i: edges[i][2])
    up = [-1] * n
    weight = [0] * n
    for i in order:
        x = find(up, edges[i][0])
        y = find(up, edges[i][1])
        if x == y:
            continue
        top = len(up)
        up.append(-1)
        weight.append(edges[i][2])
        up[x] = top
        up[y] = top
    # 共通の祖先は、a の祖先の中で b の祖先でもある最初の点
    line: list[int] = []
    v = b
    while v >= 0:
        line.append(v)
        v = up[v]
    v = a
    while not v in line:
        v = up[v]
    return weight[v]
```

```typescript
function find(up: number[], v: number): number {
  let r = v;
  while (up[r] >= 0) {
    r = up[r];
  }
  return r;
}

function bottleneck(n: number, edges: number[][], a: number, b: number): number {
  const order = Array.from({ length: edges.length }, (_, i) => i);
  order.sort((x, y) => edges[x][2] - edges[y][2]);
  const up = Array<number>(n).fill(-1);
  const weight = Array<number>(n).fill(0);
  for (const i of order) {
    const x = find(up, edges[i][0]);
    const y = find(up, edges[i][1]);
    if (x === y) {
      continue;
    }
    const top = up.length;
    up.push(-1);
    weight.push(edges[i][2]);
    up[x] = top;
    up[y] = top;
  }
  // 共通の祖先は、a の祖先の中で b の祖先でもある最初の点
  const line: number[] = [];
  let v = b;
  while (v >= 0) {
    line.push(v);
    v = up[v];
  }
  v = a;
  while (!line.includes(v)) {
    v = up[v];
  }
  return weight[v];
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

int find(const std::vector<int>& up, int v) {
    int r = v;
    while (up[r] >= 0) {
        r = up[r];
    }
    return r;
}

int bottleneck(int n, const std::vector<std::vector<int>>& edges, int a, int b) {
    std::vector<int> order = range((int)edges.size());
    std::stable_sort(order.begin(), order.end(), [&](const auto& x, const auto& y) { return edges[x][2] < edges[y][2]; });
    std::vector<int> up(n, -1);
    std::vector<int> weight(n, 0);
    for (int i : order) {
        int x = find(up, edges[i][0]);
        int y = find(up, edges[i][1]);
        if (x == y) {
            continue;
        }
        int top = (int)up.size();
        up.push_back(-1);
        weight.push_back(edges[i][2]);
        up[x] = top;
        up[y] = top;
    }
    // 共通の祖先は、a の祖先の中で b の祖先でもある最初の点
    std::vector<int> line;
    int v = b;
    while (v >= 0) {
        line.push_back(v);
        v = up[v];
    }
    v = a;
    while (!(std::find(line.begin(), line.end(), v) != line.end())) {
        v = up[v];
    }
    return weight[v];
}
```

```rust
fn find(up: &[i32], v: i32) -> i32 {
    let mut r = v;
    while up[r as usize] >= 0 {
        r = up[r as usize];
    }
    r
}

fn bottleneck(n: i32, edges: &[Vec<i32>], a: i32, b: i32) -> i32 {
    let mut order = (0..edges.len() as i32).collect::<Vec<i32>>();
    order.sort_by_key(|&i| edges[i as usize][2]);
    let mut up = vec![-1; n as usize];
    let mut weight = vec![0; n as usize];
    for &i in &order {
        let x = find(&up, edges[i as usize][0]);
        let y = find(&up, edges[i as usize][1]);
        if x == y {
            continue;
        }
        let top = up.len() as i32;
        up.push(-1);
        weight.push(edges[i as usize][2]);
        up[x as usize] = top;
        up[y as usize] = top;
    }
    // 共通の祖先は、a の祖先の中で b の祖先でもある最初の点
    let mut line: Vec<i32> = vec![];
    let mut v = b;
    while v >= 0 {
        line.push(v);
        v = up[v as usize];
    }
    v = a;
    while !line.contains(&v) {
        v = up[v as usize];
    }
    weight[v as usize]
}
```

```csharp
static int Find(List<int> up, int v)
{
    int r = v;
    while (up[r] >= 0)
    {
        r = up[r];
    }
    return r;
}

static int Bottleneck(int n, List<List<int>> edges, int a, int b)
{
    List<int> order = Enumerable.Range(0, edges.Count).ToList();
    order = order.OrderBy(i => edges[i][2]).ToList();
    List<int> up = Enumerable.Repeat(-1, n).ToList();
    List<int> weight = Enumerable.Repeat(0, n).ToList();
    foreach (int i in order)
    {
        int x = Find(up, edges[i][0]);
        int y = Find(up, edges[i][1]);
        if (x == y)
        {
            continue;
        }
        int top = up.Count;
        up.Add(-1);
        weight.Add(edges[i][2]);
        up[x] = top;
        up[y] = top;
    }
    // 共通の祖先は、a の祖先の中で b の祖先でもある最初の点
    var line = new List<int>();
    int v = b;
    while (v >= 0)
    {
        line.Add(v);
        v = up[v];
    }
    v = a;
    while (!line.Contains(v))
    {
        v = up[v];
    }
    return weight[v];
}
```
