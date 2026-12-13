---
name: Late Move Reduction(LMR)
category: ゲーム
subcategory: ゲームAI・意思決定
complexity: αβ探索の削減(近似。見込みのある手だけ再探索)
summary: 順序の後ろの手はまず浅く読み、見込みがあるときだけ通常深さで再探索する。現代のゲームエンジンの要の高速化。
---

## 概要

手の順序付けがうまくいっていれば、後ろに並んだ手が最善である可能性は低い。LMRはこの前提で、後ろの手をまず深さを減らしたゼロウィンドウ探索で確かめ、αを超える見込みが出たときだけ通常深さで再探索する。実際のエンジンでは、適用する手の順番の閾値や残り深さ、PVノードかどうか、取る手・王手かどうかなどで条件を絞ることが多い。多くの手を浅く済ませられるため、同じ時間でより深く読めるようになる。現代のチェスエンジンの強さの大きな部分を担う手法である。

## 仕組み

手番側から見たスコアで評価するnegamax形式で説明する。

1. 1手目は通常深さで読む
2. 2手目以降は、深さを1減らしたゼロウィンドウ探索で「αを超えるか」だけを確かめる
3. 超えなければその手は捨て、超えたら通常深さで再探索して正確な値を得る
4. 削減量は手の順序や深さに応じて調整するのが一般的で、取る手や王手など重要な手は削減しない

順序付けの質が前提であり、killer手や履歴ヒューリスティックと組み合わせて使う。

## 特性・トレードオフ

- **速度**: ノード数が大きく減り、同じ時間で1手以上深く読めることもある
- **正確さ**: 再探索により、削減探索が「見込みあり」と判定した手は通常深さで評価される。しかし削減探索が「見込みなし」と誤判定した手は再探索されないため、最善手を見落としうる近似手法である
- **弱点**: 順序付けが悪いと再探索が頻発して逆効果になる。削減量の調整がエンジンの強さに直結する
- **使いどころ**: αβ探索ベースのゲームエンジン全般

## 使うときの注意

削減探索の結果をそのまま採用してはいけない。αを超えた場合は必ず通常深さで再探索し、正確な値で判断すること。

## 実装例

深さ4・分岐2のゲーム木(真の値3、内部ノードの静的評価は子の平均を切り上げた値)をLMR付きnegamaxで探索する例。訪問ノードは18個で、削減なしの27個より少なくなる(実装例は2手目以降・残り深さ2以上で一律に削減する簡易版)。

```python
NODE_EVAL = [6, 7, 4, 6, 8, 5, 3, 6, 6, 6, 9, 5, 5, 1, 5, 3, 9, 9, 2, 8, 3, 8, 9, 6, 4, 6, 4, 1, 1, 7, 2]
DEPTH = 4


def lmr_search():
    counter = [0]

    def negamax(index, depth, alpha, beta):
        counter[0] += 1
        node_depth = DEPTH - depth
        if depth == 0:
            # 手番側から見たスコアに変換
            return (1 if node_depth % 2 == 0 else -1) * NODE_EVAL[index]
        best = -99
        for move in range(2):
            child = 2 * index + 1 + move
            if move > 0 and depth >= 2:
                # まず深さを減らしたゼロウィンドウ探索で確かめる
                value = -negamax(child, depth - 2, -alpha - 1, -alpha)
                if value > alpha:
                    # 見込みがあれば通常深さで再探索
                    value = -negamax(child, depth - 1, -beta, -alpha)
            else:
                value = -negamax(child, depth - 1, -beta, -alpha)
            best = max(best, value)
            alpha = max(alpha, value)
            if alpha >= beta:
                break
        return best

    value = negamax(0, DEPTH, -99, 99)
    return value, counter[0]
```

```typescript
const NODE_EVAL = [6, 7, 4, 6, 8, 5, 3, 6, 6, 6, 9, 5, 5, 1, 5, 3, 9, 9, 2, 8, 3, 8, 9, 6, 4, 6, 4, 1, 1, 7, 2];
const DEPTH = 4;

function lmrSearch(): { value: number; nodes: number } {
  const counter = { nodes: 0 };

  function negamax(
    index: number,
    depth: number,
    alpha: number,
    beta: number,
  ): number {
    counter.nodes += 1;
    const nodeDepth = DEPTH - depth;
    if (depth === 0) {
      // 手番側から見たスコアに変換
      return (nodeDepth % 2 === 0 ? 1 : -1) * NODE_EVAL[index];
    }
    let best = -99;
    for (let move = 0; move < 2; move += 1) {
      const child = 2 * index + 1 + move;
      let value: number;
      if (move > 0 && depth >= 2) {
        // まず深さを減らしたゼロウィンドウ探索で確かめる
        value = -negamax(child, depth - 2, -alpha - 1, -alpha);
        if (value > alpha) {
          // 見込みがあれば通常深さで再探索
          value = -negamax(child, depth - 1, -beta, -alpha);
        }
      } else {
        value = -negamax(child, depth - 1, -beta, -alpha);
      }
      best = Math.max(best, value);
      alpha = Math.max(alpha, value);
      if (alpha >= beta) break;
    }
    return best;
  }

  const value = negamax(0, DEPTH, -99, 99);
  return { value, nodes: counter.nodes };
}
```

