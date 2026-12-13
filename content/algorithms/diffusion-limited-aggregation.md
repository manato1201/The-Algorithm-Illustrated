---
name: 拡散律速凝集(DLA)
category: シミュレーション・群知能
subcategory: セルオートマトン
complexity: O(粒子数×平均ウォーク長)
summary: 拡散してくる粒子がクラスタに触れたら付着する模型。枝先端が優先的に育ち、雪や電解めっきのようなフラクタルが生まれる。
---

## 概要

雪の結晶の枝分かれ、電解めっきの樹枝状析出、稲妻の経路。これらに共通するのは「ランダムにさまようものが、先端に付く確率が高い」という構造である。拡散律速凝集(Diffusion-Limited Aggregation)は、粒子が拡散(ランダムウォーク)してきて既存のクラスタに触れたらその場に付着する、という規則だけでこの形を再現する模型として提案された。

## 仕組み

1. 格子の中央などに種粒子を1個置く
2. 新しい粒子をランダムな位置からランダムウォークさせる
3. クラスタに隣接したら、その場に付着してクラスタの一部になる
4. 粒子を1個ずつ追加して繰り返す

枝の先端は外に突き出ているため拡散粒子に触れやすく、内側の湾は枝に遮られて粒子が届きにくい。この「遮蔽効果」が、内部が詰まらず枝だけが伸びるフラクタルな形を決める。2次元ではフラクタル次元が約1.7になることが知られている。

## 特性・トレードオフ

- **計算量**: 粒子ごとにランダムウォークが必要で、クラスタが大きいほど1個の付着に時間がかかる。放出位置をクラスタ近傍に絞る工夫が定番
- **形の普遍性**: 細部は乱数次第でも、枝分かれの統計的性質は再現性がある
- **付着確率の効果**: 触れても確率的にしか付かないようにすると、内部まで詰まった形に近づく
- **使いどころ**: 結晶成長・めっき・放電の模型、フラクタル生成、地形や稲妻の手続き型生成

## 使うときの注意

- 有限格子ではクラスタが境界に達すると形が歪む。周期境界でもクラスタが自分自身と干渉するので、十分大きな格子で境界に達する前に止めるのが基本。実装例と可視化は簡略化のため周期境界で、粒子も遠方からではなく格子内のランダムな位置から放っている
- 粒子を遠くから放つと大半が無駄歩きになる。実用実装では放出半径と打ち切り半径を設定する

## 実装例(周期境界の格子で粒子を付着させる(乱数は固定シードのLCG))

```python
def grow_dla(particles: int, rows: int, cols: int, seed: int) -> list[list[int]]:
    state = seed & 0xFFFFFFFF

    def rand() -> float:  # 言語間で同じ列になる線形合同法
        nonlocal state
        state = (1664525 * state + 1013904223) & 0xFFFFFFFF
        return state / 4294967296

    order = [[0] * cols for _ in range(rows)]  # 0=空、>0は付着順
    order[rows // 2][cols // 2] = 1
    placed = 1
    dirs = [(-1, 0), (1, 0), (0, -1), (0, 1)]
    while placed < particles:
        r = int(rand() * rows)
        c = int(rand() * cols)
        if order[r][c] > 0:
            continue
        while True:  # クラスタに触れるまでランダムウォーク
            if any(order[(r + dr) % rows][(c + dc) % cols] > 0 for dr, dc in dirs):
                placed += 1
                order[r][c] = placed
                break
            dr, dc = dirs[int(rand() * 4)]
            r = (r + dr) % rows
            c = (c + dc) % cols
    return order
```

```typescript
function growDla(particles: number, rows: number, cols: number, seed: number): number[][] {
  let state = seed >>> 0;
  const rand = (): number => { // 言語間で同じ列になる線形合同法
    state = (Math.imul(1664525, state) + 1013904223) >>> 0;
    return state / 4294967296;
  };
  const order: number[][] = Array.from({ length: rows }, () => new Array<number>(cols).fill(0));
  order[Math.floor(rows / 2)][Math.floor(cols / 2)] = 1;
  let placed = 1;
  const dirs: [number, number][] = [[-1, 0], [1, 0], [0, -1], [0, 1]];
  while (placed < particles) {
    let r = Math.floor(rand() * rows);
    let c = Math.floor(rand() * cols);
    if (order[r][c] > 0) continue;
    for (;;) { // クラスタに触れるまでランダムウォーク
      if (dirs.some(([dr, dc]) => order[(r + dr + rows) % rows][(c + dc + cols) % cols] > 0)) {
        placed++;
        order[r][c] = placed;
        break;
      }
      const [dr, dc] = dirs[Math.floor(rand() * 4)];
      r = (r + dr + rows) % rows;
      c = (c + dc + cols) % cols;
    }
  }
  return order;
}
```

