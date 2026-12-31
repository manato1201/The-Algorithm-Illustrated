---
name: DAG の最短路
category: グラフ
subcategory: 最短路
complexity: O(V + E)
summary: 輪のない有向グラフなら、トポロジカル順に 1 回なぞるだけで最短路が求まる。
---

## 概要

輪がなければ、「前の点がすべて決まってから次へ」と進む順番が必ずある。その順に見れば、どの辺も 1 回使うだけでよく、負の重みがあってもかまわない。動的計画法の多くは、この計算を別の言葉で書いたもの。

## 仕組み

1. 入ってくる辺の数を数え、0 の点から順に取り出す(トポロジカル順)
2. 取り出した点から出る辺で、先の距離を更新する
3. 最後の点まで 1 回なぞれば終わり

## 特性・トレードオフ

- **計算量**: O(V + E)。ダイクストラ法より速い
- **負の重み**: 使ってよい。最長路も、符号を変えるだけで求まる
- **条件**: 輪があると使えない

## 実装例

`dagShortest(6,[[0,1,3],[0,2,6],[1,2,-2],[1,3,5],[2,3,2],[2,4,4],[3,5,1],[4,5,-3]])` の結果は `[0,3,1,3,5,2]`(図と同じ入力)。

```python
def dag_shortest(n: int, edges: list[list[int]]) -> list[int]:
    before = [0] * n
    dist = [10**9] * n
    for e in edges:
        before[e[1]] += 1
    dist[0] = 0
    ready = [0]
    while len(ready) > 0:
        v = ready.pop()
        for a, b, w in edges:
            if a != v:
                continue
            if dist[v] + w < dist[b]:
                dist[b] = dist[v] + w
            before[b] -= 1
            if before[b] == 0:
                ready.append(b)
    return dist
```

```typescript
function dagShortest(n: number, edges: number[][]): number[] {
  const before = Array<number>(n).fill(0);
  const dist = Array<number>(n).fill(1e9);
  for (const e of edges) {
    before[e[1]]++;
  }
  dist[0] = 0;
  const ready: number[] = [0];
  while (ready.length > 0) {
    const v = ready.pop()!;
    for (const [a, b, w] of edges) {
      if (a !== v) {
        continue;
      }
      if (dist[v] + w < dist[b]) {
        dist[b] = dist[v] + w;
      }
      before[b]--;
      if (before[b] === 0) {
        ready.push(b);
      }
    }
  }
  return dist;
}
```

```cpp
#include <vector>

std::vector<int> dagShortest(int n, const std::vector<std::vector<int>>& edges) {
    std::vector<int> before(n, 0);
    std::vector<int> dist(n, 1000000000);
    for (const std::vector<int>& e : edges) {
        before[e[1]]++;
    }
    dist[0] = 0;
    std::vector<int> ready = {0};
    while ((int)ready.size() > 0) {
        int v = ready.back();
        ready.pop_back();
        for (const auto& item : edges) {
            int a = item[0], b = item[1], w = item[2];
            if (a != v) {
                continue;
            }
            if (dist[v] + w < dist[b]) {
                dist[b] = dist[v] + w;
            }
            before[b]--;
            if (before[b] == 0) {
                ready.push_back(b);
            }
        }
    }
    return dist;
}
```

```rust
fn dag_shortest(n: i32, edges: &[Vec<i32>]) -> Vec<i32> {
    let mut before = vec![0; n as usize];
    let mut dist = vec![1_000_000_000; n as usize];
    for e in edges {
        before[e[1] as usize] += 1;
    }
    dist[0] = 0;
    let mut ready = vec![0];
    while ready.len() as i32 > 0 {
        let v = ready.pop().unwrap();
        for item in edges {
            let (a, b, w) = (item[0], item[1], item[2]);
            if a != v {
                continue;
            }
            if dist[v as usize] + w < dist[b as usize] {
                dist[b as usize] = dist[v as usize] + w;
            }
            before[b as usize] -= 1;
            if before[b as usize] == 0 {
                ready.push(b);
            }
        }
    }
    dist
}
```

```csharp
static List<int> DagShortest(int n, List<List<int>> edges)
{
    List<int> before = Enumerable.Repeat(0, n).ToList();
    List<int> dist = Enumerable.Repeat(1_000_000_000, n).ToList();
    foreach (List<int> e in edges)
    {
        before[e[1]]++;
    }
    dist[0] = 0;
    var ready = new List<int> { 0 };
    while (ready.Count > 0)
    {
        int v = ready[^1];
        ready.RemoveAt(ready.Count - 1);
        foreach (var item in edges)
        {
            int a = item[0], b = item[1], w = item[2];
            if (a != v)
            {
                continue;
            }
            if (dist[v] + w < dist[b])
            {
                dist[b] = dist[v] + w;
            }
            before[b]--;
            if (before[b] == 0)
            {
                ready.Add(b);
            }
        }
    }
    return dist;
}
```
