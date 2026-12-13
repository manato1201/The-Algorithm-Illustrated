---
name: Killerヒューリスティック
category: ゲーム
subcategory: ゲームAI・意思決定
complexity: αβ探索の手の順序付け(枝刈り効率の改善)
summary: 同じ深さで枝刈りを起こした手を記録し、兄弟局面で最初に試す。良い手を先に読むことでαβ探索を速くする。
---

## 概要

アルファベータ探索の効率は手の順序に大きく依存し、良い手を先に読むほど枝刈りが効く。しかし全ての手の良さを事前に知ることはできない。Killerヒューリスティックは「同じ深さの別の局面で枝刈りを起こした手は、ここでも強い可能性が高い」という経験則を使い、その手(killer手)を記録して次から最初に試す。実装が軽く、チェスエンジンで古くから使われる順序付け手法である。

## 仕組み

1. 深さごとにkiller手を1〜2個記録する表を持つ
2. ある局面で手の順序を決めるとき、その深さのkiller手が合法手にあれば最初に試す
3. 探索中に枝刈り(βカットなど)が起きたら、枝刈りを起こした手をkiller手として記録する。最後の手でα>=βになった場合は実際に省けた手はないが、強い手として記録すること自体は兄弟局面の順序付けに役立つ場合がある
4. 駒を取る手など、もともと強いと分かっている手は別枠で先に試すのが一般的で、killer手は「静かな手」の順序付けに使う

記録は深さ単位であり、局面そのものには依存しないため、置換表よりはるかに小さな表で済む。

## 特性・トレードオフ

- **効果**: 良い手の順序付けにより、同じ深さでも読むノード数が減る。効果の大きさは局面と他の順序付けとの組み合わせに依存する
- **コスト**: 深さ分の小さな表と、順序付け時の照合だけ。ほぼ無償に近い
- **弱点**: 記録した手がその局面で合法でない、あるいは弱いこともある。単独では効果が限られ、履歴ヒューリスティック等と併用される
- **使いどころ**: αβ探索を使うゲームエンジンの手の順序付け

## 使うときの注意

killer手は「同じ深さ(同じ手番)」で共有するのが要点で、深さを区別せずに記録すると手番の色が逆転して意味が変わる。下の実装は駒を取る手と静かな手の区別を持たない簡易版である。

## 実装例

深さ4・分岐2のゲーム木(真の値3)をkiller手の順序付け付きで探索する例。葉の訪問は11回で、順序付けなしの13回より少なくなる。

```python
LEAVES = [3, 9, 9, 2, 8, 3, 8, 9, 6, 4, 6, 4, 1, 1, 7, 2]
DEPTH = 4


def alpha_beta(index, depth, alpha, beta, counter):
    # 偶数深さが最大化、奇数深さが最小化
    if depth == DEPTH:
        counter[0] += 1
        return LEAVES[index - 15]
    if depth % 2 == 0:
        value = -99
        for move in range(2):
            value = max(value, alpha_beta(2 * index + 1 + move,
                                          depth + 1, alpha, beta, counter))
            alpha = max(alpha, value)
            if alpha >= beta:
                break
        return value
    value = 99
    for move in range(2):
        value = min(value, alpha_beta(2 * index + 1 + move,
                                      depth + 1, alpha, beta, counter))
        beta = min(beta, value)
        if alpha >= beta:
            break
    return value


def killer_search():
    killers = [-1] * DEPTH
    counter = [0]

    def search(index, depth, alpha, beta):
        if depth == DEPTH:
            counter[0] += 1
            return LEAVES[index - 15]
        order = [0, 1]
        if killers[depth] >= 0:
            order = [killers[depth], 1 - killers[depth]]
        if depth % 2 == 0:
            value = -99
            for move in order:
                value = max(value, search(2 * index + 1 + move,
                                          depth + 1, alpha, beta))
                alpha = max(alpha, value)
                if alpha >= beta:
                    killers[depth] = move  # 枝刈りを起こした手を記録
                    break
            return value
        value = 99
        for move in order:
            value = min(value, search(2 * index + 1 + move,
                                      depth + 1, alpha, beta))
            beta = min(beta, value)
            if alpha >= beta:
                killers[depth] = move
                break
        return value

    value = search(0, 0, -99, 99)
    return value, counter[0], killers
```

