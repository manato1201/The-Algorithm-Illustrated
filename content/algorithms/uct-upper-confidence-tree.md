---
name: UCT(Upper Confidence bounds applied to Trees)
category: ゲーム
subcategory: ゲームAI・意思決定
complexity: 反復回数 × (木の深さ + プレイアウト長)
summary: モンテカルロ木探索の選択規則。各ノードでUCB値が最大の子を選び、探索と活用のバランスを取る。
---

## 概要

モンテカルロ木探索(MCTS)は、ランダムプレイアウトの結果を木に集計して手を選ぶ。どの枝を深く調べるかという「探索と活用のバランス」が性能を決める。UCTは多腕バンディットのUCB1規則を木の各ノードに適用し、勝率の高い子(活用)と、まだあまり試していない子(探索)の両方を評価する選択規則である。囲碁プログラムの躍進を支えた中心的なアイデアとして知られる。

## 仕組み

各ノードは訪問回数と勝利数(報酬の合計)を持つ。勝利数は「そのノードへ指した側」の視点で数えるのが要点で、選択時に親の手番側から見て最大の子を選べるようにする。1回の反復は次の流れになる。

1. **選択**: 根から、UCB = 勝率 + C×√(ln(親の訪問数)/自分の訪問数) が最大の子を辿る。未訪問の子は優先する
2. **展開・プレイアウト**: 葉からランダムに終局まで打ち、結果(勝ち=1、負け=0など)を得る
3. **伝播**: 経路上の全ノードの訪問数を更新し、勝利数は手番が交代するたびに視点を反転して加える(根の手番側の勝ちを1とすると、相手が指したノードでは1-結果を加える)
4. 反復後、根の子の中で最も訪問された手(または勝率最大の手)を選ぶ

定数Cは探索の強さを調整する。Cが大きいほど未知の枝を試し、小さいほど勝率の高い枝に集中する。

## 特性・トレードオフ

- **計算量**: 反復回数×(深さ+プレイアウト長)。時間予算に応じて反復を打ち切れる(いつでも最善手候補を返せる)
- **前提**: 評価関数がなくても、プレイアウト結果だけで学習が進む
- **弱点**: プレイアウトの質が低いと収束が遅い。定数Cや報酬のスケール調整が結果に影響する
- **使いどころ**: 囲碁・将棋などのMCTS、ゲームAIの意思決定、探索空間の大きい計画問題

## 使うときの注意

UCBの探索項は親の訪問数に依存するため、伝播で経路上の訪問数を必ず更新すること。更新漏れがあると選択が偏り続ける。

## 実装例

根・子2つ・孫4つの木で12回反復する例。葉のプレイアウト結果は決定的な列で与え(根の手番側の勝ち=1)、最終的に子1が8回訪問されて最善手になる。木は固定で、展開ステップは含めていない。探索定数はC=√2に相当する形を使っている。

```python
import math

CHILDREN = {0: [1, 2], 1: [3, 4], 2: [5, 6], 3: [], 4: [], 5: [], 6: []}
OUTCOMES = {3: [1, 1, 0, 1], 4: [1, 0, 0, 1],
            5: [0, 1, 0, 0], 6: [0, 0, 1, 0]}


def uct(iterations):
    visits = [0] * 7
    wins = [0] * 7
    pointer = {leaf: 0 for leaf in OUTCOMES}
    for _ in range(iterations):
        node = 0
        path = [0]
        while CHILDREN[node]:
            kids = CHILDREN[node]
            unvisited = [c for c in kids if visits[c] == 0]
            if unvisited:
                node = unvisited[0]
            else:
                def ucb(c):
                    return (wins[c] / visits[c]
                            + math.sqrt(2 * math.log(visits[path[-1]])
                                        / visits[c]))
                node = max(kids, key=ucb)
            path.append(node)
        outcomes = OUTCOMES[node]
        result = outcomes[pointer[node] % len(outcomes)]
        pointer[node] += 1
        # resultは根の手番側の勝ち=1。各ノードのwinsは「そのノードへ
        # 指した側」の視点で数えるため、根を除く偶数深さ(相手が指した)では反転する
        for depth, n in enumerate(path):
            visits[n] += 1
            wins[n] += result if depth % 2 == 1 or depth == 0 else 1 - result
    best = 1 if visits[1] >= visits[2] else 2
    return visits, wins, best
```

