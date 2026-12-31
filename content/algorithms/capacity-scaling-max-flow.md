---
name: 容量スケーリング
category: グラフ
subcategory: 最大流・マッチング
complexity: O(E² log C)
summary: 太い道から先に使い、だんだん細い道へ移っていく最大流。
---

## 概要

フォード・ファルカーソン法は、細い道ばかり選ぶと、容量の大きさに比例した回数がかかる。「残りが Δ 以上の辺だけ」を使って流し、なくなったら Δ を半分にすれば、回数は容量の桁の数で収まる。

## 仕組み

1. 最大の容量以下の、最も大きい 2 のべき乗を Δ とする
2. 残りが Δ 以上の辺だけを通る道を探し、流す
3. 道がなくなったら Δ を半分にする
4. Δ が 1 の段まで終われば、最大流になっている

## 特性・トレードオフ

- **計算量**: 1 段に多くても 2E 回ほど。段は log C
- **考え方**: 粗い近似から細かくしていく「スケーリング」の代表
- **向く場面**: 容量の差が大きいグラフ

## 実装例

`maxFlowScaling(6,[[0,1,10],[0,2,9],[1,3,4],[1,4,8],[2,4,9],[4,3,6],[3,5,10],[4,5,7]],0,5)` の結果は `17`(図と同じ入力)。

```python
def find_path(n: int, edges: list[list[int]], left: list[int], s: int, t: int, delta: int) -> list[int]:
    # 辺 i の逆向きは i + 辺の数
    m = len(edges)
    via = [-1] * n
    queue = [s]
    seen = [0] * n
    seen[s] = 1
    while len(queue) > 0:
        v = queue.pop(0)
        for i in range(2 * m):
            a = edges[i][0] if i < m else edges[i - m][1]
            b = edges[i][1] if i < m else edges[i - m][0]
            if a == v and seen[b] == 0 and left[i] >= delta:
                seen[b] = 1
                via[b] = i
                queue.append(b)
    path: list[int] = []
    if seen[t] == 0:
        return path
    at = t
    while at != s:
        path.append(via[at])
        at = edges[via[at]][0] if via[at] < m else edges[via[at] - m][1]
    return path


def max_flow_scaling(n: int, edges: list[list[int]], s: int, t: int) -> int:
    m = len(edges)
    left = [0] * (2 * m)
    top = 0
    total = 0
    delta = 1
    for i in range(m):
        left[i] = edges[i][2]
        top = max(top, edges[i][2])
    while 2 * delta <= top:
        delta *= 2
    while delta >= 1:
        while True:
            path = find_path(n, edges, left, s, t, delta)
            if len(path) == 0:
                break
            room = 10**9
            for i in path:
                room = min(room, left[i])
            for i in path:
                left[i] -= room
                left[i + m if i < m else i - m] += room
            total += room
        delta = delta // 2
    return total
```

```typescript
function findPath(n: number, edges: number[][], left: number[], s: number, t: number, delta: number): number[] {
  // 辺 i の逆向きは i + 辺の数
  const m = edges.length;
  const via = Array<number>(n).fill(-1);
  const queue: number[] = [s];
  const seen = Array<number>(n).fill(0);
  seen[s] = 1;
  while (queue.length > 0) {
    const v = queue.shift()!;
    for (let i = 0; i < 2 * m; i++) {
      const a = i < m ? edges[i][0] : edges[i - m][1];
      const b = i < m ? edges[i][1] : edges[i - m][0];
      if (a === v && seen[b] === 0 && left[i] >= delta) {
        seen[b] = 1;
        via[b] = i;
        queue.push(b);
      }
    }
  }
  const path: number[] = [];
  if (seen[t] === 0) {
    return path;
  }
  let at = t;
  while (at !== s) {
    path.push(via[at]);
    at = via[at] < m ? edges[via[at]][0] : edges[via[at] - m][1];
  }
  return path;
}

function maxFlowScaling(n: number, edges: number[][], s: number, t: number): number {
  const m = edges.length;
  const left = Array<number>(2 * m).fill(0);
  let top = 0;
  let total = 0;
  let delta = 1;
  for (let i = 0; i < m; i++) {
    left[i] = edges[i][2];
    top = Math.max(top, edges[i][2]);
  }
  while (2 * delta <= top) {
    delta *= 2;
  }
  while (delta >= 1) {
    while (true) {
      const path = findPath(n, edges, left, s, t, delta);
      if (path.length === 0) {
        break;
      }
      let room = 1e9;
      for (const i of path) {
        room = Math.min(room, left[i]);
      }
      for (const i of path) {
        left[i] -= room;
        left[i < m ? i + m : i - m] += room;
      }
      total += room;
    }
    delta = Math.floor(delta / 2);
  }
  return total;
}
```

