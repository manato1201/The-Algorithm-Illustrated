---
name: イーデン成長モデル
category: シミュレーション・群知能
subcategory: セルオートマトン
complexity: O(セル数)
summary: 境界マスから等確率に選んで増やす成長模型。細菌コロニーのように丸い塊に育つが、表面の粗さは残る。
---

## 概要

細菌のコロニーや腫瘍のように、表面のどこでも同じ確率で増える成長をどう模型化するか。イーデン成長モデルは、占有マスに隣接する空マス(境界)の中から等確率に1つ選んで占有する、という規則でこれを表す。拡散律速凝集(DLA)が「届きやすさ」で枝分かれするのに対し、こちらは境界のどこも平等なので、湾も埋まって丸い塊になる。対比することで、成長の形が何で決まるかが見えてくる。

## 仕組み

1. 格子の中央に種を1個置く
2. 占有マスに隣接する空マスの集合(境界候補)を管理する
3. 境界候補から等確率に1つ選んで占有し、新たに境界になったマスを候補に加える
4. 目標の個数まで繰り返す

候補リストからランダムに選んで削除する操作を効率よく行うため、リストの末尾と入れ替えて削除するのが定番である。

## 特性・トレードオフ

- **計算量**: 1個の追加がほぼ定数時間で、全体で `O(セル数)`。DLAよりずっと速い
- **形**: 大きくなるほど決まった凸な形(漸近形)に近づくが、正方格子では格子の異方性のため完全な円にはならない。表面の凹凸(粗さ)は消えずに育ち続ける。表面成長の普遍性クラスの研究対象になった
- **変種**: 境界マスごとに「占有済みの隣の数」で重み付けすると、形の粗さが変わる
- **使いどころ**: コロニー成長・腫瘍成長の模型、表面粗さの理論、丸い塊の手続き型生成

## 使うときの注意

- 境界候補の重複管理を怠ると、候補に何度も入ったマスが選ばれやすくなり等確率でなくなる
- 格子の端に達すると形が歪む。目標個数は格子に十分収まる大きさにする

## 実装例(境界候補リストから等確率に選んで占有する)

```python
def grow_eden(cells: int, rows: int, cols: int, seed: int) -> list[list[int]]:
    state = seed & 0xFFFFFFFF

    def rand() -> float:  # 言語間で同じ列になる線形合同法
        nonlocal state
        state = (1664525 * state + 1013904223) & 0xFFFFFFFF
        return state / 4294967296

    order = [[0] * cols for _ in range(rows)]  # 0=空、>0は占有順
    in_frontier = [[False] * cols for _ in range(rows)]
    frontier: list[tuple[int, int]] = []
    dirs = [(-1, 0), (1, 0), (0, -1), (0, 1)]

    def add_frontier(r: int, c: int) -> None:
        for dr, dc in dirs:
            nr, nc = r + dr, c + dc
            if 0 <= nr < rows and 0 <= nc < cols and order[nr][nc] == 0 and not in_frontier[nr][nc]:
                in_frontier[nr][nc] = True
                frontier.append((nr, nc))

    order[rows // 2][cols // 2] = 1
    placed = 1
    add_frontier(rows // 2, cols // 2)
    while placed < cells:
        i = int(rand() * len(frontier))
        r, c = frontier[i]
        frontier[i] = frontier[-1]  # 末尾と入れ替えて削除
        frontier.pop()
        in_frontier[r][c] = False
        placed += 1
        order[r][c] = placed
        add_frontier(r, c)
    return order
```

```typescript
function growEden(cells: number, rows: number, cols: number, seed: number): number[][] {
  let state = seed >>> 0;
  const rand = (): number => { // 言語間で同じ列になる線形合同法
    state = (Math.imul(1664525, state) + 1013904223) >>> 0;
    return state / 4294967296;
  };
  const order: number[][] = Array.from({ length: rows }, () => new Array<number>(cols).fill(0));
  const inFrontier: boolean[][] = Array.from({ length: rows }, () => new Array<boolean>(cols).fill(false));
  const frontier: [number, number][] = [];
  const dirs: [number, number][] = [[-1, 0], [1, 0], [0, -1], [0, 1]];
  const addFrontier = (r: number, c: number): void => {
    for (const [dr, dc] of dirs) {
      const nr = r + dr;
      const nc = c + dc;
      if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && order[nr][nc] === 0 && !inFrontier[nr][nc]) {
        inFrontier[nr][nc] = true;
        frontier.push([nr, nc]);
      }
    }
  };
  order[Math.floor(rows / 2)][Math.floor(cols / 2)] = 1;
  let placed = 1;
  addFrontier(Math.floor(rows / 2), Math.floor(cols / 2));
  while (placed < cells) {
    const i = Math.floor(rand() * frontier.length);
    const [r, c] = frontier[i];
    frontier[i] = frontier[frontier.length - 1]; // 末尾と入れ替えて削除
    frontier.pop();
    inFrontier[r][c] = false;
    placed++;
    order[r][c] = placed;
    addFrontier(r, c);
  }
  return order;
}
```

