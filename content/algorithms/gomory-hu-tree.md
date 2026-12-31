---
name: ゴモリ・フー木
category: グラフ
subcategory: 最大流・マッチング
complexity: 最大流を 点 − 1 回
summary: どの 2 点を切り離すのにもいくら掛かるかを、全部の組を調べずに、1 本の木にまとめてしまう。
---

## 概要

n 個の町の組は n(n−1)/2 もあり、それぞれの最小カットを別々に解くと大変だ。1961 年、ゴモリとフーは、たった n − 1 回の最大流で木を作れば、木の上の道でいちばん細い所が、そのまま答えになることを示した。1990 年にガスフィールドが、ずっと書きやすい形に直した。

## 仕組み

1. 初めは、全部の点が 0 番の下に付く
2. 点 v と、その親 t の最小カットを求める
3. v の側に残った、後の点の親を v に替える
4. 木の辺に、カットの値を書く

## 特性・トレードオフ

- **使い方**: 2 点の間の道で、いちばん小さい数が最小カット
- **条件**: 向きのない網であること

## 実装例

`gomoryHu(6,[[0,1,3],[0,2,4],[1,2,2],[1,3,3],[2,4,3],[3,4,2],[3,5,4],[4,5,3]])` の結果は `[[0,0,1,1,3,3],[0,7,8,6,8,7]]`(図と同じ入力)。

```python
def cut(n: int, edges: list[list[int]], s: int, t: int, side: list[int]) -> int:
    cap = [[0] * n for _ in range(n)]
    flow = 0
    for a, b, c in edges:
        cap[a][b] += c
        cap[b][a] += c
    while True:
        from_ = [-1] * n
        queue = [s]
        from_[s] = s
        while len(queue) > 0:
            v = queue.pop(0)
            for w in range(n):
                if from_[w] < 0 and cap[v][w] > 0:
                    from_[w] = v
                    queue.append(w)
        if from_[t] < 0:
            for v in range(n):
                side[v] = 1 if from_[v] >= 0 else 0
            return flow
        push = 10**9
        v = t
        while v != s:
            push = min(push, cap[from_[v]][v])
            v = from_[v]
        v = t
        while v != s:
            cap[from_[v]][v] -= push
            cap[v][from_[v]] += push
            v = from_[v]
        flow += push


def gomory_hu(n: int, edges: list[list[int]]) -> list[list[int]]:
    parent = [0] * n
    value = [0] * n
    for v in range(1, n):
        side = [0] * n
        value[v] = cut(n, edges, v, parent[v], side)
        for w in range(v + 1, n):
            if side[w] == 1 and parent[w] == parent[v]:
                parent[w] = v
    return [parent, value]
```

```typescript
function cut(n: number, edges: number[][], s: number, t: number, side: number[]): number {
  const cap = Array.from({ length: n }, () => Array<number>(n).fill(0));
  let flow = 0;
  for (const [a, b, c] of edges) {
    cap[a][b] += c;
    cap[b][a] += c;
  }
  while (true) {
    const from = Array<number>(n).fill(-1);
    const queue = [s];
    from[s] = s;
    while (queue.length > 0) {
      const v = queue.shift()!;
      for (let w = 0; w < n; w++) {
        if (from[w] < 0 && cap[v][w] > 0) {
          from[w] = v;
          queue.push(w);
        }
      }
    }
    if (from[t] < 0) {
      for (let v = 0; v < n; v++) {
        side[v] = from[v] >= 0 ? 1 : 0;
      }
      return flow;
    }
    let push = 1e9;
    let v = t;
    while (v !== s) {
      push = Math.min(push, cap[from[v]][v]);
      v = from[v];
    }
    v = t;
    while (v !== s) {
      cap[from[v]][v] -= push;
      cap[v][from[v]] += push;
      v = from[v];
    }
    flow += push;
  }
}

function gomoryHu(n: number, edges: number[][]): number[][] {
  const parent = Array<number>(n).fill(0);
  const value = Array<number>(n).fill(0);
  for (let v = 1; v < n; v++) {
    const side = Array<number>(n).fill(0);
    value[v] = cut(n, edges, v, parent[v], side);
    for (let w = v + 1; w < n; w++) {
      if (side[w] === 1 && parent[w] === parent[v]) {
        parent[w] = v;
      }
    }
  }
  return [parent, value];
}
```

