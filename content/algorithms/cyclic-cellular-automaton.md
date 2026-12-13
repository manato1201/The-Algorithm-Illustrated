---
name: 巡回セルオートマトン
category: シミュレーション・群知能
subcategory: セルオートマトン
complexity: O(セル数)(1世代あたり)
summary: 状態が0から順に巡回するセルが、隣に次の状態を見つけたら進むだけの規則で、渦巻き波が自己組織化するセルオートマトン。
---

## 概要

化学反応や生物の模様では、興奮した領域が波として伝わり、渦を巻いて回り続けることがある。巡回セルオートマトンは、その最小模型として生まれた。各セルは `0, 1, ..., n-1` の状態を持ち、次に進めるのは「直後の状態」だけ。隣のセルがすでに次の状態に進んでいたら、自分もそれに追随する。たったこれだけの規則で、ランダムな初期配置から渦巻き波(スパイラル波)が自然に生まれ、回り続けることが多い(初期配置によっては波同士が消滅して渦が残らないこともある)。

## 仕組み

1. 格子の各セルに `0` から `n-1` の状態を置く(周期境界にすると端の効果が消える)
2. 各セルについて、近傍(ここでは8近傍)に自分の次の状態 `(s+1) mod n` のセルがあるか調べる
3. あれば自分も次の状態へ進み、なければそのまま。全セル同時に更新する
4. これを繰り返すと、同じ状態の領域が波面として移動し、波面の端点が渦の芯になって回転し続ける

状態数が多いほど波面は滑らかになり、少ないと粗い模様になる。近傍の取り方(4近傍か8近傍か)や「次の状態の隣が何個以上で進むか」というしきい値でも振る舞いが変わる。

## 特性・トレードオフ

- **計算量**: 1世代で全セルを1回ずつ見るだけなので `O(セル数)`。並列化も容易
- **持続する波**: 一度できた渦は外部からエネルギーを入れなくても回り続ける。興奮性媒体の波の本質を捉えている
- **状態数の効果**: 状態が2つだけだと市松模様が反転を繰り返すような振動になりやすく、渦巻き波にはある程度の状態数が要る。ただし初期配置によっては波同士が消滅して渦が残らないこともある
- **使いどころ**: 化学反応の波、心筋の興奮伝播、自己組織化の教材。模様生成の手続き型コンテンツにも使える

## 使うときの注意

- 同時更新が前提。セルを順番に書き換えると波の速度や形が変わってしまう
- 有限格子で境界を固定すると波が境界に吸収されて消えることがある。持続させたい場合は周期境界にする

## 実装例(8近傍・周期境界で1世代進める)

```python
def cyclic_step(grid: list[list[int]], states: int) -> list[list[int]]:
    rows, cols = len(grid), len(grid[0])
    nxt = [[0] * cols for _ in range(rows)]
    for r in range(rows):
        for c in range(cols):
            want = (grid[r][c] + 1) % states  # 次に進みたい状態
            hit = False
            for dr in (-1, 0, 1):
                for dc in (-1, 0, 1):
                    if dr == 0 and dc == 0:
                        continue
                    if grid[(r + dr) % rows][(c + dc) % cols] == want:
                        hit = True
            nxt[r][c] = want if hit else grid[r][c]
    return nxt
```

```typescript
function cyclicStep(grid: number[][], states: number): number[][] {
  const rows = grid.length;
  const cols = grid[0].length;
  const nxt: number[][] = Array.from({ length: rows }, () => new Array<number>(cols).fill(0));
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const want = (grid[r][c] + 1) % states; // 次に進みたい状態
      let hit = false;
      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          if (dr === 0 && dc === 0) continue;
          if (grid[(r + dr + rows) % rows][(c + dc + cols) % cols] === want) hit = true;
        }
      }
      nxt[r][c] = hit ? want : grid[r][c];
    }
  }
  return nxt;
}
```

```cpp
#include <vector>
using namespace std;

vector<vector<int>> cyclicStep(const vector<vector<int>>& grid, int states) {
    int rows = (int)grid.size(), cols = (int)grid[0].size();
    vector<vector<int>> nxt(rows, vector<int>(cols, 0));
    for (int r = 0; r < rows; r++) {
        for (int c = 0; c < cols; c++) {
            int want = (grid[r][c] + 1) % states;  // 次に進みたい状態
            bool hit = false;
            for (int dr = -1; dr <= 1; dr++) {
                for (int dc = -1; dc <= 1; dc++) {
                    if (dr == 0 && dc == 0) continue;
                    if (grid[(r + dr + rows) % rows][(c + dc + cols) % cols] == want) hit = true;
                }
            }
            nxt[r][c] = hit ? want : grid[r][c];
        }
    }
    return nxt;
}
```

```rust
fn cyclic_step(grid: &[Vec<i32>], states: i32) -> Vec<Vec<i32>> {
    let rows = grid.len() as i32;
    let cols = grid[0].len() as i32;
    let mut nxt = vec![vec![0; cols as usize]; rows as usize];
    for r in 0..rows {
        for c in 0..cols {
            let want = (grid[r as usize][c as usize] + 1) % states;
            let mut hit = false;
            for dr in -1..=1 {
                for dc in -1..=1 {
                    if dr == 0 && dc == 0 { continue; }
                    let nr = (r + dr + rows) % rows;
                    let nc = (c + dc + cols) % cols;
                    if grid[nr as usize][nc as usize] == want { hit = true; }
                }
            }
            nxt[r as usize][c as usize] = if hit { want } else { grid[r as usize][c as usize] };
        }
    }
    nxt
}
```

```csharp
using System;

static int[][] CyclicStep(int[][] grid, int states)
{
    int rows = grid.Length, cols = grid[0].Length;
    var nxt = new int[rows][];
    for (int r = 0; r < rows; r++)
    {
        nxt[r] = new int[cols];
        for (int c = 0; c < cols; c++)
        {
            int want = (grid[r][c] + 1) % states; // 次に進みたい状態
            bool hit = false;
            for (int dr = -1; dr <= 1; dr++)
            {
                for (int dc = -1; dc <= 1; dc++)
                {
                    if (dr == 0 && dc == 0) continue;
                    if (grid[(r + dr + rows) % rows][(c + dc + cols) % cols] == want) hit = true;
                }
            }
            nxt[r][c] = hit ? want : grid[r][c];
        }
    }
    return nxt;
}
```
