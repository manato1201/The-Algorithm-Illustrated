---
name: Potts模型(モンテカルロ法)
category: シミュレーション・群知能
subcategory: セルオートマトン
complexity: O(セル数)(1スイープあたり)
summary: q状態のスピンが隣とそろうとエネルギーが下がる模型。結晶粒の成長や画像分割の事前分布に使われる。
---

## 概要

イジング模型はスピンが上・下の2状態だが、結晶の方位や画像の領域ラベルのように、状態が3つ以上ある系も多い。Potts模型はこれを `q` 状態に一般化したもので、隣同士が同じ状態だとエネルギーが下がる。温度を入れてメトロポリス法で動かすと、低温では同じ状態のドメインが育って粗大化し、高温ではばらばらになる。相転移の性質は `q` によって変わり、統計力学の標準模型のひとつである。

## 仕組み

格子の各サイトに `0` から `q-1` の状態があり、エネルギーは `E = -Σ δ(s_i, s_j)`(隣が同じ状態なら `-1`)。

1. ランダムなサイトを選び、新しい状態を提案する
2. エネルギー変化 `ΔE` を計算する(隣のうち現在の状態と一致する数から、提案状態と一致する数を引いたもの)
3. `ΔE ≦ 0` なら受理、`ΔE > 0` なら確率 `exp(-ΔE/T)` で受理する
4. サイト数だけ試行したら1スイープ。繰り返すとドメインが粗大化する

低温では境界が縮んで大きなドメインが残り、高温では熱揺らぎで秩序が崩れる。

## 特性・トレードオフ

- **計算量**: 1スイープ `O(セル数)`。エネルギー変化は隣4サイトだけ見ればよい
- **相転移**: 2次元正方格子では臨界温度が厳密に知られており(Tc=1/ln(1+√q))、`q≦4` では連続転移、`q>4` では一次転移になる
- **粗大化**: 低温でドメイン境界が曲率駆動で動き、結晶粒成長の模型になる
- **使いどころ**: 結晶粒成長、画像分割の事前分布、相転移・モンテカルロ法の教材

## 使うときの注意

- 温度が高すぎると秩序化せず、低すぎると初期配置に凍結して粗大化が進まない
- 平衡状態の測定には、初期の過渡を捨ててから平均を取る必要がある
- 乱数の質とシードの管理は再現性のために重要

## 実装例(メトロポリス法で1スイープ進める(乱数は固定シードのLCG))

```python
import math


def potts_sweep(grid: list[list[int]], q: int, temp: float, seed: int) -> list[list[int]]:
    rows, cols = len(grid), len(grid[0])
    state = seed & 0xFFFFFFFF

    def rand() -> float:  # 言語間で同じ列になる線形合同法
        nonlocal state
        state = (1664525 * state + 1013904223) & 0xFFFFFFFF
        return state / 4294967296

    g = [row[:] for row in grid]
    dirs = [(-1, 0), (1, 0), (0, -1), (0, 1)]
    for _ in range(rows * cols):
        r = int(rand() * rows)
        c = int(rand() * cols)
        cur = g[r][c]
        nxt_state = int(rand() * q)
        if nxt_state == cur:
            continue
        same_cur = sum(1 for dr, dc in dirs if g[(r + dr) % rows][(c + dc) % cols] == cur)
        same_nxt = sum(1 for dr, dc in dirs if g[(r + dr) % rows][(c + dc) % cols] == nxt_state)
        d_e = same_cur - same_nxt  # エネルギー変化
        if d_e <= 0 or rand() < math.exp(-d_e / temp):
            g[r][c] = nxt_state
    return g
```

```typescript
function pottsSweep(grid: number[][], q: number, temp: number, seed: number): number[][] {
  const rows = grid.length;
  const cols = grid[0].length;
  let state = seed >>> 0;
  const rand = (): number => { // 言語間で同じ列になる線形合同法
    state = (Math.imul(1664525, state) + 1013904223) >>> 0;
    return state / 4294967296;
  };
  const g = grid.map((row) => [...row]);
  const dirs: [number, number][] = [[-1, 0], [1, 0], [0, -1], [0, 1]];
  for (let trial = 0; trial < rows * cols; trial++) {
    const r = Math.floor(rand() * rows);
    const c = Math.floor(rand() * cols);
    const cur = g[r][c];
    const nextState = Math.floor(rand() * q);
    if (nextState === cur) continue;
    let sameCur = 0;
    let sameNext = 0;
    for (const [dr, dc] of dirs) {
      const nv = g[(r + dr + rows) % rows][(c + dc + cols) % cols];
      if (nv === cur) sameCur++;
      if (nv === nextState) sameNext++;
    }
    const dE = sameCur - sameNext; // エネルギー変化
    if (dE <= 0 || rand() < Math.exp(-dE / temp)) g[r][c] = nextState;
  }
  return g;
}
```

