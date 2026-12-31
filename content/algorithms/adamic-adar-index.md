---
name: アダミック・アダール指標
category: 情報検索・ランキング
subcategory: グラフベースランキング
complexity: O(次数の合計)
summary: 共通の知り合いのうち、知り合いの少ない人を重く見て、次につながる 2 人を予想する。
---

## 概要

友だちの友だちは友だちになりやすい。ただ、だれとでもつながる有名人を通じた共通点は、あまり意味がない。2003 年に、共通の知り合いごとに「1 ÷ log(その人の知り合いの数)」を足す方法が示され、「知り合いかも」の機能の元になった。

## 仕組み

1. まだつながっていない 2 人の、共通の知り合いを集める
2. 共通の知り合いごとに 1 ÷ log(つながりの数)を足す
3. 点数の高い組を予想する

## 特性・トレードオフ

- **計算量**: 2 人の知り合いを見るだけ
- **もっと単純な版**: 共通の知り合いの数だけを数える

## 実装例

`adamicAdar(7,[[0,1],[0,2],[1,3],[2,3],[3,4],[3,5],[3,6],[4,5]],[[0,3],[1,2],[1,4],[4,6],[0,6]])` の結果は `[0,3]`(図と同じ入力)。

```python
import math

def adamic_adar(n: int, edges: list[list[int]], asks: list[list[int]]) -> list[int]:
    link = [[0] * n for _ in range(n)]
    deg = [0] * n
    for u, v in edges:
        link[u][v] = 1
        link[v][u] = 1
        deg[u] += 1
        deg[v] += 1
    best = -1.0
    pick = [0, 0]
    for q in asks:
        score = 0.0
        for v in range(n):
            if link[q[0]][v] == 0 or link[q[1]][v] == 0:
                continue
            score += 1 / math.log(deg[v])
        if score > best:
            best = score
            pick = [q[0], q[1]]
    return pick
```

```typescript
function adamicAdar(n: number, edges: number[][], asks: number[][]): number[] {
  const link = Array.from({ length: n }, () => Array<number>(n).fill(0));
  const deg = Array<number>(n).fill(0);
  for (const [u, v] of edges) {
    link[u][v] = 1;
    link[v][u] = 1;
    deg[u]++;
    deg[v]++;
  }
  let best = -1.0;
  let pick: number[] = [0, 0];
  for (const q of asks) {
    let score = 0.0;
    for (let v = 0; v < n; v++) {
      if (link[q[0]][v] === 0 || link[q[1]][v] === 0) {
        continue;
      }
      score += 1 / Math.log(deg[v]);
    }
    if (score > best) {
      best = score;
      pick = [q[0], q[1]];
    }
  }
  return pick;
}
```

```cpp
#include <cmath>
#include <vector>

std::vector<int> adamicAdar(int n, const std::vector<std::vector<int>>& edges, const std::vector<std::vector<int>>& asks) {
    std::vector<std::vector<int>> link(n, std::vector<int>(n, 0));
    std::vector<int> deg(n, 0);
    for (const auto& item : edges) {
        int u = item[0], v = item[1];
        link[u][v] = 1;
        link[v][u] = 1;
        deg[u]++;
        deg[v]++;
    }
    double best = -1.0;
    std::vector<int> pick = {0, 0};
    for (const std::vector<int>& q : asks) {
        double score = 0.0;
        for (int v = 0; v < n; v++) {
            if (link[q[0]][v] == 0 || link[q[1]][v] == 0) {
                continue;
            }
            score += 1 / std::log(deg[v]);
        }
        if (score > best) {
            best = score;
            pick = std::vector<int>{q[0], q[1]};
        }
    }
    return pick;
}
```

```rust
fn adamic_adar(n: i32, edges: &[Vec<i32>], asks: &[Vec<i32>]) -> Vec<i32> {
    let mut link = vec![vec![0; n as usize]; n as usize];
    let mut deg = vec![0; n as usize];
    for item in edges {
        let (u, v) = (item[0], item[1]);
        link[u as usize][v as usize] = 1;
        link[v as usize][u as usize] = 1;
        deg[u as usize] += 1;
        deg[v as usize] += 1;
    }
    let mut best: f64 = -1.0;
    let mut pick = vec![0, 0];
    for q in asks {
        let mut score: f64 = 0.0;
        for v in 0..n {
            if link[q[0] as usize][v as usize] == 0 || link[q[1] as usize][v as usize] == 0 {
                continue;
            }
            score += 1.0 / (deg[v as usize] as f64).ln();
        }
        if score > best {
            best = score;
            pick = vec![q[0], q[1]];
        }
    }
    pick
}
```

```csharp
static List<int> AdamicAdar(int n, List<List<int>> edges, List<List<int>> asks)
{
    List<List<int>> link = Enumerable.Range(0, n).Select(_ => Enumerable.Repeat(0, n).ToList()).ToList();
    List<int> deg = Enumerable.Repeat(0, n).ToList();
    foreach (var item in edges)
    {
        int u = item[0], v = item[1];
        link[u][v] = 1;
        link[v][u] = 1;
        deg[u]++;
        deg[v]++;
    }
    double best = -1.0;
    var pick = new List<int> { 0, 0 };
    foreach (List<int> q in asks)
    {
        double score = 0.0;
        for (int v = 0; v < n; v++)
        {
            if (link[q[0]][v] == 0 || link[q[1]][v] == 0)
            {
                continue;
            }
            score += 1 / Math.Log(deg[v]);
        }
        if (score > best)
        {
            best = score;
            pick = new List<int> { q[0], q[1] };
        }
    }
    return pick;
}
```
