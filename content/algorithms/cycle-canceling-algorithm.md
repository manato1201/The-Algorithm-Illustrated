---
name: サイクルキャンセリング法
category: グラフ
subcategory: 最大流・マッチング
complexity: 擬多項式時間(費用の大きさに依存する。1回の消去はO(V・E))
summary: 実行可能な流れが既にある状態から、残余グラフの負閉路に沿って流し替えることで、流量を保ったまま総費用だけを下げていく最小費用流の解法。
---

## 概要

最小費用流には「流量を少しずつ増やす」流派と「まず適当な流れを作り、後から安くする」流派がある。サイクルキャンセリング法は後者で、最適でない流れには必ず「回すと安くなる閉路」が残余グラフに存在する、という特徴付けをそのままアルゴリズムにしたものだ。既存の計画を少しずつ改善したい場面や、最適性の判定条件そのものを理解したいときに役立つ。

## 仕組み

1. 流量を満たす実行可能な流れを用意する(作り方は最大流など任意)
2. 残余グラフを作る。順方向の残余辺は空き容量と元の単位費用、逆方向は現在の流量とその符号を反転した費用を持つ(元の費用が負なら符号も逆になる)
3. ベルマン・フォード法で負閉路を探す。見つからなければ現在の流れが最小費用である
4. 負閉路のボトルネック分だけ閉路に沿って流し替える。頂点の流量保存は保たれるので流量は変わらず、総費用だけが下がる
5. 負閉路が無くなるまで繰り返す

## 特性・トレードオフ

- **最適性条件がそのまま終了条件**: 「残余グラフに負閉路が無い」ことと最小費用であることは同値で、証明も直感的
- **弱点は反復回数**: 1回の消去で下がる費用が小さいと何度も回すことになる。最小平均閉路を選ぶ変形など多項式時間の改良も知られるが、任意の負閉路を消す素朴な版は擬多項式時間にとどまる
- **使いどころ**: 既存の輸送計画の改善、最小費用流の理論の入口として

## 使うときの注意

- 初期の実行可能流が無い(流量を満たせない)場合はこの方法だけでは解けない
- 費用が実数の場合、終了性は自明でない。整数費用を前提にするのが普通である

## 実装例(辺は [始点, 終点, 容量, 単位費用]、初期流量は辺ごとの列で与え、(総費用, 流量列) を返す)

```python
from typing import List, Tuple


def cycle_canceling(n: int, edges: List[List[int]],
                    flow: List[int]) -> Tuple[int, List[int]]:
    flow = list(flow)
    while True:
        # 残余辺 (from, to, cap, cost, 元の辺番号, 向き)
        residual = []
        for i, (u, v, cap, cost) in enumerate(edges):
            if flow[i] < cap:
                residual.append((u, v, cap - flow[i], cost, i, 1))
            if flow[i] > 0:
                residual.append((v, u, flow[i], -cost, i, -1))
        dist = [0] * n
        prev: List = [None] * n
        x = -1
        for _ in range(n):
            x = -1
            for e in residual:
                if dist[e[0]] + e[3] < dist[e[1]]:
                    dist[e[1]] = dist[e[0]] + e[3]
                    prev[e[1]] = e
                    x = e[1]
        if x == -1:
            break  # 負閉路なし = 最適
        y = x
        for _ in range(n):
            y = prev[y][0]
        cycle = []
        cur = y
        while True:
            e = prev[cur]
            cycle.append(e)
            cur = e[0]
            if cur == y:
                break
        add = min(e[2] for e in cycle)
        for e in cycle:
            flow[e[4]] += e[5] * add
    total = sum(flow[i] * edges[i][3] for i in range(len(edges)))
    return total, flow
```

```typescript
function cycleCanceling(
  n: number,
  edges: number[][],
  initialFlow: number[],
): [number, number[]] {
  const flow = [...initialFlow];
  for (;;) {
    // 残余辺 [from, to, cap, cost, 元の辺番号, 向き]
    const residual: number[][] = [];
    edges.forEach(([u, v, cap, cost], i) => {
      if (flow[i] < cap) residual.push([u, v, cap - flow[i], cost, i, 1]);
      if (flow[i] > 0) residual.push([v, u, flow[i], -cost, i, -1]);
    });
    const dist = new Array<number>(n).fill(0);
    const prev: (number[] | null)[] = new Array(n).fill(null);
    let x = -1;
    for (let iter = 0; iter < n; iter++) {
      x = -1;
      for (const e of residual) {
        if (dist[e[0]] + e[3] < dist[e[1]]) {
          dist[e[1]] = dist[e[0]] + e[3];
          prev[e[1]] = e;
          x = e[1];
        }
      }
    }
    if (x === -1) break; // 負閉路なし = 最適
    let y = x;
    for (let i = 0; i < n; i++) y = prev[y]![0];
    const cycle: number[][] = [];
    let cur = y;
    do {
      const e = prev[cur]!;
      cycle.push(e);
      cur = e[0];
    } while (cur !== y);
    const add = Math.min(...cycle.map((e) => e[2]));
    for (const e of cycle) flow[e[4]] += e[5] * add;
  }
  const total = edges.reduce((sum, e, i) => sum + flow[i] * e[3], 0);
  return [total, flow];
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

std::pair<int, std::vector<int>> cycleCanceling(
    int n, const std::vector<std::vector<int>>& edges,
    std::vector<int> flow) {
    while (true) {
        // 残余辺 [from, to, cap, cost, 元の辺番号, 向き]
        std::vector<std::vector<int>> residual;
        for (int i = 0; i < (int)edges.size(); i++) {
            int u = edges[i][0], v = edges[i][1];
            int cap = edges[i][2], cost = edges[i][3];
            if (flow[i] < cap) residual.push_back({u, v, cap - flow[i], cost, i, 1});
            if (flow[i] > 0) residual.push_back({v, u, flow[i], -cost, i, -1});
        }
        std::vector<int> dist(n, 0), prevIdx(n, -1);
        int x = -1;
        for (int iter = 0; iter < n; iter++) {
            x = -1;
            for (int i = 0; i < (int)residual.size(); i++) {
                const auto& e = residual[i];
                if (dist[e[0]] + e[3] < dist[e[1]]) {
                    dist[e[1]] = dist[e[0]] + e[3];
                    prevIdx[e[1]] = i;
                    x = e[1];
                }
            }
        }
        if (x == -1) break;  // 負閉路なし = 最適
        int y = x;
        for (int i = 0; i < n; i++) y = residual[prevIdx[y]][0];
        std::vector<std::vector<int>> cycle;
        int cur = y;
        do {
            const auto& e = residual[prevIdx[cur]];
            cycle.push_back(e);
            cur = e[0];
        } while (cur != y);
        int add = cycle[0][2];
        for (const auto& e : cycle) add = std::min(add, e[2]);
        for (const auto& e : cycle) flow[e[4]] += e[5] * add;
    }
    int total = 0;
    for (int i = 0; i < (int)edges.size(); i++) total += flow[i] * edges[i][3];
    return {total, flow};
}
```

