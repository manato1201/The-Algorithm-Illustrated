---
name: 次数中心性
category: 情報検索・ランキング
subcategory: グラフベースランキング
complexity: O(n + m)
summary: つながりの数が多い点ほど大切だと考える、いちばん単純な順位づけ。
---

## 概要

だれが集団の中心にいるかを、数で言いたい。1950 年代からの社会学では、まず「知り合いの数」を数えた。遠くまでのつながりは見ないが、計算が一瞬で、ほかの指標の比べる相手として今も最初に使われる。

## 仕組み

1. 辺を 1 本ずつ見て、両端の点に 1 を足す
2. n − 1 で割ると、大きさの違うネットワークとも比べられる
3. 多い順に並べる

## 特性・トレードオフ

- **計算量**: 辺をなめるだけ
- **向きがあるとき**: 入る数(人気)と出る数(活発さ)を分ける

## 実装例

`degree(7,[[0,1],[0,2],[0,3],[1,2],[3,4],[3,5],[3,6],[4,5]])` の結果は `[3,2,2,4,2,2,1]`(図と同じ入力)。

```python
def degree(n: int, edges: list[list[int]]) -> list[int]:
    deg = [0] * n
    for u, v in edges:
        deg[u] += 1
        deg[v] += 1
    return deg
```

```typescript
function degree(n: number, edges: number[][]): number[] {
  const deg = Array<number>(n).fill(0);
  for (const [u, v] of edges) {
    deg[u]++;
    deg[v]++;
  }
  return deg;
}
```

```cpp
#include <vector>

std::vector<int> degree(int n, const std::vector<std::vector<int>>& edges) {
    std::vector<int> deg(n, 0);
    for (const auto& item : edges) {
        int u = item[0], v = item[1];
        deg[u]++;
        deg[v]++;
    }
    return deg;
}
```

```rust
fn degree(n: i32, edges: &[Vec<i32>]) -> Vec<i32> {
    let mut deg = vec![0; n as usize];
    for item in edges {
        let (u, v) = (item[0], item[1]);
        deg[u as usize] += 1;
        deg[v as usize] += 1;
    }
    deg
}
```

```csharp
static List<int> Degree(int n, List<List<int>> edges)
{
    List<int> deg = Enumerable.Repeat(0, n).ToList();
    foreach (var item in edges)
    {
        int u = item[0], v = item[1];
        deg[u]++;
        deg[v]++;
    }
    return deg;
}
```