```cpp
#include <cstdint>
#include <vector>
using namespace std;

vector<vector<int>> growDla(int particles, int rows, int cols, uint32_t seed) {
    uint32_t state = seed;
    auto rand = [&]() {  // 言語間で同じ列になる線形合同法
        state = 1664525u * state + 1013904223u;
        return state / 4294967296.0;
    };
    vector<vector<int>> order(rows, vector<int>(cols, 0));
    order[rows / 2][cols / 2] = 1;
    int placed = 1;
    const int dirs[4][2] = {{-1, 0}, {1, 0}, {0, -1}, {0, 1}};
    while (placed < particles) {
        int r = (int)(rand() * rows);
        int c = (int)(rand() * cols);
        if (order[r][c] > 0) continue;
        while (true) {  // クラスタに触れるまでランダムウォーク
            bool touch = false;
            for (auto& d : dirs) {
                if (order[(r + d[0] + rows) % rows][(c + d[1] + cols) % cols] > 0) touch = true;
            }
            if (touch) {
                order[r][c] = ++placed;
                break;
            }
            int i = (int)(rand() * 4);
            r = (r + dirs[i][0] + rows) % rows;
            c = (c + dirs[i][1] + cols) % cols;
        }
    }
    return order;
}
```

```rust
fn grow_dla(particles: i32, rows: i32, cols: i32, seed: u32) -> Vec<Vec<i32>> {
    let mut state = seed;
    let mut rand = move || { // 言語間で同じ列になる線形合同法
        state = state.wrapping_mul(1664525).wrapping_add(1013904223);
        state as f64 / 4294967296.0
    };
    let mut order = vec![vec![0; cols as usize]; rows as usize];
    order[(rows / 2) as usize][(cols / 2) as usize] = 1;
    let mut placed = 1;
    let dirs = [(-1, 0), (1, 0), (0, -1), (0, 1)];
    while placed < particles {
        let mut r = (rand() * rows as f64) as i32;
        let mut c = (rand() * cols as f64) as i32;
        if order[r as usize][c as usize] > 0 { continue; }
        loop { // クラスタに触れるまでランダムウォーク
            let touch = dirs.iter().any(|&(dr, dc)| {
                order[((r + dr + rows) % rows) as usize][((c + dc + cols) % cols) as usize] > 0
            });
            if touch {
                placed += 1;
                order[r as usize][c as usize] = placed;
                break;
            }
            let (dr, dc) = dirs[(rand() * 4.0) as usize];
            r = (r + dr + rows) % rows;
            c = (c + dc + cols) % cols;
        }
    }
    order
}
```

```csharp
using System;

static int[][] GrowDla(int particles, int rows, int cols, uint seed)
{
    uint state = seed;
    double Rand() // 言語間で同じ列になる線形合同法
    {
        state = unchecked(1664525u * state + 1013904223u);
        return state / 4294967296.0;
    }
    var order = new int[rows][];
    for (int i = 0; i < rows; i++) order[i] = new int[cols];
    order[rows / 2][cols / 2] = 1;
    int placed = 1;
    int[,] dirs = { { -1, 0 }, { 1, 0 }, { 0, -1 }, { 0, 1 } };
    while (placed < particles)
    {
        int r = (int)(Rand() * rows);
        int c = (int)(Rand() * cols);
        if (order[r][c] > 0) continue;
        while (true) // クラスタに触れるまでランダムウォーク
        {
            bool touch = false;
            for (int i = 0; i < 4; i++)
            {
                if (order[(r + dirs[i, 0] + rows) % rows][(c + dirs[i, 1] + cols) % cols] > 0) touch = true;
            }
            if (touch)
            {
                order[r][c] = ++placed;
                break;
            }
            int j = (int)(Rand() * 4);
            r = (r + dirs[j, 0] + rows) % rows;
            c = (c + dirs[j, 1] + cols) % cols;
        }
    }
    return order;
}
```