```rust
fn cycle_canceling(
    n: usize,
    edges: &[Vec<i32>],
    initial_flow: &[i32],
) -> (i32, Vec<i32>) {
    let mut flow = initial_flow.to_vec();
    loop {
        // 残余辺 [from, to, cap, cost, 元の辺番号, 向き]
        let mut residual: Vec<[i32; 6]> = Vec::new();
        for (i, e) in edges.iter().enumerate() {
            let (u, v, cap, cost) = (e[0], e[1], e[2], e[3]);
            if flow[i] < cap {
                residual.push([u, v, cap - flow[i], cost, i as i32, 1]);
            }
            if flow[i] > 0 {
                residual.push([v, u, flow[i], -cost, i as i32, -1]);
            }
        }
        let mut dist = vec![0i32; n];
        let mut prev_idx = vec![usize::MAX; n];
        let mut x = usize::MAX;
        for _ in 0..n {
            x = usize::MAX;
            for (i, e) in residual.iter().enumerate() {
                let (from, to) = (e[0] as usize, e[1] as usize);
                if dist[from] + e[3] < dist[to] {
                    dist[to] = dist[from] + e[3];
                    prev_idx[to] = i;
                    x = to;
                }
            }
        }
        if x == usize::MAX {
            break; // 負閉路なし = 最適
        }
        let mut y = x;
        for _ in 0..n {
            y = residual[prev_idx[y]][0] as usize;
        }
        let mut cycle: Vec<[i32; 6]> = Vec::new();
        let mut cur = y;
        loop {
            let e = residual[prev_idx[cur]];
            cycle.push(e);
            cur = e[0] as usize;
            if cur == y {
                break;
            }
        }
        let add = cycle.iter().map(|e| e[2]).min().unwrap();
        for e in &cycle {
            flow[e[4] as usize] += e[5] * add;
        }
    }
    let total = edges
        .iter()
        .enumerate()
        .map(|(i, e)| flow[i] * e[3])
        .sum();
    (total, flow)
}
```

```csharp
static (int, int[]) CycleCanceling(int n, int[][] edges, int[] initialFlow)
{
    var flow = (int[])initialFlow.Clone();
    while (true)
    {
        // 残余辺 [from, to, cap, cost, 元の辺番号, 向き]
        var residual = new List<int[]>();
        for (int i = 0; i < edges.Length; i++)
        {
            int u = edges[i][0], v = edges[i][1];
            int cap = edges[i][2], cost = edges[i][3];
            if (flow[i] < cap) residual.Add(new[] { u, v, cap - flow[i], cost, i, 1 });
            if (flow[i] > 0) residual.Add(new[] { v, u, flow[i], -cost, i, -1 });
        }
        var dist = new int[n];
        var prevIdx = new int[n];
        for (int i = 0; i < n; i++) prevIdx[i] = -1;
        int x = -1;
        for (int iter = 0; iter < n; iter++)
        {
            x = -1;
            for (int i = 0; i < residual.Count; i++)
            {
                var e = residual[i];
                if (dist[e[0]] + e[3] < dist[e[1]])
                {
                    dist[e[1]] = dist[e[0]] + e[3];
                    prevIdx[e[1]] = i;
                    x = e[1];
                }
            }
        }
        if (x == -1) break; // 負閉路なし = 最適
        int y = x;
        for (int i = 0; i < n; i++) y = residual[prevIdx[y]][0];
        var cycle = new List<int[]>();
        int cur = y;
        do
        {
            var e = residual[prevIdx[cur]];
            cycle.Add(e);
            cur = e[0];
        } while (cur != y);
        int add = int.MaxValue;
        foreach (var e in cycle) add = Math.Min(add, e[2]);
        foreach (var e in cycle) flow[e[4]] += e[5] * add;
    }
    int total = 0;
    for (int i = 0; i < edges.Length; i++) total += flow[i] * edges[i][3];
    return (total, flow);
}
```
