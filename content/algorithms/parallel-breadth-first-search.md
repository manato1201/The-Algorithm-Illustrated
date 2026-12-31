---
name: 並列の幅優先探索
category: 並行処理・並列アルゴリズム
subcategory: 並列計算パターン
complexity: 段の数だけの同期
summary: 同じ距離の点の集まり(最前線)を手分けして広げ、1 段ごとにそろえる。最前線が大きいときは、逆向きに探す。
---

## 概要

人のつながりのような巨大な図では、ほんの数段で全体に届く。だから 1 段の中を手分けすれば、とても速くなる。2012 年、ビーマーたちは、最前線が大きくなったら「まだの点から、親になれる点を探す」逆向きに切り替えると、調べる辺が何分の 1 にも減ることを示した。

## 仕組み

1. 最前線の点を手分けして、となりを調べる
2. まだの点に印を付け、次の最前線に入れる
3. 最前線の辺が多くなったら、まだの点の側から親を探す
4. 最前線が空になったら終わり

## 特性・トレードオフ

- **逆向きがよい理由**: 親が 1 つ見つかれば、残りの辺を見なくてよい

## 実装例

`parallelBfs(14,[[0,1],[0,2],[1,3],[1,4],[1,5],[2,5],[2,6],[2,7],[3,4],[3,8],[4,9],[5,9],[5,10],[6,10],[6,7],[7,11],[8,12],[9,12],[10,13],[9,10],[11,13]])` の結果は `[0,1,1,2,2,2,2,2,3,3,3,3,4,4]`(図と同じ入力)。

```python
def parallel_bfs(n: int, edges: list[list[int]]) -> list[int]:
    near = [[] for _ in range(n)]
    dist = [-1] * n
    for u, v in edges:
        near[u].append(v)
        near[v].append(u)
    front = [0]
    look = 0
    dist[0] = 0
    while len(front) > 0:
        next_: list[int] = []
        edges_out = 0
        rest = 0
        for u in front:
            edges_out += len(near[u])
        for v in range(n):
            if dist[v] < 0:
                rest += len(near[v])
        deep = dist[front[0]] + 1
        if edges_out <= rest:
            for u in front:
                for v in near[u]:
                    look += 1
                    if dist[v] < 0:
                        dist[v] = deep
                        next_.append(v)
        else:
            for v in range(n):
                if dist[v] >= 0:
                    continue
                for u in near[v]:
                    look += 1
                    if dist[u] == deep - 1:
                        dist[v] = deep
                        next_.append(v)
                        break
        front = next_
    return dist
```

```typescript
function parallelBfs(n: number, edges: number[][]): number[] {
  const near = Array.from({ length: n }, (): number[] => []);
  const dist = Array<number>(n).fill(-1);
  for (const [u, v] of edges) {
    near[u].push(v);
    near[v].push(u);
  }
  let front = [0];
  let look = 0;
  dist[0] = 0;
  while (front.length > 0) {
    const next: number[] = [];
    let edgesOut = 0;
    let rest = 0;
    for (const u of front) {
      edgesOut += near[u].length;
    }
    for (let v = 0; v < n; v++) {
      if (dist[v] < 0) {
        rest += near[v].length;
      }
    }
    const deep = dist[front[0]] + 1;
    if (edgesOut <= rest) {
      for (const u of front) {
        for (const v of near[u]) {
          look++;
          if (dist[v] < 0) {
            dist[v] = deep;
            next.push(v);
          }
        }
      }
    } else {
      for (let v = 0; v < n; v++) {
        if (dist[v] >= 0) {
          continue;
        }
        for (const u of near[v]) {
          look++;
          if (dist[u] === deep - 1) {
            dist[v] = deep;
            next.push(v);
            break;
          }
        }
      }
    }
    front = next;
  }
  return dist;
}
```