```typescript
const LEAVES = [3, 9, 9, 2, 8, 3, 8, 9, 6, 4, 6, 4, 1, 1, 7, 2];
const DEPTH = 4;

function alphaBeta(
  index: number,
  depth: number,
  alpha: number,
  beta: number,
  counter: { leaves: number },
): number {
  // 偶数深さが最大化、奇数深さが最小化
  if (depth === DEPTH) {
    counter.leaves += 1;
    return LEAVES[index - 15];
  }
  if (depth % 2 === 0) {
    let value = -99;
    for (let move = 0; move < 2; move += 1) {
      value = Math.max(
        value,
        alphaBeta(2 * index + 1 + move, depth + 1, alpha, beta, counter),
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
      alphaBeta(2 * index + 1 + move, depth + 1, alpha, beta, counter),
    );
    beta = Math.min(beta, value);
    if (alpha >= beta) break;
  }
  return value;
}

function killerSearch(): { value: number; leaves: number; killers: number[] } {
  const killers = new Array<number>(DEPTH).fill(-1);
  const counter = { leaves: 0 };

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
    const order =
      killers[depth] >= 0 ? [killers[depth], 1 - killers[depth]] : [0, 1];
    if (depth % 2 === 0) {
      let value = -99;
      for (const move of order) {
        value = Math.max(
          value,
          search(2 * index + 1 + move, depth + 1, alpha, beta),
        );
        alpha = Math.max(alpha, value);
        if (alpha >= beta) {
          killers[depth] = move; // 枝刈りを起こした手を記録
          break;
        }
      }
      return value;
    }
    let value = 99;
    for (const move of order) {
      value = Math.min(
        value,
        search(2 * index + 1 + move, depth + 1, alpha, beta),
      );
      beta = Math.min(beta, value);
      if (alpha >= beta) {
        killers[depth] = move;
        break;
      }
    }
    return value;
  }

  const value = search(0, 0, -99, 99);
  return { value, leaves: counter.leaves, killers };
}
```

```cpp
#include <algorithm>
#include <array>

constexpr std::array<int, 16> LEAVES = {
    3, 9, 9, 2, 8, 3, 8, 9, 6, 4, 6, 4, 1, 1, 7, 2};
constexpr int DEPTH = 4;

// 偶数深さが最大化、奇数深さが最小化
int alphaBeta(int index, int depth, int alpha, int beta, int& counter) {
    if (depth == DEPTH) {
        counter += 1;
        return LEAVES[index - 15];
    }
    if (depth % 2 == 0) {
        int value = -99;
        for (int move = 0; move < 2; ++move) {
            value = std::max(value, alphaBeta(2 * index + 1 + move,
                                              depth + 1, alpha, beta,
                                              counter));
            alpha = std::max(alpha, value);
            if (alpha >= beta) break;
        }
        return value;
    }
    int value = 99;
    for (int move = 0; move < 2; ++move) {
        value = std::min(value, alphaBeta(2 * index + 1 + move,
                                          depth + 1, alpha, beta, counter));
        beta = std::min(beta, value);
        if (alpha >= beta) break;
    }
    return value;
}

#include <functional>
#include <vector>

struct KillerResult {
    int value;
    int leaves;
    std::vector<int> killers;
};

KillerResult killerSearch() {
    std::vector<int> killers(DEPTH, -1);
    int counter = 0;
    std::function<int(int, int, int, int)> search =
        [&](int index, int depth, int alpha, int beta) -> int {
        if (depth == DEPTH) {
            counter += 1;
            return LEAVES[index - 15];
        }
        std::vector<int> order = {0, 1};
        if (killers[depth] >= 0)
            order = {killers[depth], 1 - killers[depth]};
        if (depth % 2 == 0) {
            int value = -99;
            for (int move : order) {
                value = std::max(value, search(2 * index + 1 + move,
                                               depth + 1, alpha, beta));
                alpha = std::max(alpha, value);
                if (alpha >= beta) {
                    killers[depth] = move;  // 枝刈りを起こした手を記録
                    break;
                }
            }
            return value;
        }
        int value = 99;
        for (int move : order) {
            value = std::min(value, search(2 * index + 1 + move,
                                           depth + 1, alpha, beta));
            beta = std::min(beta, value);
            if (alpha >= beta) {
                killers[depth] = move;
                break;
            }
        }
        return value;
    };
    int value = search(0, 0, -99, 99);
    return {value, counter, killers};
}
```

