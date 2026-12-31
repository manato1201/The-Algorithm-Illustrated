---
name: ダイヤルのバケツ法
category: グラフ
subcategory: 最短路
complexity: O(E + V·C)(C は最大の重み)
summary: 距離ごとのバケツを並べて、優先度つきキューの代わりにするダイクストラ法。
---

## 概要

重みが小さい整数なら、距離も小さい整数になる。ならば「距離 d の点の入れ物」を並べておき、小さい方から開けていけばよい。比較もヒープも要らない。1969 年に Robert Dial が発表した。

## 仕組み

1. 距離ごとの空のバケツを用意し、始点をバケツ 0 に入れる
2. 小さい番号のバケツから順に、中の点を確定する
3. つながる先の距離が縮んだら、その距離のバケツに入れる

## 特性・トレードオフ

- **計算量**: O(E + 最大の距離)。重みが小さいときに速い
- **場所**: 使い回せば、バケツは C+1 個で足りる
- **関係**: 重みが 0 と 1 だけなら 0-1 BFS になる

## 実装例

`dial(6,[[0,1,2],[0,2,4],[1,2,1],[1,3,5],[2,3,2],[2,4,4],[3,5,1],[4,5,3]])` の結果は `[0,2,3,5,7,6]`(図と同じ入力)。

```python
def dial(n: int, edges: list[list[int]]) -> list[int]:
    next_ = [[] for _ in range(n)]
    top = 0
    for i in range(len(edges)):
        next_[edges[i][0]].append(i)
        next_[edges[i][1]].append(i)
        top = max(top, edges[i][2])
    bucket = [[] for _ in range(top * n + 1)]
    dist = [10**9] * n
    bucket[0].append(0)
    dist[0] = 0
    d = 0
    while d < len(bucket):
        while len(bucket[d]) > 0:
            v = bucket[d].pop()
            if dist[v] != d:
                continue
            for i in next_[v]:
                to = edges[i][1] if edges[i][0] == v else edges[i][0]
                far = d + edges[i][2]
                if far < dist[to]:
                    dist[to] = far
                    bucket[far].append(to)
        d += 1
    return dist
```

```typescript
function dial(n: number, edges: number[][]): number[] {
  const next = Array.from({ length: n }, (): number[] => []);
  let top = 0;
  for (let i = 0; i < edges.length; i++) {
    next[edges[i][0]].push(i);
    next[edges[i][1]].push(i);
    top = Math.max(top, edges[i][2]);
  }
  const bucket = Array.from({ length: top * n + 1 }, (): number[] => []);
  const dist = Array<number>(n).fill(1e9);
  bucket[0].push(0);
  dist[0] = 0;
  for (let d = 0; d < bucket.length; d++) {
    while (bucket[d].length > 0) {
      const v = bucket[d].pop()!;
      if (dist[v] !== d) {
        continue;
      }
      for (const i of next[v]) {
        const to = edges[i][0] === v ? edges[i][1] : edges[i][0];
        const far = d + edges[i][2];
        if (far < dist[to]) {
          dist[to] = far;
          bucket[far].push(to);
        }
      }
    }
  }
  return dist;
}
```

```cpp
#include <algorithm>
#include <vector>

std::vector<int> dial(int n, const std::vector<std::vector<int>>& edges) {
    std::vector<std::vector<int>> next(n);
    int top = 0;
    for (int i = 0; i < (int)edges.size(); i++) {
        next[edges[i][0]].push_back(i);
        next[edges[i][1]].push_back(i);
        top = std::max(top, edges[i][2]);
    }
    std::vector<std::vector<int>> bucket(top * n + 1);
    std::vector<int> dist(n, 1000000000);
    bucket[0].push_back(0);
    dist[0] = 0;
    for (int d = 0; d < (int)bucket.size(); d++) {
        while ((int)bucket[d].size() > 0) {
            int v = bucket[d].back();
            bucket[d].pop_back();
            if (dist[v] != d) {
                continue;
            }
            for (int i : next[v]) {
                int to = edges[i][0] == v ? edges[i][1] : edges[i][0];
                int far_ = d + edges[i][2];
                if (far_ < dist[to]) {
                    dist[to] = far_;
                    bucket[far_].push_back(to);
                }
            }
        }
    }
    return dist;
}
```

```rust
fn dial(n: i32, edges: &[Vec<i32>]) -> Vec<i32> {
    let mut next: Vec<Vec<i32>> = vec![Vec::new(); n as usize];
    let mut top: i32 = 0;
    for i in 0..edges.len() as i32 {
        next[edges[i as usize][0] as usize].push(i);
        next[edges[i as usize][1] as usize].push(i);
        top = top.max(edges[i as usize][2]);
    }
    let mut bucket: Vec<Vec<i32>> = vec![Vec::new(); (top * n + 1) as usize];
    let mut dist = vec![1_000_000_000; n as usize];
    bucket[0].push(0);
    dist[0] = 0;
    let mut d: i32 = 0;
    while d < bucket.len() as i32 {
        while bucket[d as usize].len() as i32 > 0 {
            let v = bucket[d as usize].pop().unwrap();
            if dist[v as usize] != d {
                continue;
            }
            for &i in &next[v as usize] {
                let to = if edges[i as usize][0] == v { edges[i as usize][1] } else { edges[i as usize][0] };
                let far = d + edges[i as usize][2];
                if far < dist[to as usize] {
                    dist[to as usize] = far;
                    bucket[far as usize].push(to);
                }
            }
        }
        d += 1;
    }
    dist
}
```

```csharp
static List<int> Dial(int n, List<List<int>> edges)
{
    List<List<int>> next = Enumerable.Range(0, n).Select(_ => new List<int>()).ToList();
    int top = 0;
    for (int i = 0; i < edges.Count; i++)
    {
        next[edges[i][0]].Add(i);
        next[edges[i][1]].Add(i);
        top = Math.Max(top, edges[i][2]);
    }
    List<List<int>> bucket = Enumerable.Range(0, top * n + 1).Select(_ => new List<int>()).ToList();
    List<int> dist = Enumerable.Repeat(1_000_000_000, n).ToList();
    bucket[0].Add(0);
    dist[0] = 0;
    for (int d = 0; d < bucket.Count; d++)
    {
        while (bucket[d].Count > 0)
        {
            int v = bucket[d][^1];
            bucket[d].RemoveAt(bucket[d].Count - 1);
            if (dist[v] != d)
            {
                continue;
            }
            foreach (int i in next[v])
            {
                int to = edges[i][0] == v ? edges[i][1] : edges[i][0];
                int far = d + edges[i][2];
                if (far < dist[to])
                {
                    dist[to] = far;
                    bucket[far].Add(to);
                }
            }
        }
    }
    return dist;
}
```
