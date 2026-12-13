---
name: MTD(f)探索
category: ゲーム
subcategory: ゲームAI・意思決定
complexity: ゼロウィンドウ探索の繰り返し(回数は推定値の近さに依存)
summary: α=β-1のゼロウィンドウ探索だけを繰り返し、真の値を上下から挟み込んで確定させるゲーム木探索(評価値が整数の場合)。
---

## 概要

アルファベータ探索は窓(α, β)が狭いほど枝刈りが効く。極限まで狭めたα=β-1の探索(ゼロウィンドウ探索)は「真の値はβ以上か未満か」という1bitの答えしか返さないが、その分速い。MTD(f)はこの1bitの答えを繰り返し集め、下限と上限を真の値へ挟み込んでいく。置換表と組み合わせることで、同じ局面の再探索を避けながら高速化できることが知られている。

## 仕組み

初期推定値f(前回の探索結果など)から始める。

1. βを決めてゼロウィンドウ探索(α=β-1)を行う
2. 結果がβ未満なら上限を結果に、β以上なら下限を結果に更新する
3. 下限と上限が一致したら、それが真の値である
4. 次のβは、現在の推定値が下限に等しいかどうかで切り替える

推定値が真の値に近いほど少ない回数で収束する。置換表に各局面の上下限を保存しておくと、繰り返し探索のコストが大きく下がる。

## 特性・トレードオフ

- **速度**: ゼロウィンドウ探索は枝刈りが強く効くため、1回あたりのノード数は通常のαβ探索より少なくなる傾向がある(常に速いとは限らない)
- **弱点**: 探索を複数回繰り返すため、置換表がないと総コストが通常のαβ探索を上回ることもある。推定値が外れていると回数が増える
- **実装**: αβ探索の部品をそのまま使え、制御は短いループで書ける
- **使いどころ**: 置換表を持つチェス等のゲームエンジン、反復深化と組み合わせる探索

## 使うときの注意

置換表なしで使うと、同じ部分木を何度も読み直して遅くなる場合がある。効果は置換表のヒット率に大きく依存する。下の実装は置換表を持たない簡易版で、評価値が整数であることと、fail-soft(窓の外の値をそのまま返す)なαβ探索を前提にしている。

## 実装例

深さ4・分岐2のゲーム木(葉16枚、真の値3)を初期推定1からMTD(f)で解く例。2回のゼロウィンドウ探索で値3に確定する。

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


def mtd_f(first_guess):
    lower = -99
    upper = 99
    guess = first_guess
    counter = [0]
    passes = 0
    while lower < upper:
        beta = guess + 1 if guess == lower else guess
        guess = alpha_beta(0, 0, beta - 1, beta, counter)
        passes += 1
        if guess < beta:
            upper = guess
        else:
            lower = guess
    return guess, passes, counter[0]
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

function mtdF(firstGuess: number): { value: number; passes: number; leaves: number } {
  let lower = -99;
  let upper = 99;
  let guess = firstGuess;
  const counter = { leaves: 0 };
  let passes = 0;
  while (lower < upper) {
    const beta = guess === lower ? guess + 1 : guess;
    guess = alphaBeta(0, 0, beta - 1, beta, counter);
    passes += 1;
    if (guess < beta) upper = guess;
    else lower = guess;
  }
  return { value: guess, passes, leaves: counter.leaves };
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

struct MtdResult {
    int value;
    int passes;
    int leaves;
};

MtdResult mtdF(int firstGuess) {
    int lower = -99;
    int upper = 99;
    int guess = firstGuess;
    int counter = 0;
    int passes = 0;
    while (lower < upper) {
        int beta = (guess == lower) ? guess + 1 : guess;
        guess = alphaBeta(0, 0, beta - 1, beta, counter);
        passes += 1;
        if (guess < beta) upper = guess;
        else lower = guess;
    }
    return {guess, passes, counter};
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

fn mtd_f(first_guess: i32) -> (i32, i32, i32) {
    let mut lower = -99;
    let mut upper = 99;
    let mut guess = first_guess;
    let mut counter = 0;
    let mut passes = 0;
    while lower < upper {
        let beta = if guess == lower { guess + 1 } else { guess };
        guess = alpha_beta(0, 0, beta - 1, beta, &mut counter);
        passes += 1;
        if guess < beta {
            upper = guess;
        } else {
            lower = guess;
        }
    }
    (guess, passes, counter)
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

static class MtdFSearch
{
    public static void Search(int firstGuess, out int value,
                              out int passes, out int leaves)
    {
        int lower = -99;
        int upper = 99;
        int guess = firstGuess;
        leaves = 0;
        passes = 0;
        while (lower < upper)
        {
            int beta = guess == lower ? guess + 1 : guess;
            guess = GameTree.AlphaBeta(0, 0, beta - 1, beta, ref leaves);
            passes++;
            if (guess < beta) upper = guess;
            else lower = guess;
        }
        value = guess;
    }
}
```
