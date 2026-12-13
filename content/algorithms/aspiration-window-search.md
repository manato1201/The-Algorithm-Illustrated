---
name: Aspiration Window探索
category: ゲーム
subcategory: ゲームAI・意思決定
complexity: 窓が当たれば1回のαβ探索、外れれば再探索
summary: 前回の探索値の周りの狭い窓でまず探索し、外れたら窓を広げて再探索する。反復深化の高速化手法。
---

## 概要

反復深化では、深さを1増やすごとに探索をやり直すが、真の値は前回の深さの値から大きくは変わらないことが多い。Aspiration Windowはこの性質を使い、前回値の周りの狭い窓(α, β)で探索する。窓が狭いほど枝刈りが効いて速くなる。値が窓の外に出たら(fail-low/fail-high)、窓を広げて再探索する。チェスエンジンで広く使われる定番の高速化である。

## 仕組み

1. 前回の探索値vと幅δから窓(v-δ, v+δ)を設定してαβ探索する
2. 結果が窓の中(αより大きくβより小さい)に入れば、それが真の値として確定する(近似的な枝刈りを使っていない場合)
3. 結果がα以下ならfail-low、β以上ならfail-highとして、窓をその方向へ広げて再探索する
4. 広げ方はδを倍にしていくなど、数回で収束するよう調整する

窓の幅は評価値のスケールに合わせて選ぶ。狭すぎると再探索が増え、広すぎると高速化の効果が薄れる。

## 特性・トレードオフ

- **速度**: 窓が当たれば通常のαβ探索より速く、反復深化全体の効率が上がる
- **弱点**: 値が急変する局面では再探索のコストがかさむ。幅の調整が評価関数のスケールに依存する
- **実装**: αβ探索を窓付きで呼ぶだけの短い制御で済む
- **使いどころ**: 反復深化を使うゲームエンジン全般

## 使うときの注意

fail-low/fail-highの境界条件(結果がαやβと等しい場合)の扱いを間違えると、窓が広がらず無限ループになる。再探索では必ず窓が真に広がることを保証すること。下の実装はfail-softなαβ探索を前提に、結果がα以下なら下限を、β以上なら上限を広げる。

## 実装例

深さ4・分岐2のゲーム木(真の値3)を、前回値2・幅1の窓(1, 3)から探索する例。fail-highで窓を広げ、2回目の探索で値3に確定する。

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


def aspiration_search(guess, delta):
    alpha = guess - delta
    beta = guess + delta
    counter = [0]
    searches = 0
    while True:
        value = alpha_beta(0, 0, alpha, beta, counter)
        searches += 1
        if value <= alpha:  # fail-low: 下限を広げる
            alpha -= delta
            delta *= 2
        elif value >= beta:  # fail-high: 上限を広げる
            beta += delta
            delta *= 2
        else:
            return value, searches, counter[0]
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

function aspirationSearch(
  guess: number,
  delta: number,
): { value: number; searches: number; leaves: number } {
  let alpha = guess - delta;
  let beta = guess + delta;
  let width = delta;
  const counter = { leaves: 0 };
  let searches = 0;
  for (;;) {
    const value = alphaBeta(0, 0, alpha, beta, counter);
    searches += 1;
    if (value <= alpha) {
      // fail-low: 下限を広げる
      alpha -= width;
      width *= 2;
    } else if (value >= beta) {
      // fail-high: 上限を広げる
      beta += width;
      width *= 2;
    } else {
      return { value, searches, leaves: counter.leaves };
    }
  }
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

struct AspirationResult {
    int value;
    int searches;
    int leaves;
};

AspirationResult aspirationSearch(int guess, int delta) {
    int alpha = guess - delta;
    int beta = guess + delta;
    int counter = 0;
    int searches = 0;
    while (true) {
        int value = alphaBeta(0, 0, alpha, beta, counter);
        searches += 1;
        if (value <= alpha) {  // fail-low: 下限を広げる
            alpha -= delta;
            delta *= 2;
        } else if (value >= beta) {  // fail-high: 上限を広げる
            beta += delta;
            delta *= 2;
        } else {
            return {value, searches, counter};
        }
    }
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

fn aspiration_search(guess: i32, delta: i32) -> (i32, i32, i32) {
    let mut alpha = guess - delta;
    let mut beta = guess + delta;
    let mut width = delta;
    let mut counter = 0;
    let mut searches = 0;
    loop {
        let value = alpha_beta(0, 0, alpha, beta, &mut counter);
        searches += 1;
        if value <= alpha {
            // fail-low: 下限を広げる
            alpha -= width;
            width *= 2;
        } else if value >= beta {
            // fail-high: 上限を広げる
            beta += width;
            width *= 2;
        } else {
            return (value, searches, counter);
        }
    }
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

static class AspirationWindowSearch
{
    public static void Search(int guess, int delta, out int value,
                              out int searches, out int leaves)
    {
        int alpha = guess - delta;
        int beta = guess + delta;
        leaves = 0;
        searches = 0;
        while (true)
        {
            value = GameTree.AlphaBeta(0, 0, alpha, beta, ref leaves);
            searches++;
            if (value <= alpha) // fail-low: 下限を広げる
            {
                alpha -= delta;
                delta *= 2;
            }
            else if (value >= beta) // fail-high: 上限を広げる
            {
                beta += delta;
                delta *= 2;
            }
            else
            {
                return;
            }
        }
    }
}
```
