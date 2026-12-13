---
name: Stoer-Wagner法
category: グラフ
subcategory: 連結性・順序
complexity: O(V・E + V^2 log V)(ヒープを使う場合。実装例の素朴版はO(V^3))
summary: 始点と終点を指定しない全体の最小カットを、最大隣接順序のフェーズと頂点の併合を繰り返すことで決定的に求める。
---

## 概要

ネットワークの最も弱い切り口を知りたいとき、始点と終点を固定した最小カットでは「どこが弱いか」を事前に知っている必要がある。Stoer-Wagner法は端点を指定せず、グラフ全体で最も小さいカットを直接求めるために生まれた。鍵は「最大隣接順序で最後に来た2頂点s,tについて、t側を切り離すカットが最小s-tカットになる」という性質で、各フェーズの候補を調べながらsとtを併合していくことで、全体の最小カットを漏らさずに済む。

## 仕組み

1. 任意の頂点から始め、「追加済み集合への辺重みの合計が最大」の頂点を次々に加える(最大隣接順序)
2. 最後に追加された超頂点tと、その直前の超頂点sに注目する。t側(併合済みなら複数の元頂点)を切り離すカットの重みを記録する
3. sとtを1つの超頂点に併合し、辺重みを合算する
4. 頂点が1つになるまでフェーズを繰り返し、記録したカットの最小値を答えとする

## 特性・トレードオフ

- **決定的で正確**: 乱数を使わず、最小カットの値と分割の両方が得られる
- **最大流が不要**: s-t最小カットを全ペアで解く方法と比べ、実装も計算量も軽い
- **使いどころ**: ネットワークの脆弱性分析、画像分割やクラスタリングの前処理など

## 使うときの注意

- 無向グラフ専用で、有向グラフの最小カットには使えない
- 辺重みは非負であることが前提になる

## 実装例(無向辺は [端点, 端点, 重み] の列で与え、(最小カット, 一方の側の頂点列) を返す)

```python
from typing import List, Tuple


def stoer_wagner(n: int, edges: List[List[int]]) -> Tuple[int, List[int]]:
    # 超頂点の集合と、超頂点間の重み行列を保つ素朴な実装
    members = [[i] for i in range(n)]
    w = [[0] * n for _ in range(n)]
    for u, v, weight in edges:
        w[u][v] += weight
        w[v][u] += weight
    best_cut = 10 ** 18
    best_side: List[int] = []
    alive = list(range(n))
    while len(alive) > 1:
        added = []
        conn = {v: 0 for v in alive}
        remaining = set(alive)
        while remaining:
            pick = max(remaining, key=lambda v: (conn[v], -v))
            remaining.remove(pick)
            added.append(pick)
            for v in remaining:
                conn[v] += w[pick][v]
        last, second = added[-1], added[-2]
        cut = sum(w[last][v] for v in alive if v != last)
        if cut < best_cut:
            best_cut = cut
            best_side = sorted(members[last])
        # second と last を併合する
        for v in alive:
            w[second][v] += w[last][v]
            w[v][second] += w[v][last]
        members[second] += members[last]
        alive.remove(last)
    return best_cut, best_side
```

```typescript
function stoerWagner(n: number, edges: number[][]): [number, number[]] {
  // 超頂点の集合と、超頂点間の重み行列を保つ素朴な実装
  const members: number[][] = Array.from({ length: n }, (_, i) => [i]);
  const w: number[][] = Array.from({ length: n }, () => new Array<number>(n).fill(0));
  for (const [u, v, weight] of edges) {
    w[u][v] += weight;
    w[v][u] += weight;
  }
  let bestCut = Infinity;
  let bestSide: number[] = [];
  const alive = Array.from({ length: n }, (_, i) => i);
  while (alive.length > 1) {
    const added: number[] = [];
    const conn = new Map<number, number>(alive.map((v) => [v, 0]));
    const remaining = new Set(alive);
    while (remaining.size > 0) {
      let pick = -1;
      for (const v of remaining) {
        if (
          pick === -1 ||
          conn.get(v)! > conn.get(pick)! ||
          (conn.get(v)! === conn.get(pick)! && v < pick)
        ) {
          pick = v;
        }
      }
      remaining.delete(pick);
      added.push(pick);
      for (const v of remaining) conn.set(v, conn.get(v)! + w[pick][v]);
    }
    const last = added[added.length - 1];
    const second = added[added.length - 2];
    const cut = alive.filter((v) => v !== last).reduce((s, v) => s + w[last][v], 0);
    if (cut < bestCut) {
      bestCut = cut;
      bestSide = [...members[last]].sort((a, b) => a - b);
    }
    // second と last を併合する
    for (const v of alive) {
      w[second][v] += w[last][v];
      w[v][second] += w[v][last];
    }
    members[second].push(...members[last]);
    alive.splice(alive.indexOf(last), 1);
  }
  return [bestCut, bestSide];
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

std::pair<int, std::vector<int>> stoerWagner(
    int n, const std::vector<std::vector<int>>& edges) {
    // 超頂点の集合と、超頂点間の重み行列を保つ素朴な実装
    std::vector<std::vector<int>> members(n), w(n, std::vector<int>(n, 0));
    for (int i = 0; i < n; i++) members[i] = {i};
    for (const auto& e : edges) {
        w[e[0]][e[1]] += e[2];
        w[e[1]][e[0]] += e[2];
    }
    int bestCut = std::numeric_limits<int>::max();
    std::vector<int> bestSide, alive(n);
    std::iota(alive.begin(), alive.end(), 0);
    while (alive.size() > 1) {
        std::vector<int> added, conn(n, 0);
        std::set<int> remaining(alive.begin(), alive.end());
        while (!remaining.empty()) {
            int pick = -1;
            for (int v : remaining) {
                if (pick == -1 || conn[v] > conn[pick] ||
                    (conn[v] == conn[pick] && v < pick)) {
                    pick = v;
                }
            }
            remaining.erase(pick);
            added.push_back(pick);
            for (int v : remaining) conn[v] += w[pick][v];
        }
        int last = added.back(), second = added[added.size() - 2];
        int cut = 0;
        for (int v : alive) if (v != last) cut += w[last][v];
        if (cut < bestCut) {
            bestCut = cut;
            bestSide = members[last];
            std::sort(bestSide.begin(), bestSide.end());
        }
        // second と last を併合する
        for (int v : alive) {
            w[second][v] += w[last][v];
            w[v][second] += w[v][last];
        }
        members[second].insert(members[second].end(),
                               members[last].begin(), members[last].end());
        alive.erase(std::remove(alive.begin(), alive.end(), last), alive.end());
    }
    return {bestCut, bestSide};
}
```