```cpp
#include <vector>

std::vector<int> parallelBfs(int n, const std::vector<std::vector<int>>& edges) {
    std::vector<std::vector<int>> near_(n);
    std::vector<int> dist(n, -1);
    for (const auto& item : edges) {
        int u = item[0], v = item[1];
        near_[u].push_back(v);
        near_[v].push_back(u);
    }
    std::vector<int> front = {0};
    int look = 0;
    dist[0] = 0;
    while ((int)front.size() > 0) {
        std::vector<int> next;
        int edgesOut = 0;
        int rest = 0;
        for (int u : front) {
            edgesOut += (int)near_[u].size();
        }
        for (int v = 0; v < n; v++) {
            if (dist[v] < 0) {
                rest += (int)near_[v].size();
            }
        }
        int deep = dist[front[0]] + 1;
        if (edgesOut <= rest) {
            for (int u : front) {
                for (int v : near_[u]) {
                    look++;
                    if (dist[v] < 0) {
                        dist[v] = deep;
                        next.push_back(v);
                    }
                }
            }
        } else {
            for (int v = 0; v < n; v++) {
                if (dist[v] >= 0) {
                    continue;
                }
                for (int u : near_[v]) {
                    look++;
                    if (dist[u] == deep - 1) {
                        dist[v] = deep;
                        next.push_back(v);
                        break;
                    }
                }
            }
        }
        front = next;
    }
    return dist;
}
```

```rust
fn parallel_bfs(n: i32, edges: &[Vec<i32>]) -> Vec<i32> {
    let mut near: Vec<Vec<i32>> = vec![Vec::new(); n as usize];
    let mut dist = vec![-1; n as usize];
    for item in edges {
        let (u, v) = (item[0], item[1]);
        near[u as usize].push(v);
        near[v as usize].push(u);
    }
    let mut front = vec![0];
    let mut look: i32 = 0;
    dist[0] = 0;
    while front.len() as i32 > 0 {
        let mut next: Vec<i32> = vec![];
        let mut edges_out: i32 = 0;
        let mut rest: i32 = 0;
        for &u in &front {
            edges_out += near[u as usize].len() as i32;
        }
        for v in 0..n {
            if dist[v as usize] < 0 {
                rest += near[v as usize].len() as i32;
            }
        }
        let deep = dist[front[0] as usize] + 1;
        if edges_out <= rest {
            for &u in &front {
                for &v in &near[u as usize] {
                    look += 1;
                    if dist[v as usize] < 0 {
                        dist[v as usize] = deep;
                        next.push(v);
                    }
                }
            }
        } else {
            for v in 0..n {
                if dist[v as usize] >= 0 {
                    continue;
                }
                for &u in &near[v as usize] {
                    look += 1;
                    if dist[u as usize] == deep - 1 {
                        dist[v as usize] = deep;
                        next.push(v);
                        break;
                    }
                }
            }
        }
        front = next.clone();
    }
    dist
}
```

```csharp
static List<int> ParallelBfs(int n, List<List<int>> edges)
{
    List<List<int>> near = Enumerable.Range(0, n).Select(_ => new List<int>()).ToList();
    List<int> dist = Enumerable.Repeat(-1, n).ToList();
    foreach (var item in edges)
    {
        int u = item[0], v = item[1];
        near[u].Add(v);
        near[v].Add(u);
    }
    var front = new List<int> { 0 };
    int look = 0;
    dist[0] = 0;
    while (front.Count > 0)
    {
        var next = new List<int>();
        int edgesOut = 0;
        int rest = 0;
        foreach (int u in front)
        {
            edgesOut += near[u].Count;
        }
        for (int v = 0; v < n; v++)
        {
            if (dist[v] < 0)
            {
                rest += near[v].Count;
            }
        }
        int deep = dist[front[0]] + 1;
        if (edgesOut <= rest)
        {
            foreach (int u in front)
            {
                foreach (int v in near[u])
                {
                    look++;
                    if (dist[v] < 0)
                    {
                        dist[v] = deep;
                        next.Add(v);
                    }
                }
            }
        }
        else
        {
            for (int v = 0; v < n; v++)
            {
                if (dist[v] >= 0)
                {
                    continue;
                }
                foreach (int u in near[v])
                {
                    look++;
                    if (dist[u] == deep - 1)
                    {
                        dist[v] = deep;
                        next.Add(v);
                        break;
                    }
                }
            }
        }
        front = next;
    }
    return dist;
}
```
