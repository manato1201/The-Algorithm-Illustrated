---
name: 最短路の数え上げ
category: グラフ
subcategory: 最短路
complexity: O(V + E)
summary: 最短の道のりが何通りあるかを、距離と一緒に数える。
---

## 概要

距離だけでなく「何通りあるか」を知りたいことがある。点ごとに「最短で来る方法の数」を持ち、同じ距離で届く道が来たら足し、もっと短い道が見つかったら置きかえる。媒介中心性の計算でも、この数え方を使う。

## 仕組み

1. 始点を距離 0・1 通りとする
2. 幅優先探索で、初めて届いた点には、いまの点の通り数を写す
3. 同じ距離でもう一度届いたら、通り数を足す

## 特性・トレードオフ

- **計算量**: ふつうの幅優先探索と同じ
- **重みつき**: ダイクストラ法でも同じ規則で数えられる(重み 0 があると注意)
- **注意**: 通り数はすぐに大きくなるので、余りを取ることが多い

## 実装例

`countShortest(8,[[0,1],[0,2],[1,3],[2,3],[2,4],[3,5],[4,5],[3,6],[5,7],[6,7]])` の結果は `[1,1,1,2,1,3,2,5]`(図と同じ入力)。

```python
def count_shortest(n: int, edges: list[list[int]]) -> list[int]:
    next_ = [[] for _ in range(n)]
    for a, b in edges:
        next_[a].append(b)
        next_[b].append(a)
    dist = [-1] * n
    ways = [0] * n
    queue = [0]
    dist[0] = 0
    ways[0] = 1
    while len(queue) > 0:
        v = queue.pop(0)
        for to in next_[v]:
            if dist[to] < 0:
                dist[to] = dist[v] + 1
                queue.append(to)
            if dist[to] == dist[v] + 1:
                ways[to] += ways[v]
    return ways
```

```typescript
function countShortest(n: number, edges: number[][]): number[] {
  const next = Array.from({ length: n }, (): number[] => []);
  for (const [a, b] of edges) {
    next[a].push(b);
    next[b].push(a);
  }
  const dist = Array<number>(n).fill(-1);
  const ways = Array<number>(n).fill(0);
  const queue: number[] = [0];
  dist[0] = 0;
  ways[0] = 1;
  while (queue.length > 0) {
    const v = queue.shift()!;
    for (const to of next[v]) {
      if (dist[to] < 0) {
        dist[to] = dist[v] + 1;
        queue.push(to);
      }
      if (dist[to] === dist[v] + 1) {
        ways[to] += ways[v];
      }
    }
  }
  return ways;
}
```

```cpp
#include <vector>

std::vector<int> countShortest(int n, const std::vector<std::vector<int>>& edges) {
    std::vector<std::vector<int>> next(n);
    for (const auto& item : edges) {
        int a = item[0], b = item[1];
        next[a].push_back(b);
        next[b].push_back(a);
    }
    std::vector<int> dist(n, -1);
    std::vector<int> ways(n, 0);
    std::vector<int> queue = {0};
    dist[0] = 0;
    ways[0] = 1;
    while ((int)queue.size() > 0) {
        int v = queue.front();
        queue.erase(queue.begin());
        for (int to : next[v]) {
            if (dist[to] < 0) {
                dist[to] = dist[v] + 1;
                queue.push_back(to);
            }
            if (dist[to] == dist[v] + 1) {
                ways[to] += ways[v];
            }
        }
    }
    return ways;
}
```

```rust
fn count_shortest(n: i32, edges: &[Vec<i32>]) -> Vec<i32> {
    let mut next: Vec<Vec<i32>> = vec![Vec::new(); n as usize];
    for item in edges {
        let (a, b) = (item[0], item[1]);
        next[a as usize].push(b);
        next[b as usize].push(a);
    }
    let mut dist = vec![-1; n as usize];
    let mut ways = vec![0; n as usize];
    let mut queue = vec![0];
    dist[0] = 0;
    ways[0] = 1;
    while queue.len() as i32 > 0 {
        let v = queue.remove(0);
        for &to in &next[v as usize] {
            if dist[to as usize] < 0 {
                dist[to as usize] = dist[v as usize] + 1;
                queue.push(to);
            }
            if dist[to as usize] == dist[v as usize] + 1 {
                ways[to as usize] += ways[v as usize];
            }
        }
    }
    ways
}
```

```csharp
static List<int> CountShortest(int n, List<List<int>> edges)
{
    List<List<int>> next = Enumerable.Range(0, n).Select(_ => new List<int>()).ToList();
    foreach (var item in edges)
    {
        int a = item[0], b = item[1];
        next[a].Add(b);
        next[b].Add(a);
    }
    List<int> dist = Enumerable.Repeat(-1, n).ToList();
    List<int> ways = Enumerable.Repeat(0, n).ToList();
    var queue = new List<int> { 0 };
    dist[0] = 0;
    ways[0] = 1;
    while (queue.Count > 0)
    {
        int v = queue[0];
        queue.RemoveAt(0);
        foreach (int to in next[v])
        {
            if (dist[to] < 0)
            {
                dist[to] = dist[v] + 1;
                queue.Add(to);
            }
            if (dist[to] == dist[v] + 1)
            {
                ways[to] += ways[v];
            }
        }
    }
    return ways;
}
```