```rust
const LEAVES: [i32; 16] = [3, 9, 9, 2, 8, 3, 8, 9, 6, 4, 6, 4, 1, 1, 7, 2];
const DEPTH: usize = 4;

// 偶数深さが最大化、奇数深さが最小化
fn alpha_beta(
    index: usize,
    depth: usize,
    mut alpha: i32,
    mut beta: i32,
    counter: &mut i32,
) -> i32 {
    if depth == DEPTH {
        *counter += 1;
        return LEAVES[index - 15];
    }
    if depth % 2 == 0 {
        let mut value = -99;
        for mv in 0..2 {
            value = value.max(alpha_beta(
                2 * index + 1 + mv,
                depth + 1,
                alpha,
                beta,
                counter,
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
            value = value.min(alpha_beta(
                2 * index + 1 + mv,
                depth + 1,
                alpha,
                beta,
                counter,
            ));
            beta = beta.min(value);
            if alpha >= beta {
                break;
            }
        }
        value
    }
}

fn killer_search() -> (i32, i32, Vec<i32>) {
    fn search(
        index: usize,
        depth: usize,
        mut alpha: i32,
        mut beta: i32,
        killers: &mut [i32],
        counter: &mut i32,
    ) -> i32 {
        if depth == DEPTH {
            *counter += 1;
            return LEAVES[index - 15];
        }
        let order = if killers[depth] >= 0 {
            [killers[depth] as usize, 1 - killers[depth] as usize]
        } else {
            [0, 1]
        };
        if depth % 2 == 0 {
            let mut value = -99;
            for mv in order {
                value = value.max(search(
                    2 * index + 1 + mv,
                    depth + 1,
                    alpha,
                    beta,
                    killers,
                    counter,
                ));
                alpha = alpha.max(value);
                if alpha >= beta {
                    killers[depth] = mv as i32; // 枝刈りを起こした手を記録
                    break;
                }
            }
            value
        } else {
            let mut value = 99;
            for mv in order {
                value = value.min(search(
                    2 * index + 1 + mv,
                    depth + 1,
                    alpha,
                    beta,
                    killers,
                    counter,
                ));
                beta = beta.min(value);
                if alpha >= beta {
                    killers[depth] = mv as i32;
                    break;
                }
            }
            value
        }
    }

    let mut killers = vec![-1; DEPTH];
    let mut counter = 0;
    let value = search(0, 0, -99, 99, &mut killers, &mut counter);
    (value, counter, killers)
}
```

```csharp
using System;

static class GameTree
{
    public static readonly int[] Leaves =
        { 3, 9, 9, 2, 8, 3, 8, 9, 6, 4, 6, 4, 1, 1, 7, 2 };
    public const int Depth = 4;

    // 偶数深さが最大化、奇数深さが最小化
    public static int AlphaBeta(int index, int depth, int alpha, int beta,
                                ref int counter)
    {
        if (depth == Depth)
        {
            counter++;
            return Leaves[index - 15];
        }
        if (depth % 2 == 0)
        {
            int value = -99;
            for (int move = 0; move < 2; move++)
            {
                value = Math.Max(value, AlphaBeta(2 * index + 1 + move,
                                                  depth + 1, alpha, beta,
                                                  ref counter));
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
                value = Math.Min(value, AlphaBeta(2 * index + 1 + move,
                                                  depth + 1, alpha, beta,
                                                  ref counter));
                beta = Math.Min(beta, value);
                if (alpha >= beta) break;
            }
            return value;
        }
    }
}

static class KillerHeuristicSearch
{
    private static int[] killers;
    private static int counter;

    private static int Search(int index, int depth, int alpha, int beta)
    {
        if (depth == GameTree.Depth)
        {
            counter++;
            return GameTree.Leaves[index - 15];
        }
        int[] order = killers[depth] >= 0
            ? new[] { killers[depth], 1 - killers[depth] }
            : new[] { 0, 1 };
        if (depth % 2 == 0)
        {
            int value = -99;
            foreach (int move in order)
            {
                value = Math.Max(value, Search(2 * index + 1 + move,
                                               depth + 1, alpha, beta));
                alpha = Math.Max(alpha, value);
                if (alpha >= beta)
                {
                    killers[depth] = move; // 枝刈りを起こした手を記録
                    break;
                }
            }
            return value;
        }
        else
        {
            int value = 99;
            foreach (int move in order)
            {
                value = Math.Min(value, Search(2 * index + 1 + move,
                                               depth + 1, alpha, beta));
                beta = Math.Min(beta, value);
                if (alpha >= beta)
                {
                    killers[depth] = move;
                    break;
                }
            }
            return value;
        }
    }

    public static void SearchAll(out int value, out int leaves,
                                 out int[] killerMoves)
    {
        killers = new int[GameTree.Depth];
        for (int i = 0; i < killers.Length; i++) killers[i] = -1;
        counter = 0;
        value = Search(0, 0, -99, 99);
        leaves = counter;
        killerMoves = killers;
    }
}
```
