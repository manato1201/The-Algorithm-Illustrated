---
name: Greenberg–Hastingsモデル
category: シミュレーション・群知能
subcategory: セルオートマトン
complexity: O(セル数)(1ステップあたり)
summary: 静止・興奮・不応の3状態で興奮波の伝播と衝突消滅を再現する、心筋や神経の興奮性媒体の最小模型。
---

## 概要

心臓の筋肉や神経では、興奮した細胞が隣を興奮させて波として伝わり、興奮した直後の細胞はしばらく反応できない(不応期)。GreenbergとHastingsは、この性質だけを残した3状態のセルオートマトンを提案した。連続な微分方程式で書く興奮性媒体の模型を、静止・興奮・不応の3状態に削ぎ落としても、波の伝播・衝突消滅といった本質的な現象が残ることを示したのが意義である(持続する渦巻きには不応期を複数ステップにする拡張が要ることが多い)。

## 仕組み

各セルは静止(0)・興奮(1)・不応(2)のいずれかで、次の規則で同時に更新する。

1. 興奮(1)は必ず不応(2)になる
2. 不応(2)は必ず静止(0)に戻る
3. 静止(0)は、近傍に興奮セルがあれば興奮(1)になり、なければ静止のまま

興奮の波面は静止側へ進み、後ろには不応の尾が残る。そのため波同士が正面からぶつかると、互いの不応領域に阻まれて両方消える。波面の端が不応領域に接すると、その端点を中心に渦を巻くスパイラル波が生まれることもある。

## 特性・トレードオフ

- **計算量**: 1ステップ `O(セル数)`。状態が3つだけなので大規模格子でも軽い
- **一方向性**: 不応期があるため波は後戻りできない。これが衝突消滅と渦巻きの両方を生む
- **拡張**: 不応期を複数ステップにしたり、興奮のしきい値(近傍の興奮数が何個以上か)を変えると、実際の組織に近づく
- **使いどころ**: 心筋の興奮伝播や不整脈の渦巻き波の教材、興奮性媒体の入門模型

## 使うときの注意

- 不応期が1ステップだけの単純版では、渦が安定せず消えることも多い。持続する渦を見たい場合は不応状態を複数段階にする
- 近傍の取り方(4近傍/8近傍)で波の速度と形が変わる

## 実装例(4近傍・周期境界で1ステップ進める)

```python
def greenberg_hastings_step(grid: list[list[int]]) -> list[list[int]]:
    rows, cols = len(grid), len(grid[0])
    nxt = [[0] * cols for _ in range(rows)]
    for r in range(rows):
        for c in range(cols):
            s = grid[r][c]
            if s == 1:
                nxt[r][c] = 2  # 興奮 -> 不応
            elif s == 2:
                nxt[r][c] = 0  # 不応 -> 静止
            else:
                hit = any(
                    grid[(r + dr) % rows][(c + dc) % cols] == 1
                    for dr, dc in ((-1, 0), (1, 0), (0, -1), (0, 1))
                )
                nxt[r][c] = 1 if hit else 0  # 隣が興奮していれば興奮
    return nxt
```

```typescript
function greenbergHastingsStep(grid: number[][]): number[][] {
  const rows = grid.length;
  const cols = grid[0].length;
  const dirs: [number, number][] = [[-1, 0], [1, 0], [0, -1], [0, 1]];
  const nxt: number[][] = Array.from({ length: rows }, () => new Array<number>(cols).fill(0));
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const s = grid[r][c];
      if (s === 1) nxt[r][c] = 2; // 興奮 -> 不応
      else if (s === 2) nxt[r][c] = 0; // 不応 -> 静止
      else {
        const hit = dirs.some(([dr, dc]) =>
          grid[(r + dr + rows) % rows][(c + dc + cols) % cols] === 1);
        nxt[r][c] = hit ? 1 : 0;
      }
    }
  }
  return nxt;
}
```

```cpp
#include <vector>
using namespace std;

vector<vector<int>> greenbergHastingsStep(const vector<vector<int>>& grid) {
    int rows = (int)grid.size(), cols = (int)grid[0].size();
    const int dirs[4][2] = {{-1, 0}, {1, 0}, {0, -1}, {0, 1}};
    vector<vector<int>> nxt(rows, vector<int>(cols, 0));
    for (int r = 0; r < rows; r++) {
        for (int c = 0; c < cols; c++) {
            int s = grid[r][c];
            if (s == 1) nxt[r][c] = 2;       // 興奮 -> 不応
            else if (s == 2) nxt[r][c] = 0;  // 不応 -> 静止
            else {
                bool hit = false;
                for (auto& d : dirs) {
                    if (grid[(r + d[0] + rows) % rows][(c + d[1] + cols) % cols] == 1) hit = true;
                }
                nxt[r][c] = hit ? 1 : 0;
            }
        }
    }
    return nxt;
}
```

```rust
fn greenberg_hastings_step(grid: &[Vec<i32>]) -> Vec<Vec<i32>> {
    let rows = grid.len() as i32;
    let cols = grid[0].len() as i32;
    let dirs = [(-1, 0), (1, 0), (0, -1), (0, 1)];
    let mut nxt = vec![vec![0; cols as usize]; rows as usize];
    for r in 0..rows {
        for c in 0..cols {
            let s = grid[r as usize][c as usize];
            nxt[r as usize][c as usize] = if s == 1 {
                2 // 興奮 -> 不応
            } else if s == 2 {
                0 // 不応 -> 静止
            } else {
                let hit = dirs.iter().any(|&(dr, dc)| {
                    let nr = (r + dr + rows) % rows;
                    let nc = (c + dc + cols) % cols;
                    grid[nr as usize][nc as usize] == 1
                });
                if hit { 1 } else { 0 }
            };
        }
    }
    nxt
}
```

```csharp
using System;

static int[][] GreenbergHastingsStep(int[][] grid)
{
    int rows = grid.Length, cols = grid[0].Length;
    int[,] dirs = { { -1, 0 }, { 1, 0 }, { 0, -1 }, { 0, 1 } };
    var nxt = new int[rows][];
    for (int r = 0; r < rows; r++)
    {
        nxt[r] = new int[cols];
        for (int c = 0; c < cols; c++)
        {
            int s = grid[r][c];
            if (s == 1) nxt[r][c] = 2;       // 興奮 -> 不応
            else if (s == 2) nxt[r][c] = 0;  // 不応 -> 静止
            else
            {
                bool hit = false;
                for (int i = 0; i < 4; i++)
                {
                    if (grid[(r + dirs[i, 0] + rows) % rows][(c + dirs[i, 1] + cols) % cols] == 1) hit = true;
                }
                nxt[r][c] = hit ? 1 : 0;
            }
        }
    }
    return nxt;
}
```
