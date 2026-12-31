---
name: 負閉路の検出
category: グラフ
subcategory: 最短路
complexity: O(VE)
summary: ベルマン・フォード法で n 回目にも距離が縮んだら、負の輪がある。それを取り出す。
---

## 概要

回るほど得をする輪があると、最短路は決まらない。両替を 3 回続けると元より増える「裁定取引」は、重みを −log(レート) にしたときの負の輪にあたる。あるかどうかだけでなく、輪そのものを取り出せると役に立つ。

## 仕組み

1. 全部の点の距離を 0 にして始める(どこにある輪でも見つかる)
2. 全部の辺を n 回なぞり、縮んだら「どこから来たか」を覚える
3. n 回目にも縮んだ点から、来た道を n 回さかのぼると輪の中に入る
4. そこから 1 周して輪を取り出す

## 特性・トレードオフ

- **なぜ n 回か**: 輪のない道の辺は、多くても n−1 本
- **さかのぼる理由**: 縮んだ点は、輪の先にあるだけかもしれない
- **応用**: 両替の裁定取引、差分制約が解けないことの証拠

## 実装例

`negativeCycle(6,[[0,1,4],[1,2,-3],[2,3,1],[3,1,1],[3,4,2],[4,5,3],[0,5,9]])` の結果は `[3,1,2]`(図と同じ入力)。

```python
def negative_cycle(n: int, edges: list[list[int]]) -> list[int]:
    dist = [0] * n
    from_ = [-1] * n
    cycle: list[int] = []
    last = -1
    for round in range(1, n + 1):
        last = -1
        for a, b, w in edges:
            if dist[a] + w < dist[b]:
                dist[b] = dist[a] + w
                from_[b] = a
                last = b
        if last < 0:
            return cycle
    for i in range(n):
        last = from_[last]
    v = last
    while True:
        cycle.append(v)
        v = from_[v]
        if v == last:
            break
    cycle.reverse()
    return cycle
```

```typescript
function negativeCycle(n: number, edges: number[][]): number[] {
  const dist = Array<number>(n).fill(0);
  const from = Array<number>(n).fill(-1);
  const cycle: number[] = [];
  let last = -1;
  for (let round = 1; round <= n; round++) {
    last = -1;
    for (const [a, b, w] of edges) {
      if (dist[a] + w < dist[b]) {
        dist[b] = dist[a] + w;
        from[b] = a;
        last = b;
      }
    }
    if (last < 0) {
      return cycle;
    }
  }
  for (let i = 0; i < n; i++) {
    last = from[last];
  }
  let v = last;
  while (true) {
    cycle.push(v);
    v = from[v];
    if (v === last) {
      break;
    }
  }
  cycle.reverse();
  return cycle;
}
```

```cpp
#include <algorithm>
#include <vector>

std::vector<int> negativeCycle(int n, const std::vector<std::vector<int>>& edges) {
    std::vector<int> dist(n, 0);
    std::vector<int> from(n, -1);
    std::vector<int> cycle;
    int last = -1;
    for (int round = 1; round <= n; round++) {
        last = -1;
        for (const auto& item : edges) {
            int a = item[0], b = item[1], w = item[2];
            if (dist[a] + w < dist[b]) {
                dist[b] = dist[a] + w;
                from[b] = a;
                last = b;
            }
        }
        if (last < 0) {
            return cycle;
        }
    }
    for (int i = 0; i < n; i++) {
        last = from[last];
    }
    int v = last;
    while (true) {
        cycle.push_back(v);
        v = from[v];
        if (v == last) {
            break;
        }
    }
    std::reverse(cycle.begin(), cycle.end());
    return cycle;
}
```

```rust
fn negative_cycle(n: i32, edges: &[Vec<i32>]) -> Vec<i32> {
    let mut dist = vec![0; n as usize];
    let mut from = vec![-1; n as usize];
    let mut cycle: Vec<i32> = vec![];
    let mut last: i32 = -1;
    for round in 1..=n {
        last = -1;
        for item in edges {
            let (a, b, w) = (item[0], item[1], item[2]);
            if dist[a as usize] + w < dist[b as usize] {
                dist[b as usize] = dist[a as usize] + w;
                from[b as usize] = a;
                last = b;
            }
        }
        if last < 0 {
            return cycle;
        }
    }
    for i in 0..n {
        last = from[last as usize];
    }
    let mut v = last;
    loop {
        cycle.push(v);
        v = from[v as usize];
        if v == last {
            break;
        }
    }
    cycle.reverse();
    cycle
}
```

```csharp
static List<int> NegativeCycle(int n, List<List<int>> edges)
{
    List<int> dist = Enumerable.Repeat(0, n).ToList();
    List<int> from = Enumerable.Repeat(-1, n).ToList();
    var cycle = new List<int>();
    int last = -1;
    for (int round = 1; round <= n; round++)
    {
        last = -1;
        foreach (var item in edges)
        {
            int a = item[0], b = item[1], w = item[2];
            if (dist[a] + w < dist[b])
            {
                dist[b] = dist[a] + w;
                from[b] = a;
                last = b;
            }
        }
        if (last < 0)
        {
            return cycle;
        }
    }
    for (int i = 0; i < n; i++)
    {
        last = from[last];
    }
    int v = last;
    while (true)
    {
        cycle.Add(v);
        v = from[v];
        if (v == last)
        {
            break;
        }
    }
    cycle.Reverse();
    return cycle;
}
```
