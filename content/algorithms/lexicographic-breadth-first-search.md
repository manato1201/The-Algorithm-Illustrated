---
name: 辞書式幅優先探索(Lex-BFS)
category: 探索
subcategory: グラフ・経路探索
complexity: O(V+E)(分割精緻化を使う場合。実装例の素朴版はラベルの整列・比較を含むためそれより遅い)
summary: 訪問済み隣接頂点の列をラベルとして持ち、辞書式に最大のラベルを持つ頂点を次に選ぶ探索。弦グラフの認識などに使われる。
---

## 概要

通常の幅優先探索は「古くから待っている頂点」を優先するが、辞書式幅優先探索(Lex-BFS)は「最近訪問した頂点の隣」を強く優先する。この一見小さな違いが、弦グラフの認識など構造判定の部品になる(区間グラフの判定には追加の手順が要る)。ラベルは訪問済み隣接頂点の訪問番号の列で、辞書式比較により「どの訪問済み頂点とつながっているか」の履歴全体が順序に反映される。

## 仕組み

1. 各頂点は、訪問済みの隣接頂点の訪問番号を集めたラベルを持つ
2. 未訪問頂点の中で、ラベルを降順に並べた列が辞書式に最大のものを次に訪問する
3. 訪問した頂点の隣接頂点のラベルに、その訪問番号を追加する
4. 全頂点を訪問するまで繰り返す

## 特性・トレードオフ

- **構造判定への応用**: Lex-BFS順序の逆順が完全消去順序になるかどうかで弦グラフを認識できる
- **分割精緻化による高速化**: ラベルを直接比べる代わりに頂点集合の分割を細分化していくとO(V+E)で実行できる
- **使いどころ**: 弦グラフや区間グラフの認識、グラフの構造解析の前処理

## 使うときの注意

- 通常のBFSとは順序が異なるため、最短路の層構造が必要な用途には使えない
- 開始頂点の選び方や同点の選び方で順序が変わる(実装例は同点なら番号の小さい頂点を優先し、非連結な場合は未訪問頂点から続ける)

## 実装例(隣接リストと開始頂点を与え、訪問順序の列を返す)

```python
from typing import List, Tuple


def lex_bfs(adj: List[List[int]], start: int) -> List[int]:
    n = len(adj)
    labels: List[List[int]] = [[] for _ in range(n)]
    visited = [False] * n
    order = []
    for step in range(n):
        if step == 0:
            pick = start
        else:
            # ラベルを降順に並べた列の辞書式最大を選ぶ
            pick = max(
                (v for v in range(n) if not visited[v]),
                key=lambda v: sorted(labels[v], reverse=True),
            )
        visited[pick] = True
        order.append(pick)
        for u in adj[pick]:
            if not visited[u]:
                labels[u].append(n - step)
    return order
```

```typescript
function lexBfs(adj: number[][], start: number): number[] {
  const n = adj.length;
  const labels: number[][] = Array.from({ length: n }, () => []);
  const visited = new Array<boolean>(n).fill(false);
  const order: number[] = [];
  for (let step = 0; step < n; step++) {
    let pick = start;
    if (step > 0) {
      // ラベルを降順に並べた列の辞書式最大を選ぶ
      let bestLabel: number[] = [];
      pick = -1;
      for (let v = 0; v < n; v++) {
        if (visited[v]) continue;
        const lab = [...labels[v]].sort((a, b) => b - a);
        let cmp = 0;
        for (let i = 0; i < Math.max(lab.length, bestLabel.length); i++) {
          const x = lab[i] ?? -1;
          const y = bestLabel[i] ?? -1;
          if (x !== y) {
            cmp = x - y;
            break;
          }
        }
        if (pick === -1 || cmp > 0) {
          pick = v;
          bestLabel = lab;
        }
      }
    }
    visited[pick] = true;
    order.push(pick);
    for (const u of adj[pick]) if (!visited[u]) labels[u].push(n - step);
  }
  return order;
}
```

```cpp
#include <algorithm>
#include <cmath>
#include <functional>
#include <limits>
#include <numeric>
#include <set>
#include <utility>
#include <vector>

std::vector<int> lexBfs(const std::vector<std::vector<int>>& adj, int start) {
    int n = adj.size();
    std::vector<std::vector<int>> labels(n);
    std::vector<bool> visited(n, false);
    std::vector<int> order;
    for (int step = 0; step < n; step++) {
        int pick = start;
        if (step > 0) {
            // ラベルを降順に並べた列の辞書式最大を選ぶ
            std::vector<int> bestLabel;
            pick = -1;
            for (int v = 0; v < n; v++) {
                if (visited[v]) continue;
                std::vector<int> lab = labels[v];
                std::sort(lab.begin(), lab.end(), std::greater<int>());
                if (pick == -1 || lab > bestLabel) {
                    pick = v;
                    bestLabel = lab;
                }
            }
        }
        visited[pick] = true;
        order.push_back(pick);
        for (int u : adj[pick]) {
            if (!visited[u]) labels[u].push_back(n - step);
        }
    }
    return order;
}
```

```rust
fn lex_bfs(adj: &[Vec<i32>], start: usize) -> Vec<i32> {
    let n = adj.len();
    let mut labels: Vec<Vec<i32>> = vec![Vec::new(); n];
    let mut visited = vec![false; n];
    let mut order: Vec<i32> = Vec::new();
    for step in 0..n {
        let pick = if step == 0 {
            start
        } else {
            // ラベルを降順に並べた列の辞書式最大を選ぶ
            (0..n)
                .filter(|&v| !visited[v])
                .max_by_key(|&v| {
                    let mut lab = labels[v].clone();
                    lab.sort_by(|a, b| b.cmp(a));
                    (lab, std::cmp::Reverse(v))
                })
                .unwrap()
        };
        visited[pick] = true;
        order.push(pick as i32);
        for &u in &adj[pick] {
            if !visited[u as usize] {
                labels[u as usize].push((n - step) as i32);
            }
        }
    }
    order
}
```

```csharp
static List<int> LexBfs(int[][] adj, int start)
{
    int n = adj.Length;
    var labels = new List<int>[n];
    for (int i = 0; i < n; i++) labels[i] = new List<int>();
    var visited = new bool[n];
    var order = new List<int>();
    for (int step = 0; step < n; step++)
    {
        int pick = start;
        if (step > 0)
        {
            // ラベルを降順に並べた列の辞書式最大を選ぶ
            var bestLabel = new List<int>();
            pick = -1;
            for (int v = 0; v < n; v++)
            {
                if (visited[v]) continue;
                var lab = new List<int>(labels[v]);
                lab.Sort((a, b) => b.CompareTo(a));
                int cmp = 0;
                for (int i = 0; i < Math.Max(lab.Count, bestLabel.Count); i++)
                {
                    int x = i < lab.Count ? lab[i] : -1;
                    int y = i < bestLabel.Count ? bestLabel[i] : -1;
                    if (x != y) { cmp = x - y; break; }
                }
                if (pick == -1 || cmp > 0)
                {
                    pick = v;
                    bestLabel = lab;
                }
            }
        }
        visited[pick] = true;
        order.Add(pick);
        foreach (int u in adj[pick])
            if (!visited[u]) labels[u].Add(n - step);
    }
    return order;
}
```