```typescript
const CHILDREN: Record<number, number[]> = {
  0: [1, 2],
  1: [3, 4],
  2: [5, 6],
  3: [],
  4: [],
  5: [],
  6: [],
};
const OUTCOMES: Record<number, number[]> = {
  3: [1, 1, 0, 1],
  4: [1, 0, 0, 1],
  5: [0, 1, 0, 0],
  6: [0, 0, 1, 0],
};

function uct(iterations: number): {
  visits: number[];
  wins: number[];
  best: number;
} {
  const visits = new Array<number>(7).fill(0);
  const wins = new Array<number>(7).fill(0);
  const pointer: Record<number, number> = { 3: 0, 4: 0, 5: 0, 6: 0 };
  for (let iter = 0; iter < iterations; iter += 1) {
    let node = 0;
    const path = [0];
    while (CHILDREN[node].length > 0) {
      const kids = CHILDREN[node];
      const unvisited = kids.filter((c) => visits[c] === 0);
      if (unvisited.length > 0) {
        node = unvisited[0];
      } else {
        const ucb = kids.map(
          (c) =>
            wins[c] / visits[c] +
            Math.sqrt((2 * Math.log(visits[path[path.length - 1]])) / visits[c]),
        );
        node = kids[ucb[0] >= ucb[1] ? 0 : 1];
      }
      path.push(node);
    }
    const outcomes = OUTCOMES[node];
    const result = outcomes[pointer[node] % outcomes.length];
    pointer[node] += 1;
    // resultは根の手番側の勝ち=1。winsは「そのノードへ指した側」の
    // 視点で数えるため、根を除く偶数深さ(相手が指した)では反転する
    path.forEach((n, depth) => {
      visits[n] += 1;
      wins[n] += depth % 2 === 1 || depth === 0 ? result : 1 - result;
    });
  }
  const best = visits[1] >= visits[2] ? 1 : 2;
  return { visits, wins, best };
}
```

```cpp
#include <array>
#include <cmath>
#include <map>
#include <vector>

struct UctResult {
    std::array<int, 7> visits;
    std::array<int, 7> wins;
    int best;
};

UctResult uct(int iterations) {
    std::map<int, std::vector<int>> children = {
        {0, {1, 2}}, {1, {3, 4}}, {2, {5, 6}},
        {3, {}}, {4, {}}, {5, {}}, {6, {}}};
    std::map<int, std::vector<int>> outcomes = {
        {3, {1, 1, 0, 1}}, {4, {1, 0, 0, 1}},
        {5, {0, 1, 0, 0}}, {6, {0, 0, 1, 0}}};
    std::array<int, 7> visits{};
    std::array<int, 7> wins{};
    visits.fill(0);
    wins.fill(0);
    std::map<int, int> pointer = {{3, 0}, {4, 0}, {5, 0}, {6, 0}};
    for (int iter = 0; iter < iterations; ++iter) {
        int node = 0;
        std::vector<int> path = {0};
        while (!children[node].empty()) {
            const auto& kids = children[node];
            int chosen = -1;
            for (int c : kids) {
                if (visits[c] == 0) {
                    chosen = c;
                    break;
                }
            }
            if (chosen == -1) {
                double bestUcb = -1e100;
                for (int c : kids) {
                    double ucb = (double)wins[c] / visits[c] +
                        std::sqrt(2.0 * std::log(visits[path.back()]) /
                                  visits[c]);
                    if (ucb > bestUcb) {
                        bestUcb = ucb;
                        chosen = c;
                    }
                }
            }
            node = chosen;
            path.push_back(node);
        }
        const auto& leafOutcomes = outcomes[node];
        int result = leafOutcomes[pointer[node] % (int)leafOutcomes.size()];
        pointer[node] += 1;
        // resultは根の手番側の勝ち=1。winsは「そのノードへ指した側」の
        // 視点で数えるため、根を除く偶数深さ(相手が指した)では反転する
        for (size_t depth = 0; depth < path.size(); depth++) {
            int n = path[depth];
            visits[n] += 1;
            wins[n] += (depth % 2 == 1 || depth == 0) ? result : 1 - result;
        }
    }
    int best = visits[1] >= visits[2] ? 1 : 2;
    return {visits, wins, best};
}
```