```cpp
#include <algorithm>
#include <vector>

std::vector<int> findPath(int n, const std::vector<std::vector<int>>& edges, const std::vector<int>& left, int s, int t, int delta) {
    // 辺 i の逆向きは i + 辺の数
    int m = (int)edges.size();
    std::vector<int> via(n, -1);
    std::vector<int> queue = {s};
    std::vector<int> seen(n, 0);
    seen[s] = 1;
    while ((int)queue.size() > 0) {
        int v = queue.front();
        queue.erase(queue.begin());
        for (int i = 0; i < 2 * m; i++) {
            int a = i < m ? edges[i][0] : edges[i - m][1];
            int b = i < m ? edges[i][1] : edges[i - m][0];
            if (a == v && seen[b] == 0 && left[i] >= delta) {
                seen[b] = 1;
                via[b] = i;
                queue.push_back(b);
            }
        }
    }
    std::vector<int> path;
    if (seen[t] == 0) {
        return path;
    }
    int at = t;
    while (at != s) {
        path.push_back(via[at]);
        at = via[at] < m ? edges[via[at]][0] : edges[via[at] - m][1];
    }
    return path;
}

int maxFlowScaling(int n, const std::vector<std::vector<int>>& edges, int s, int t) {
    int m = (int)edges.size();
    std::vector<int> left(2 * m, 0);
    int top = 0;
    int total = 0;
    int delta = 1;
    for (int i = 0; i < m; i++) {
        left[i] = edges[i][2];
        top = std::max(top, edges[i][2]);
    }
    while (2 * delta <= top) {
        delta *= 2;
    }
    while (delta >= 1) {
        while (true) {
            std::vector<int> path = findPath(n, edges, left, s, t, delta);
            if ((int)path.size() == 0) {
                break;
            }
            int room = 1000000000;
            for (int i : path) {
                room = std::min(room, left[i]);
            }
            for (int i : path) {
                left[i] -= room;
                left[i < m ? i + m : i - m] += room;
            }
            total += room;
        }
        delta = delta / 2;
    }
    return total;
}
```

```rust
fn find_path(n: i32, edges: &[Vec<i32>], left: &[i32], s: i32, t: i32, delta: i32) -> Vec<i32> {
    // 辺 i の逆向きは i + 辺の数
    let m = edges.len() as i32;
    let mut via = vec![-1; n as usize];
    let mut queue = vec![s];
    let mut seen = vec![0; n as usize];
    seen[s as usize] = 1;
    while queue.len() as i32 > 0 {
        let v = queue.remove(0);
        for i in 0..2 * m {
            let a = if i < m { edges[i as usize][0] } else { edges[(i - m) as usize][1] };
            let b = if i < m { edges[i as usize][1] } else { edges[(i - m) as usize][0] };
            if a == v && seen[b as usize] == 0 && left[i as usize] >= delta {
                seen[b as usize] = 1;
                via[b as usize] = i;
                queue.push(b);
            }
        }
    }
    let mut path: Vec<i32> = vec![];
    if seen[t as usize] == 0 {
        return path;
    }
    let mut at = t;
    while at != s {
        path.push(via[at as usize]);
        at = if via[at as usize] < m { edges[via[at as usize] as usize][0] } else { edges[(via[at as usize] - m) as usize][1] };
    }
    path
}

fn max_flow_scaling(n: i32, edges: &[Vec<i32>], s: i32, t: i32) -> i32 {
    let m = edges.len() as i32;
    let mut left = vec![0; (2 * m) as usize];
    let mut top: i32 = 0;
    let mut total: i32 = 0;
    let mut delta: i32 = 1;
    for i in 0..m {
        left[i as usize] = edges[i as usize][2];
        top = top.max(edges[i as usize][2]);
    }
    while 2 * delta <= top {
        delta *= 2;
    }
    while delta >= 1 {
        loop {
            let path = find_path(n, edges, &left, s, t, delta);
            if path.len() as i32 == 0 {
                break;
            }
            let mut room = 1_000_000_000;
            for &i in &path {
                room = room.min(left[i as usize]);
            }
            for &i in &path {
                left[i as usize] -= room;
                left[(if i < m { i + m } else { i - m }) as usize] += room;
            }
            total += room;
        }
        delta = delta / 2;
    }
    total
}
```

```csharp
static List<int> FindPath(int n, List<List<int>> edges, List<int> left, int s, int t, int delta)
{
    // 辺 i の逆向きは i + 辺の数
    int m = edges.Count;
    List<int> via = Enumerable.Repeat(-1, n).ToList();
    var queue = new List<int> { s };
    List<int> seen = Enumerable.Repeat(0, n).ToList();
    seen[s] = 1;
    while (queue.Count > 0)
    {
        int v = queue[0];
        queue.RemoveAt(0);
        for (int i = 0; i < 2 * m; i++)
        {
            int a = i < m ? edges[i][0] : edges[i - m][1];
            int b = i < m ? edges[i][1] : edges[i - m][0];
            if (a == v && seen[b] == 0 && left[i] >= delta)
            {
                seen[b] = 1;
                via[b] = i;
                queue.Add(b);
            }
        }
    }
    var path = new List<int>();
    if (seen[t] == 0)
    {
        return path;
    }
    int at = t;
    while (at != s)
    {
        path.Add(via[at]);
        at = via[at] < m ? edges[via[at]][0] : edges[via[at] - m][1];
    }
    return path;
}

static int MaxFlowScaling(int n, List<List<int>> edges, int s, int t)
{
    int m = edges.Count;
    List<int> left = Enumerable.Repeat(0, 2 * m).ToList();
    int top = 0;
    int total = 0;
    int delta = 1;
    for (int i = 0; i < m; i++)
    {
        left[i] = edges[i][2];
        top = Math.Max(top, edges[i][2]);
    }
    while (2 * delta <= top)
    {
        delta *= 2;
    }
    while (delta >= 1)
    {
        while (true)
        {
            List<int> path = FindPath(n, edges, left, s, t, delta);
            if (path.Count == 0)
            {
                break;
            }
            int room = 1_000_000_000;
            foreach (int i in path)
            {
                room = Math.Min(room, left[i]);
            }
            foreach (int i in path)
            {
                left[i] -= room;
                left[i < m ? i + m : i - m] += room;
            }
            total += room;
        }
        delta = delta / 2;
    }
    return total;
}
```
