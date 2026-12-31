---
name: N グラムによる相手の手の予測
category: ゲーム
subcategory: ゲームAI・意思決定
complexity: "1 手が O(1)"
summary: 直前の 2 手のあとに何が続いたかを数えておき、くせを読んで次の手を当てる。
---

## 概要

人は、でたらめに手を出しているつもりでも、必ずくせが出る。1950 年代、シャノンたちは、直前の結果だけを覚える小さな機械が、人とのじゃんけんのような遊びに勝ち続けることを示した。格闘ゲームの「こちらの動きを読む敵」も、数を数えるだけで作れる。

## 仕組み

1. 直前の 2 手を手がかりにして、表の行を選ぶ
2. その行で最も多かった手を、次の手と予想する
3. 実際の手を見て、表の数を 1 増やす

## 特性・トレードオフ

- **計算量**: 表を引くだけ
- **調整**: 直前の 3 手、2 手、1 手の表を合わせると、覚えの早さと正確さが両立する

## 実装例

`predictMoves([0,1,2,0,1,1,0,1,2,0,1,2,0,1,1,0,1,2])` の結果は `10`(図と同じ入力)。

```python
def predict_moves(moves: list[int]) -> int:
    count = [[0] * 3 for _ in range(9)]
    hit = 0
    for i in range(2, len(moves)):
        row = moves[i - 2] * 3 + moves[i - 1]
        guess = 0
        for k in range(1, 3):
            if count[row][k] > count[row][guess]:
                guess = k
        good = guess == moves[i]
        if good:
            hit += 1
        count[row][moves[i]] += 1
    return hit
```

```typescript
function predictMoves(moves: number[]): number {
  const count = Array.from({ length: 9 }, () => Array<number>(3).fill(0));
  let hit = 0;
  for (let i = 2; i < moves.length; i++) {
    const row = moves[i - 2] * 3 + moves[i - 1];
    let guess = 0;
    for (let k = 1; k < 3; k++) {
      if (count[row][k] > count[row][guess]) {
        guess = k;
      }
    }
    const good = guess === moves[i];
    if (good) {
      hit++;
    }
    count[row][moves[i]]++;
  }
  return hit;
}
```

```cpp
#include <vector>

int predictMoves(const std::vector<int>& moves) {
    std::vector<std::vector<int>> count(9, std::vector<int>(3, 0));
    int hit = 0;
    for (int i = 2; i < (int)moves.size(); i++) {
        int row = moves[i - 2] * 3 + moves[i - 1];
        int guess = 0;
        for (int k = 1; k < 3; k++) {
            if (count[row][k] > count[row][guess]) {
                guess = k;
            }
        }
        bool good = guess == moves[i];
        if (good) {
            hit++;
        }
        count[row][moves[i]]++;
    }
    return hit;
}
```

```rust
fn predict_moves(moves: &[i32]) -> i32 {
    let mut count = vec![vec![0; 3]; 9];
    let mut hit: i32 = 0;
    for i in 2..moves.len() as i32 {
        let row = moves[(i - 2) as usize] * 3 + moves[(i - 1) as usize];
        let mut guess: i32 = 0;
        for k in 1..3 {
            if count[row as usize][k as usize] > count[row as usize][guess as usize] {
                guess = k;
            }
        }
        let good = guess == moves[i as usize];
        if good {
            hit += 1;
        }
        count[row as usize][moves[i as usize] as usize] += 1;
    }
    hit
}
```

```csharp
static int PredictMoves(List<int> moves)
{
    List<List<int>> count = Enumerable.Range(0, 9).Select(_ => Enumerable.Repeat(0, 3).ToList()).ToList();
    int hit = 0;
    for (int i = 2; i < moves.Count; i++)
    {
        int row = moves[i - 2] * 3 + moves[i - 1];
        int guess = 0;
        for (int k = 1; k < 3; k++)
        {
            if (count[row][k] > count[row][guess])
            {
                guess = k;
            }
        }
        bool good = guess == moves[i];
        if (good)
        {
            hit++;
        }
        count[row][moves[i]]++;
    }
    return hit;
}
```