```rust
fn uct(iterations: usize) -> ([i32; 7], [i32; 7], usize) {
    let children: [&[usize]; 7] =
        [&[1, 2], &[3, 4], &[5, 6], &[], &[], &[], &[]];
    let outcomes: [&[i32]; 7] = [
        &[],
        &[],
        &[],
        &[1, 1, 0, 1],
        &[1, 0, 0, 1],
        &[0, 1, 0, 0],
        &[0, 0, 1, 0],
    ];
    let mut visits = [0i32; 7];
    let mut wins = [0i32; 7];
    let mut pointer = [0usize; 7];
    for _ in 0..iterations {
        let mut node = 0usize;
        let mut path = vec![0usize];
        while !children[node].is_empty() {
            let kids = children[node];
            let unvisited: Vec<usize> =
                kids.iter().cloned().filter(|&c| visits[c] == 0).collect();
            if !unvisited.is_empty() {
                node = unvisited[0];
            } else {
                let parent_visits = visits[*path.last().unwrap()] as f64;
                let ucb = |c: usize| {
                    wins[c] as f64 / visits[c] as f64
                        + (2.0 * parent_visits.ln() / visits[c] as f64).sqrt()
                };
                node = if ucb(kids[0]) >= ucb(kids[1]) {
                    kids[0]
                } else {
                    kids[1]
                };
            }
            path.push(node);
        }
        let leaf_outcomes = outcomes[node];
        let result = leaf_outcomes[pointer[node] % leaf_outcomes.len()];
        pointer[node] += 1;
        // resultは根の手番側の勝ち=1。winsは「そのノードへ指した側」の
        // 視点で数えるため、根を除く偶数深さ(相手が指した)では反転する
        for (depth, &n) in path.iter().enumerate() {
            visits[n] += 1;
            wins[n] += if depth % 2 == 1 || depth == 0 {
                result
            } else {
                1 - result
            };
        }
    }
    let best = if visits[1] >= visits[2] { 1 } else { 2 };
    (visits, wins, best)
}
```

```csharp
using System;
using System.Collections.Generic;


static class Uct
{
    private static readonly Dictionary<int, int[]> Children =
        new Dictionary<int, int[]>
        {
            { 0, new[] { 1, 2 } }, { 1, new[] { 3, 4 } },
            { 2, new[] { 5, 6 } }, { 3, new int[0] },
            { 4, new int[0] }, { 5, new int[0] }, { 6, new int[0] },
        };
    private static readonly Dictionary<int, int[]> Outcomes =
        new Dictionary<int, int[]>
        {
            { 3, new[] { 1, 1, 0, 1 } }, { 4, new[] { 1, 0, 0, 1 } },
            { 5, new[] { 0, 1, 0, 0 } }, { 6, new[] { 0, 0, 1, 0 } },
        };

    public static void Run(int iterations, out int[] visits,
                           out int[] wins, out int best)
    {
        visits = new int[7];
        wins = new int[7];
        var pointer = new Dictionary<int, int>
            { { 3, 0 }, { 4, 0 }, { 5, 0 }, { 6, 0 } };
        for (int iter = 0; iter < iterations; iter++)
        {
            int node = 0;
            var path = new List<int> { 0 };
            while (Children[node].Length > 0)
            {
                int[] kids = Children[node];
                int chosen = -1;
                foreach (int c in kids)
                {
                    if (visits[c] == 0) { chosen = c; break; }
                }
                if (chosen == -1)
                {
                    double bestUcb = -1e100;
                    foreach (int c in kids)
                    {
                        double ucb = (double)wins[c] / visits[c]
                            + Math.Sqrt(2.0 * Math.Log(visits[path[path.Count - 1]])
                                        / visits[c]);
                        if (ucb > bestUcb) { bestUcb = ucb; chosen = c; }
                    }
                }
                node = chosen;
                path.Add(node);
            }
            int[] leafOutcomes = Outcomes[node];
            int result = leafOutcomes[pointer[node] % leafOutcomes.Length];
            pointer[node]++;
            // resultは根の手番側の勝ち=1。winsは「そのノードへ指した側」の
            // 視点で数えるため、根を除く偶数深さ(相手が指した)では反転する
            for (int depth = 0; depth < path.Count; depth++)
            {
                int n = path[depth];
                visits[n]++;
                wins[n] += depth % 2 == 1 || depth == 0 ? result : 1 - result;
            }
        }
        best = visits[1] >= visits[2] ? 1 : 2;
    }
}
```
