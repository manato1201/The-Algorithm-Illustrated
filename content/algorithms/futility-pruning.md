---
name: Futility Pruning
category: ゲーム
subcategory: ゲームAI・意思決定
complexity: αβ探索の近似的枝刈り(末端付近)
summary: 静的評価+マージンがα以下なら、その手はαを超えようがないとして末端付近で読みを打ち切る近似枝刈り。
---

## 概要

探索の末端付近では、静的評価がすでに大きく負けている手が、残り1手で逆転することはまずない。Futility Pruningは「静的評価にマージンを足してもαに届かない手は、読んでもαを超えない」と判断して枝刈りする。正確さを一部犠牲にする近似手法だが、末端のノード数を大きく減らせるため、ゲームエンジンで広く使われる。

## 仕組み

残り深さが小さい局面(典型例では1)で判定する。

1. 現在の静的評価evalとマージンを比べ、eval + マージン <= α なら、その局面の子を読まずに打ち切る(返す値はαとする流儀や、eval+マージンとするfail-softな流儀がある)
2. マージンは残り深さに応じて大きくするのが一般的で、深いほど慎重になる
3. 王手を受けている局面や、駒を取る手など評価が急変しうる手は対象から外す

「1手で評価がマージン以上に改善することはない」という前提に立つため、前提が崩れる局面では最善手を見落としうる。

## 特性・トレードオフ

- **速度**: 末端付近のノードをまとめて刈れるため、探索全体が速くなる
- **正確さ**: 近似手法であり、評価が大きく外れる局面では正しい手を捨てる危険がある
- **調整**: マージンの大きさが速度と正確さのバランスを決める。評価関数のスケールに依存する
- **使いどころ**: αβ探索ベースのゲームエンジンの末端処理

## 使うときの注意

マージンを大きくしすぎると枝刈りが効かず、小さすぎると最善手を見落とす。王手中など評価が不安定な局面では無効化するのが定石である。

## 実装例

深さ4・分岐2のゲーム木(真の値3、内部ノードの静的評価は子の平均を切り上げた値)で、マージン2のFutility Pruningを行う例。ノード13が刈られ、葉の訪問は12回になる(実装例は最小化ノードである深さ3でのみ判定する簡易版)。

```python
LEAVES = [3, 9, 9, 2, 8, 3, 8, 9, 6, 4, 6, 4, 1, 1, 7, 2]
NODE_EVAL = [6, 7, 4, 6, 8, 5, 3, 6, 6, 6, 9, 5, 5, 1, 5, 3, 9, 9, 2, 8, 3, 8, 9, 6, 4, 6, 4, 1, 1, 7, 2]
DEPTH = 4
MARGIN = 2


def futility_search():
    counter = [0]
    pruned = []

    def search(index, depth, alpha, beta):
        if depth == DEPTH:
            counter[0] += 1
            return LEAVES[index - 15]
        if depth == DEPTH - 1 and NODE_EVAL[index] + MARGIN <= alpha:
            # 静的評価+マージンがα以下なら子を読まない
            pruned.append(index)
            return alpha
        if depth % 2 == 0:
            value = -99
            for move in range(2):
                value = max(value, search(2 * index + 1 + move,
                                          depth + 1, alpha, beta))
                alpha = max(alpha, value)
                if alpha >= beta:
                    break
            return value
        value = 99
        for move in range(2):
            value = min(value, search(2 * index + 1 + move,
                                      depth + 1, alpha, beta))
            beta = min(beta, value)
            if alpha >= beta:
                break
        return value

    value = search(0, 0, -99, 99)
    return value, counter[0], pruned
```

```typescript
const LEAVES = [3, 9, 9, 2, 8, 3, 8, 9, 6, 4, 6, 4, 1, 1, 7, 2];
const NODE_EVAL = [6, 7, 4, 6, 8, 5, 3, 6, 6, 6, 9, 5, 5, 1, 5, 3, 9, 9, 2, 8, 3, 8, 9, 6, 4, 6, 4, 1, 1, 7, 2];
const DEPTH = 4;
const MARGIN = 2;

function futilitySearch(): { value: number; leaves: number; pruned: number[] } {
  const counter = { leaves: 0 };
  const pruned: number[] = [];

  function search(
    index: number,
    depth: number,
    alpha: number,
    beta: number,
  ): number {
    if (depth === DEPTH) {
      counter.leaves += 1;
      return LEAVES[index - 15];
    }
    if (depth === DEPTH - 1 && NODE_EVAL[index] + MARGIN <= alpha) {
      // 静的評価+マージンがα以下なら子を読まない
      pruned.push(index);
      return alpha;
    }
    if (depth % 2 === 0) {
      let value = -99;
      for (let move = 0; move < 2; move += 1) {
        value = Math.max(
          value,
          search(2 * index + 1 + move, depth + 1, alpha, beta),
        );
        alpha = Math.max(alpha, value);
        if (alpha >= beta) break;
      }
      return value;
    }
    let value = 99;
    for (let move = 0; move < 2; move += 1) {
      value = Math.min(
        value,
        search(2 * index + 1 + move, depth + 1, alpha, beta),
      );
      beta = Math.min(beta, value);
      if (alpha >= beta) break;
    }
    return value;
  }

  const value = search(0, 0, -99, 99);
  return { value, leaves: counter.leaves, pruned };
}
```

