---
name: DSATUR法
category: グラフ
subcategory: 連結性・順序
complexity: O(V・(V+E))(実装例の素朴版。飽和度を毎回数え直す)
summary: グラフ彩色で、隣接する色の種類数(飽和度)が最大の頂点から順に色を決めていく貪欲法。行き詰まりやすい頂点を先に処理する。
---

## 概要

グラフ彩色の貪欲法は頂点の処理順序で結果が大きく変わる。単純な順序では、後半に「隣接頂点が多くの色を使っていて新しい色が要る」頂点が残りがちだ。DSATUR法は、隣接頂点に現れている色の種類数を飽和度と呼び、最も制約の強い頂点から先に決めることでこの問題を避ける。順序を動的に決める点が、静的な順序を使うWelsh-Powell法との違いである。

## 仕組み

1. 各未彩色頂点について、隣接する彩色済み頂点の色の種類数(飽和度)を数える
2. 飽和度が最大の頂点を選び、同点なら次数の大きい方を優先する
3. 選んだ頂点に、隣接頂点で使われていない最小の色を割り当てる
4. 全頂点が彩色されるまで繰り返す

## 特性・トレードオフ

- **動的な順序決定**: 彩色の進み具合に応じて次に処理する頂点が変わるため、静的順序より色数が少なくなりやすい
- **最適性の保証はない**: それでも一般のグラフでは最適色数を保証しない。二部グラフでは2色で彩色できることが知られている
- **使いどころ**: 時間割作成、レジスタ割り当て、周波数割り当てなどの彩色問題全般

## 使うときの注意

- 同点の選び方(タイブレーク)で結果が変わるため、再現性が必要なら規則を固定する

## 実装例(隣接リストを与え、各頂点の色番号の列を返す)

```python
from typing import List, Tuple


def dsatur(adj: List[List[int]]) -> List[int]:
    n = len(adj)
    color = [-1] * n
    for _ in range(n):
        pick = -1
        pick_key = (-1, -1)
        for v in range(n):
            if color[v] >= 0:
                continue
            sat = len({color[u] for u in adj[v] if color[u] >= 0})
            key = (sat, len(adj[v]))
            if key > pick_key:
                pick_key = key
                pick = v
        used = {color[u] for u in adj[pick]}
        c = 0
        while c in used:
            c += 1
        color[pick] = c
    return color
```

```typescript
function dsatur(adj: number[][]): number[] {
  const n = adj.length;
  const color = new Array<number>(n).fill(-1);
  for (let step = 0; step < n; step++) {
    let pick = -1;
    let pickSat = -1;
    let pickDeg = -1;
    for (let v = 0; v < n; v++) {
      if (color[v] >= 0) continue;
      const sat = new Set(adj[v].map((u) => color[u]).filter((c) => c >= 0)).size;
      if (sat > pickSat || (sat === pickSat && adj[v].length > pickDeg)) {
        pick = v;
        pickSat = sat;
        pickDeg = adj[v].length;
      }
    }
    const used = new Set(adj[pick].map((u) => color[u]));
    let c = 0;
    while (used.has(c)) c++;
    color[pick] = c;
  }
  return color;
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

std::vector<int> dsatur(const std::vector<std::vector<int>>& adj) {
    int n = adj.size();
    std::vector<int> color(n, -1);
    for (int step = 0; step < n; step++) {
        int pick = -1, pickSat = -1, pickDeg = -1;
        for (int v = 0; v < n; v++) {
            if (color[v] >= 0) continue;
            std::set<int> sat;
            for (int u : adj[v]) if (color[u] >= 0) sat.insert(color[u]);
            if ((int)sat.size() > pickSat ||
                ((int)sat.size() == pickSat && (int)adj[v].size() > pickDeg)) {
                pick = v;
                pickSat = sat.size();
                pickDeg = adj[v].size();
            }
        }
        std::set<int> used;
        for (int u : adj[pick]) used.insert(color[u]);
        int c = 0;
        while (used.count(c)) c++;
        color[pick] = c;
    }
    return color;
}
```

```rust
use std::collections::BTreeSet;

fn dsatur(adj: &[Vec<i32>]) -> Vec<i32> {
    let n = adj.len();
    let mut color = vec![-1i32; n];
    for _ in 0..n {
        let mut pick = usize::MAX;
        let mut pick_key = (-1i32, -1i32);
        for v in 0..n {
            if color[v] >= 0 {
                continue;
            }
            let sat: BTreeSet<i32> = adj[v]
                .iter()
                .map(|&u| color[u as usize])
                .filter(|&c| c >= 0)
                .collect();
            let key = (sat.len() as i32, adj[v].len() as i32);
            if key > pick_key {
                pick_key = key;
                pick = v;
            }
        }
        let used: BTreeSet<i32> =
            adj[pick].iter().map(|&u| color[u as usize]).collect();
        let mut c = 0;
        while used.contains(&c) {
            c += 1;
        }
        color[pick] = c;
    }
    color
}
```

```csharp
static int[] Dsatur(int[][] adj)
{
    int n = adj.Length;
    var color = new int[n];
    for (int i = 0; i < n; i++) color[i] = -1;
    for (int step = 0; step < n; step++)
    {
        int pick = -1, pickSat = -1, pickDeg = -1;
        for (int v = 0; v < n; v++)
        {
            if (color[v] >= 0) continue;
            var sat = new HashSet<int>();
            foreach (int u in adj[v]) if (color[u] >= 0) sat.Add(color[u]);
            if (sat.Count > pickSat ||
                (sat.Count == pickSat && adj[v].Length > pickDeg))
            {
                pick = v;
                pickSat = sat.Count;
                pickDeg = adj[v].Length;
            }
        }
        var used = new HashSet<int>();
        foreach (int u in adj[pick]) used.Add(color[u]);
        int c = 0;
        while (used.Contains(c)) c++;
        color[pick] = c;
    }
    return color;
}
```