```cpp
#include <algorithm>
#include <vector>

int cut(int n, const std::vector<std::vector<int>>& edges, int s, int t, std::vector<int>& side) {
    std::vector<std::vector<int>> cap(n, std::vector<int>(n, 0));
    int flow = 0;
    for (const auto& item : edges) {
        int a = item[0], b = item[1], c = item[2];
        cap[a][b] += c;
        cap[b][a] += c;
    }
    while (true) {
        std::vector<int> from(n, -1);
        std::vector<int> queue = {s};
        from[s] = s;
        while ((int)queue.size() > 0) {
            int v = queue.front();
            queue.erase(queue.begin());
            for (int w = 0; w < n; w++) {
                if (from[w] < 0 && cap[v][w] > 0) {
                    from[w] = v;
                    queue.push_back(w);
                }
            }
        }
        if (from[t] < 0) {
            for (int v = 0; v < n; v++) {
                side[v] = from[v] >= 0 ? 1 : 0;
            }
            return flow;
        }
        int push = 1000000000;
        int v = t;
        while (v != s) {
            push = std::min(push, cap[from[v]][v]);
            v = from[v];
        }
        v = t;
        while (v != s) {
            cap[from[v]][v] -= push;
            cap[v][from[v]] += push;
            v = from[v];
        }
        flow += push;
    }
}

std::vector<std::vector<int>> gomoryHu(int n, const std::vector<std::vector<int>>& edges) {
    std::vector<int> parent(n, 0);
    std::vector<int> value(n, 0);
    for (int v = 1; v < n; v++) {
        std::vector<int> side(n, 0);
        value[v] = cut(n, edges, v, parent[v], side);
        for (int w = v + 1; w < n; w++) {
            if (side[w] == 1 && parent[w] == parent[v]) {
                parent[w] = v;
            }
        }
    }
    return std::vector<std::vector<int>>{parent, value};
}
```

```rust
fn cut(n: i32, edges: &[Vec<i32>], s: i32, t: i32, side: &mut Vec<i32>) -> i32 {
    let mut cap = vec![vec![0; n as usize]; n as usize];
    let mut flow: i32 = 0;
    for item in edges {
        let (a, b, c) = (item[0], item[1], item[2]);
        cap[a as usize][b as usize] += c;
        cap[b as usize][a as usize] += c;
    }
    loop {
        let mut from = vec![-1; n as usize];
        let mut queue = vec![s];
        from[s as usize] = s;
        while queue.len() as i32 > 0 {
            let mut v = queue.remove(0);
            for w in 0..n {
                if from[w as usize] < 0 && cap[v as usize][w as usize] > 0 {
                    from[w as usize] = v;
                    queue.push(w);
                }
            }
        }
        if from[t as usize] < 0 {
            for v in 0..n {
                side[v as usize] = if from[v as usize] >= 0 { 1 } else { 0 };
            }
            return flow;
        }
        let mut push = 1_000_000_000;
        let mut v = t;
        while v != s {
            push = push.min(cap[from[v as usize] as usize][v as usize]);
            v = from[v as usize];
        }
        v = t;
        while v != s {
            cap[from[v as usize] as usize][v as usize] -= push;
            cap[v as usize][from[v as usize] as usize] += push;
            v = from[v as usize];
        }
        flow += push;
    }
}

fn gomory_hu(n: i32, edges: &[Vec<i32>]) -> Vec<Vec<i32>> {
    let mut parent = vec![0; n as usize];
    let mut value = vec![0; n as usize];
    for v in 1..n {
        let mut side = vec![0; n as usize];
        value[v as usize] = cut(n, edges, v, parent[v as usize], &mut side);
        for w in v + 1..n {
            if side[w as usize] == 1 && parent[w as usize] == parent[v as usize] {
                parent[w as usize] = v;
            }
        }
    }
    vec![parent.clone(), value.clone()]
}
```

```csharp
static int Cut(int n, List<List<int>> edges, int s, int t, List<int> side)
{
    List<List<int>> cap = Enumerable.Range(0, n).Select(_ => Enumerable.Repeat(0, n).ToList()).ToList();
    int flow = 0;
    foreach (var item in edges)
    {
        int a = item[0], b = item[1], c = item[2];
        cap[a][b] += c;
        cap[b][a] += c;
    }
    while (true)
    {
        List<int> from = Enumerable.Repeat(-1, n).ToList();
        var queue = new List<int> { s };
        from[s] = s;
        while (queue.Count > 0)
        {
            int v2 = queue[0];
            queue.RemoveAt(0);
            for (int w = 0; w < n; w++)
            {
                if (from[w] < 0 && cap[v2][w] > 0)
                {
                    from[w] = v2;
                    queue.Add(w);
                }
            }
        }
        if (from[t] < 0)
        {
            for (int v2 = 0; v2 < n; v2++)
            {
                side[v2] = from[v2] >= 0 ? 1 : 0;
            }
            return flow;
        }
        int push = 1_000_000_000;
        int v = t;
        while (v != s)
        {
            push = Math.Min(push, cap[from[v]][v]);
            v = from[v];
        }
        v = t;
        while (v != s)
        {
            cap[from[v]][v] -= push;
            cap[v][from[v]] += push;
            v = from[v];
        }
        flow += push;
    }
}

static List<List<int>> GomoryHu(int n, List<List<int>> edges)
{
    List<int> parent = Enumerable.Repeat(0, n).ToList();
    List<int> value = Enumerable.Repeat(0, n).ToList();
    for (int v = 1; v < n; v++)
    {
        List<int> side = Enumerable.Repeat(0, n).ToList();
        value[v] = Cut(n, edges, v, parent[v], side);
        for (int w = v + 1; w < n; w++)
        {
            if (side[w] == 1 && parent[w] == parent[v])
            {
                parent[w] = v;
            }
        }
    }
    return new List<List<int>> { parent, value };
}
```