```cpp
#include <algorithm>
#include <array>
#include <functional>
#include <vector>

constexpr std::array<int, 16> LEAVES = {
    3, 9, 9, 2, 8, 3, 8, 9, 6, 4, 6, 4, 1, 1, 7, 2};
constexpr std::array<int, 31> NODE_EVAL = {6, 7, 4, 6, 8, 5, 3, 6, 6, 6, 9, 5, 5, 1, 5, 3, 9, 9, 2, 8, 3, 8, 9, 6, 4, 6, 4, 1, 1, 7, 2};
constexpr int DEPTH = 4;
constexpr int MARGIN = 2;

struct FutilityResult {
    int value;
    int leaves;
    std::vector<int> pruned;
};

FutilityResult futilitySearch() {
    int counter = 0;
    std::vector<int> pruned;
    std::function<int(int, int, int, int)> search =
        [&](int index, int depth, int alpha, int beta) -> int {
        if (depth == DEPTH) {
            counter += 1;
            return LEAVES[index - 15];
        }
        if (depth == DEPTH - 1 && NODE_EVAL[index] + MARGIN <= alpha) {
            // 静的評価+マージンがα以下なら子を読まない
            pruned.push_back(index);
            return alpha;
        }
        if (depth % 2 == 0) {
            int value = -99;
            for (int move = 0; move < 2; ++move) {
                value = std::max(value, search(2 * index + 1 + move,
                                               depth + 1, alpha, beta));
                alpha = std::max(alpha, value);
                if (alpha >= beta) break;
            }
            return value;
        }
        int value = 99;
        for (int move = 0; move < 2; ++move) {
            value = std::min(value, search(2 * index + 1 + move,
                                           depth + 1, alpha, beta));
            beta = std::min(beta, value);
            if (alpha >= beta) break;
        }
        return value;
    };
    int value = search(0, 0, -99, 99);
    return {value, counter, pruned};
}
```

```rust
const LEAVES: [i32; 16] = [3, 9, 9, 2, 8, 3, 8, 9, 6, 4, 6, 4, 1, 1, 7, 2];
const NODE_EVAL: [i32; 31] = [6, 7, 4, 6, 8, 5, 3, 6, 6, 6, 9, 5, 5, 1, 5, 3, 9, 9, 2, 8, 3, 8, 9, 6, 4, 6, 4, 1, 1, 7, 2];
const DEPTH: usize = 4;
const MARGIN: i32 = 2;

fn futility_search() -> (i32, i32, Vec<usize>) {
    fn search(
        index: usize,
        depth: usize,
        mut alpha: i32,
        mut beta: i32,
        counter: &mut i32,
        pruned: &mut Vec<usize>,
    ) -> i32 {
        if depth == DEPTH {
            *counter += 1;
            return LEAVES[index - 15];
        }
        if depth == DEPTH - 1 && NODE_EVAL[index] + MARGIN <= alpha {
            // 静的評価+マージンがα以下なら子を読まない
            pruned.push(index);
            return alpha;
        }
        if depth % 2 == 0 {
            let mut value = -99;
            for mv in 0..2 {
                value = value.max(search(
                    2 * index + 1 + mv,
                    depth + 1,
                    alpha,
                    beta,
                    counter,
                    pruned,
                ));
                alpha = alpha.max(value);
                if alpha >= beta {
                    break;
                }
            }
            value
        } else {
            let mut value = 99;
            for mv in 0..2 {
                value = value.min(search(
                    2 * index + 1 + mv,
                    depth + 1,
                    alpha,
                    beta,
                    counter,
                    pruned,
                ));
                beta = beta.min(value);
                if alpha >= beta {
                    break;
                }
            }
            value
        }
    }

    let mut counter = 0;
    let mut pruned = Vec::new();
    let value = search(0, 0, -99, 99, &mut counter, &mut pruned);
    (value, counter, pruned)
}
```

```csharp
using System;
using System.Collections.Generic;


static class FutilityPruning
{
    private static readonly int[] Leaves =
        { 3, 9, 9, 2, 8, 3, 8, 9, 6, 4, 6, 4, 1, 1, 7, 2 };
    private static readonly int[] NodeEval = { 6, 7, 4, 6, 8, 5, 3, 6, 6, 6, 9, 5, 5, 1, 5, 3, 9, 9, 2, 8, 3, 8, 9, 6, 4, 6, 4, 1, 1, 7, 2 };
    private const int Depth = 4;
    private const int Margin = 2;
    private static int counter;
    private static List<int> pruned;

    private static int Search(int index, int depth, int alpha, int beta)
    {
        if (depth == Depth)
        {
            counter++;
            return Leaves[index - 15];
        }
        if (depth == Depth - 1 && NodeEval[index] + Margin <= alpha)
        {
            // 静的評価+マージンがα以下なら子を読まない
            pruned.Add(index);
            return alpha;
        }
        if (depth % 2 == 0)
        {
            int value = -99;
            for (int move = 0; move < 2; move++)
            {
                value = Math.Max(value, Search(2 * index + 1 + move,
                                               depth + 1, alpha, beta));
                alpha = Math.Max(alpha, value);
                if (alpha >= beta) break;
            }
            return value;
        }
        else
        {
            int value = 99;
            for (int move = 0; move < 2; move++)
            {
                value = Math.Min(value, Search(2 * index + 1 + move,
                                               depth + 1, alpha, beta));
                beta = Math.Min(beta, value);
                if (alpha >= beta) break;
            }
            return value;
        }
    }

    public static void SearchAll(out int value, out int leaves,
                                 out List<int> prunedNodes)
    {
        counter = 0;
        pruned = new List<int>();
        value = Search(0, 0, -99, 99);
        leaves = counter;
        prunedNodes = pruned;
    }
}
```