```rust
use std::collections::BTreeSet;

fn stoer_wagner(n: usize, edges: &[Vec<i32>]) -> (i32, Vec<i32>) {
    // 超頂点の集合と、超頂点間の重み行列を保つ素朴な実装
    let mut members: Vec<Vec<i32>> = (0..n).map(|i| vec![i as i32]).collect();
    let mut w = vec![vec![0i32; n]; n];
    for e in edges {
        w[e[0] as usize][e[1] as usize] += e[2];
        w[e[1] as usize][e[0] as usize] += e[2];
    }
    let mut best_cut = i32::MAX;
    let mut best_side: Vec<i32> = Vec::new();
    let mut alive: Vec<usize> = (0..n).collect();
    while alive.len() > 1 {
        let mut added: Vec<usize> = Vec::new();
        let mut conn = vec![0i32; n];
        let mut remaining: BTreeSet<usize> = alive.iter().copied().collect();
        while !remaining.is_empty() {
            let pick = *remaining
                .iter()
                .max_by_key(|&&v| (conn[v], std::cmp::Reverse(v)))
                .unwrap();
            remaining.remove(&pick);
            added.push(pick);
            for &v in &remaining {
                conn[v] += w[pick][v];
            }
        }
        let last = added[added.len() - 1];
        let second = added[added.len() - 2];
        let cut: i32 = alive.iter().filter(|&&v| v != last).map(|&v| w[last][v]).sum();
        if cut < best_cut {
            best_cut = cut;
            best_side = members[last].clone();
            best_side.sort();
        }
        // second と last を併合する
        for &v in &alive {
            w[second][v] += w[last][v];
            w[v][second] += w[v][last];
        }
        let moved = members[last].clone();
        members[second].extend(moved);
        alive.retain(|&v| v != last);
    }
    (best_cut, best_side)
}
```

```csharp
static (int, List<int>) StoerWagner(int n, int[][] edges)
{
    // 超頂点の集合と、超頂点間の重み行列を保つ素朴な実装
    var members = new List<int>[n];
    var w = new int[n, n];
    for (int i = 0; i < n; i++) members[i] = new List<int> { i };
    foreach (var e in edges)
    {
        w[e[0], e[1]] += e[2];
        w[e[1], e[0]] += e[2];
    }
    int bestCut = int.MaxValue;
    var bestSide = new List<int>();
    var alive = new List<int>();
    for (int i = 0; i < n; i++) alive.Add(i);
    while (alive.Count > 1)
    {
        var added = new List<int>();
        var conn = new int[n];
        var remaining = new HashSet<int>(alive);
        while (remaining.Count > 0)
        {
            int pick = -1;
            foreach (int v in remaining)
            {
                if (pick == -1 || conn[v] > conn[pick] ||
                    (conn[v] == conn[pick] && v < pick))
                    pick = v;
            }
            remaining.Remove(pick);
            added.Add(pick);
            foreach (int v in remaining) conn[v] += w[pick, v];
        }
        int last = added[added.Count - 1], second = added[added.Count - 2];
        int cut = 0;
        foreach (int v in alive) if (v != last) cut += w[last, v];
        if (cut < bestCut)
        {
            bestCut = cut;
            bestSide = new List<int>(members[last]);
            bestSide.Sort();
        }
        // second と last を併合する
        foreach (int v in alive)
        {
            w[second, v] += w[last, v];
            w[v, second] += w[v, last];
        }
        members[second].AddRange(members[last]);
        alive.Remove(last);
    }
    return (bestCut, bestSide);
}
```
