---
name: 辺を共有しない道の本数
category: グラフ
subcategory: 最大流・マッチング
complexity: O(道の本数 × 辺)
summary: 同じ道路を 2 度使わずに、何通りの行き方が同時に取れるかを、容量 1 の流れとして求める。
---

## 概要

1 本の道路が止まっても行けるようにするには、別々の道が何本要るか。1927 年、メンガーは「共有しない道の最大の本数」と「切り離すのに必要な辺の最小の数」が等しいことを示した。のちに、最大流と最小カットの定理の、容量が 1 の場合だと分かった。

## 仕組み

1. 残っている矢印だけを使って、行き先までの道を探す
2. 見つけたら、使った矢印を逆向きに変える
3. 道がなくなるまでくり返す。回数が答え

## 特性・トレードオフ

- **逆向きの意味**: 前に決めた道を、後から取り消せる
- **点も共有したくないとき**: 点を入り口と出口に分ける

## 実装例

`disjointPaths(7,[[0,1],[0,2],[0,3],[1,4],[2,4],[2,5],[3,5],[4,6],[5,6],[1,2],[4,5]])` の結果は `2`(図と同じ入力)。

```python
def disjoint_paths(n: int, edges: list[list[int]]) -> int:
    to: list[list[int]] = []
    for a, b in edges:
        to.append([a, b])
    paths = 0
    while True:
        from_ = [-1] * n
        queue = [0]
        from_[0] = 99
        while len(queue) > 0:
            v = queue.pop(0)
            for e in range(len(to)):
                if to[e][0] != v or from_[to[e][1]] >= 0:
                    continue
                from_[to[e][1]] = e
                queue.append(to[e][1])
        if from_[n - 1] < 0:
            break
        v = n - 1
        while v != 0:
            e = from_[v]
            v = to[e][0]
            to[e] = [to[e][1], to[e][0]]
        paths += 1
    return paths
```

```typescript
function disjointPaths(n: number, edges: number[][]): number {
  const to: number[][] = [];
  for (const [a, b] of edges) {
    to.push([a, b]);
  }
  let paths = 0;
  while (true) {
    const from = Array<number>(n).fill(-1);
    const queue = [0];
    from[0] = 99;
    while (queue.length > 0) {
      const v = queue.shift()!;
      for (let e = 0; e < to.length; e++) {
        if (to[e][0] !== v || from[to[e][1]] >= 0) {
          continue;
        }
        from[to[e][1]] = e;
        queue.push(to[e][1]);
      }
    }
    if (from[n - 1] < 0) {
      break;
    }
    let v = n - 1;
    while (v !== 0) {
      const e = from[v];
      v = to[e][0];
      to[e] = [to[e][1], to[e][0]];
    }
    paths++;
  }
  return paths;
}
```

```cpp
#include <vector>

int disjointPaths(int n, const std::vector<std::vector<int>>& edges) {
    std::vector<std::vector<int>> to;
    for (const auto& item : edges) {
        int a = item[0], b = item[1];
        to.push_back(std::vector<int>{a, b});
    }
    int paths = 0;
    while (true) {
        std::vector<int> from(n, -1);
        std::vector<int> queue = {0};
        from[0] = 99;
        while ((int)queue.size() > 0) {
            int v = queue.front();
            queue.erase(queue.begin());
            for (int e = 0; e < (int)to.size(); e++) {
                if (to[e][0] != v || from[to[e][1]] >= 0) {
                    continue;
                }
                from[to[e][1]] = e;
                queue.push_back(to[e][1]);
            }
        }
        if (from[n - 1] < 0) {
            break;
        }
        int v = n - 1;
        while (v != 0) {
            int e = from[v];
            v = to[e][0];
            to[e] = std::vector<int>{to[e][1], to[e][0]};
        }
        paths++;
    }
    return paths;
}
```

```rust
fn disjoint_paths(n: i32, edges: &[Vec<i32>]) -> i32 {
    let mut to: Vec<Vec<i32>> = vec![];
    for item in edges {
        let (a, b) = (item[0], item[1]);
        to.push(vec![a, b]);
    }
    let mut paths: i32 = 0;
    loop {
        let mut from = vec![-1; n as usize];
        let mut queue = vec![0];
        from[0] = 99;
        while queue.len() as i32 > 0 {
            let mut v = queue.remove(0);
            for e in 0..to.len() as i32 {
                if to[e as usize][0] != v || from[to[e as usize][1] as usize] >= 0 {
                    continue;
                }
                from[to[e as usize][1] as usize] = e;
                queue.push(to[e as usize][1]);
            }
        }
        if from[(n - 1) as usize] < 0 {
            break;
        }
        let mut v = n - 1;
        while v != 0 {
            let mut e = from[v as usize];
            v = to[e as usize][0];
            to[e as usize] = vec![to[e as usize][1], to[e as usize][0]];
        }
        paths += 1;
    }
    paths
}
```

```csharp
static int DisjointPaths(int n, List<List<int>> edges)
{
    var to = new List<List<int>>();
    foreach (var item in edges)
    {
        int a = item[0], b = item[1];
        to.Add(new List<int> { a, b });
    }
    int paths = 0;
    while (true)
    {
        List<int> from = Enumerable.Repeat(-1, n).ToList();
        var queue = new List<int> { 0 };
        from[0] = 99;
        while (queue.Count > 0)
        {
            int v2 = queue[0];
            queue.RemoveAt(0);
            for (int e = 0; e < to.Count; e++)
            {
                if (to[e][0] != v2 || from[to[e][1]] >= 0)
                {
                    continue;
                }
                from[to[e][1]] = e;
                queue.Add(to[e][1]);
            }
        }
        if (from[n - 1] < 0)
        {
            break;
        }
        int v = n - 1;
        while (v != 0)
        {
            int e = from[v];
            v = to[e][0];
            to[e] = new List<int> { to[e][1], to[e][0] };
        }
        paths++;
    }
    return paths;
}
```