```cpp
#include <algorithm>
#include <array>
#include <functional>

constexpr std::array<int, 31> NODE_EVAL = {6, 7, 4, 6, 8, 5, 3, 6, 6, 6, 9, 5, 5, 1, 5, 3, 9, 9, 2, 8, 3, 8, 9, 6, 4, 6, 4, 1, 1, 7, 2};
constexpr int DEPTH = 4;

struct LmrResult {
    int value;
    int nodes;
};

LmrResult lmrSearch() {
    int counter = 0;
    std::function<int(int, int, int, int)> negamax =
        [&](int index, int depth, int alpha, int beta) -> int {
        counter += 1;
        int nodeDepth = DEPTH - depth;
        if (depth == 0) {
            // 手番側から見たスコアに変換
            return (nodeDepth % 2 == 0 ? 1 : -1) * NODE_EVAL[index];
        }
        int best = -99;
        for (int move = 0; move < 2; ++move) {
            int child = 2 * index + 1 + move;
            int value;
            if (move > 0 && depth >= 2) {
                // まず深さを減らしたゼロウィンドウ探索で確かめる
                value = -negamax(child, depth - 2, -alpha - 1, -alpha);
                if (value > alpha) {
                    // 見込みがあれば通常深さで再探索
                    value = -negamax(child, depth - 1, -beta, -alpha);
                }
            } else {
                value = -negamax(child, depth - 1, -beta, -alpha);
            }
            best = std::max(best, value);
            alpha = std::max(alpha, value);
            if (alpha >= beta) break;
        }
        return best;
    };
    int value = negamax(0, DEPTH, -99, 99);
    return {value, counter};
}
```

```rust
const NODE_EVAL: [i32; 31] = [6, 7, 4, 6, 8, 5, 3, 6, 6, 6, 9, 5, 5, 1, 5, 3, 9, 9, 2, 8, 3, 8, 9, 6, 4, 6, 4, 1, 1, 7, 2];
const DEPTH: usize = 4;

fn lmr_search() -> (i32, i32) {
    fn negamax(
        index: usize,
        depth: usize,
        mut alpha: i32,
        beta: i32,
        counter: &mut i32,
    ) -> i32 {
        *counter += 1;
        let node_depth = DEPTH - depth;
        if depth == 0 {
            // 手番側から見たスコアに変換
            return if node_depth % 2 == 0 {
                NODE_EVAL[index]
            } else {
                -NODE_EVAL[index]
            };
        }
        let mut best = -99;
        for mv in 0..2 {
            let child = 2 * index + 1 + mv;
            let mut value;
            if mv > 0 && depth >= 2 {
                // まず深さを減らしたゼロウィンドウ探索で確かめる
                value = -negamax(child, depth - 2, -alpha - 1, -alpha, counter);
                if value > alpha {
                    // 見込みがあれば通常深さで再探索
                    value = -negamax(child, depth - 1, -beta, -alpha, counter);
                }
            } else {
                value = -negamax(child, depth - 1, -beta, -alpha, counter);
            }
            best = best.max(value);
            alpha = alpha.max(value);
            if alpha >= beta {
                break;
            }
        }
        best
    }

    let mut counter = 0;
    let value = negamax(0, DEPTH, -99, 99, &mut counter);
    (value, counter)
}
```

```csharp
using System;


static class LateMoveReduction
{
    private static readonly int[] NodeEval = { 6, 7, 4, 6, 8, 5, 3, 6, 6, 6, 9, 5, 5, 1, 5, 3, 9, 9, 2, 8, 3, 8, 9, 6, 4, 6, 4, 1, 1, 7, 2 };
    private const int Depth = 4;
    private static int counter;

    private static int Negamax(int index, int depth, int alpha, int beta)
    {
        counter++;
        int nodeDepth = Depth - depth;
        if (depth == 0)
        {
            // 手番側から見たスコアに変換
            return (nodeDepth % 2 == 0 ? 1 : -1) * NodeEval[index];
        }
        int best = -99;
        for (int move = 0; move < 2; move++)
        {
            int child = 2 * index + 1 + move;
            int value;
            if (move > 0 && depth >= 2)
            {
                // まず深さを減らしたゼロウィンドウ探索で確かめる
                value = -Negamax(child, depth - 2, -alpha - 1, -alpha);
                if (value > alpha)
                {
                    // 見込みがあれば通常深さで再探索
                    value = -Negamax(child, depth - 1, -beta, -alpha);
                }
            }
            else
            {
                value = -Negamax(child, depth - 1, -beta, -alpha);
            }
            best = Math.Max(best, value);
            alpha = Math.Max(alpha, value);
            if (alpha >= beta) break;
        }
        return best;
    }

    public static void Search(out int value, out int nodes)
    {
        counter = 0;
        value = Negamax(0, Depth, -99, 99);
        nodes = counter;
    }
}
```