```cpp
#include <cstdint>
#include <utility>
#include <vector>
using namespace std;

vector<vector<int>> growEden(int cells, int rows, int cols, uint32_t seed) {
    uint32_t state = seed;
    auto rand = [&]() {  // 言語間で同じ列になる線形合同法
        state = 1664525u * state + 1013904223u;
        return state / 4294967296.0;
    };
    vector<vector<int>> order(rows, vector<int>(cols, 0));
    vector<vector<bool>> inFrontier(rows, vector<bool>(cols, false));
    vector<pair<int, int>> frontier;
    const int dirs[4][2] = {{-1, 0}, {1, 0}, {0, -1}, {0, 1}};
    auto addFrontier = [&](int r, int c) {
        for (auto& d : dirs) {
            int nr = r + d[0], nc = c + d[1];
            if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && order[nr][nc] == 0 && !inFrontier[nr][nc]) {
                inFrontier[nr][nc] = true;
                frontier.push_back({nr, nc});
            }
        }
    };
    order[rows / 2][cols / 2] = 1;
    int placed = 1;
    addFrontier(rows / 2, cols / 2);
    while (placed < cells) {
        int i = (int)(rand() * (int)frontier.size());
        auto [r, c] = frontier[i];
        frontier[i] = frontier.back();  // 末尾と入れ替えて削除
        frontier.pop_back();
        inFrontier[r][c] = false;
        order[r][c] = ++placed;
        addFrontier(r, c);
    }
    return order;
}
```

```rust
fn grow_eden(cells: i32, rows: i32, cols: i32, seed: u32) -> Vec<Vec<i32>> {
    let mut state = seed;
    let mut rand = move || { // 言語間で同じ列になる線形合同法
        state = state.wrapping_mul(1664525).wrapping_add(1013904223);
        state as f64 / 4294967296.0
    };
    let mut order = vec![vec![0; cols as usize]; rows as usize];
    let mut in_frontier = vec![vec![false; cols as usize]; rows as usize];
    let mut frontier: Vec<(i32, i32)> = Vec::new();
    let dirs = [(-1, 0), (1, 0), (0, -1), (0, 1)];
    order[(rows / 2) as usize][(cols / 2) as usize] = 1;
    let mut placed = 1;
    let mut stack = vec![(rows / 2, cols / 2)];
    while placed < cells {
        while let Some((r, c)) = stack.pop() {
            for &(dr, dc) in &dirs {
                let (nr, nc) = (r + dr, c + dc);
                if nr >= 0 && nr < rows && nc >= 0 && nc < cols
                    && order[nr as usize][nc as usize] == 0
                    && !in_frontier[nr as usize][nc as usize]
                {
                    in_frontier[nr as usize][nc as usize] = true;
                    frontier.push((nr, nc));
                }
            }
        }
        let i = (rand() * frontier.len() as f64) as usize;
        let (r, c) = frontier[i];
        let last = *frontier.last().unwrap();
        frontier[i] = last; // 末尾と入れ替えて削除
        frontier.pop();
        in_frontier[r as usize][c as usize] = false;
        placed += 1;
        order[r as usize][c as usize] = placed;
        stack.push((r, c));
    }
    order
}
```

```csharp
using System;
using System.Collections.Generic;

static int[][] GrowEden(int cells, int rows, int cols, uint seed)
{
    uint state = seed;
    double Rand() // 言語間で同じ列になる線形合同法
    {
        state = unchecked(1664525u * state + 1013904223u);
        return state / 4294967296.0;
    }
    var order = new int[rows][];
    var inFrontier = new bool[rows][];
    for (int i = 0; i < rows; i++) { order[i] = new int[cols]; inFrontier[i] = new bool[cols]; }
    var frontier = new List<(int, int)>();
    int[,] dirs = { { -1, 0 }, { 1, 0 }, { 0, -1 }, { 0, 1 } };
    void AddFrontier(int r, int c)
    {
        for (int i = 0; i < 4; i++)
        {
            int nr = r + dirs[i, 0], nc = c + dirs[i, 1];
            if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && order[nr][nc] == 0 && !inFrontier[nr][nc])
            {
                inFrontier[nr][nc] = true;
                frontier.Add((nr, nc));
            }
        }
    }
    order[rows / 2][cols / 2] = 1;
    int placed = 1;
    AddFrontier(rows / 2, cols / 2);
    while (placed < cells)
    {
        int i = (int)(Rand() * frontier.Count);
        var (r, c) = frontier[i];
        frontier[i] = frontier[frontier.Count - 1]; // 末尾と入れ替えて削除
        frontier.RemoveAt(frontier.Count - 1);
        inFrontier[r][c] = false;
        order[r][c] = ++placed;
        AddFrontier(r, c);
    }
    return order;
}
```