```cpp
#include <cmath>
#include <cstdint>
#include <vector>
using namespace std;

vector<vector<int>> pottsSweep(vector<vector<int>> g, int q, double temp, uint32_t seed) {
    int rows = (int)g.size(), cols = (int)g[0].size();
    uint32_t state = seed;
    auto rand = [&]() {  // 言語間で同じ列になる線形合同法
        state = 1664525u * state + 1013904223u;
        return state / 4294967296.0;
    };
    const int dirs[4][2] = {{-1, 0}, {1, 0}, {0, -1}, {0, 1}};
    for (int trial = 0; trial < rows * cols; trial++) {
        int r = (int)(rand() * rows);
        int c = (int)(rand() * cols);
        int cur = g[r][c];
        int nextState = (int)(rand() * q);
        if (nextState == cur) continue;
        int sameCur = 0, sameNext = 0;
        for (auto& d : dirs) {
            int nv = g[(r + d[0] + rows) % rows][(c + d[1] + cols) % cols];
            if (nv == cur) sameCur++;
            if (nv == nextState) sameNext++;
        }
        int dE = sameCur - sameNext;  // エネルギー変化
        if (dE <= 0 || rand() < exp(-dE / temp)) g[r][c] = nextState;
    }
    return g;
}
```

```rust
fn potts_sweep(grid: &[Vec<i32>], q: i32, temp: f64, seed: u32) -> Vec<Vec<i32>> {
    let rows = grid.len() as i32;
    let cols = grid[0].len() as i32;
    let mut state = seed;
    let mut rand = move || { // 言語間で同じ列になる線形合同法
        state = state.wrapping_mul(1664525).wrapping_add(1013904223);
        state as f64 / 4294967296.0
    };
    let mut g = grid.to_vec();
    let dirs = [(-1, 0), (1, 0), (0, -1), (0, 1)];
    for _ in 0..rows * cols {
        let r = (rand() * rows as f64) as i32;
        let c = (rand() * cols as f64) as i32;
        let cur = g[r as usize][c as usize];
        let next_state = (rand() * q as f64) as i32;
        if next_state == cur { continue; }
        let (mut same_cur, mut same_next) = (0, 0);
        for &(dr, dc) in &dirs {
            let nv = g[((r + dr + rows) % rows) as usize][((c + dc + cols) % cols) as usize];
            if nv == cur { same_cur += 1; }
            if nv == next_state { same_next += 1; }
        }
        let d_e = same_cur - same_next; // エネルギー変化
        if d_e <= 0 || rand() < (-(d_e as f64) / temp).exp() {
            g[r as usize][c as usize] = next_state;
        }
    }
    g
}
```

```csharp
using System;

static int[][] PottsSweep(int[][] grid, int q, double temp, uint seed)
{
    int rows = grid.Length, cols = grid[0].Length;
    uint state = seed;
    double Rand() // 言語間で同じ列になる線形合同法
    {
        state = unchecked(1664525u * state + 1013904223u);
        return state / 4294967296.0;
    }
    var g = new int[rows][];
    for (int i = 0; i < rows; i++) g[i] = (int[])grid[i].Clone();
    int[,] dirs = { { -1, 0 }, { 1, 0 }, { 0, -1 }, { 0, 1 } };
    for (int trial = 0; trial < rows * cols; trial++)
    {
        int r = (int)(Rand() * rows);
        int c = (int)(Rand() * cols);
        int cur = g[r][c];
        int nextState = (int)(Rand() * q);
        if (nextState == cur) continue;
        int sameCur = 0, sameNext = 0;
        for (int i = 0; i < 4; i++)
        {
            int nv = g[(r + dirs[i, 0] + rows) % rows][(c + dirs[i, 1] + cols) % cols];
            if (nv == cur) sameCur++;
            if (nv == nextState) sameNext++;
        }
        int dE = sameCur - sameNext; // エネルギー変化
        if (dE <= 0 || Rand() < Math.Exp(-dE / temp)) g[r][c] = nextState;
    }
    return g;
}
```
