---
name: ターマイト
category: シミュレーション・群知能
subcategory: セルオートマトン
complexity: O(歩数)
summary: 色のある格子を歩き回り、色ごとに曲がる向きと塗り替えを決めるアリの一般化。単純な状態機械から複雑な模様や計算が生まれる。
---

## 概要

ラングトンのアリは、白黒の格子で「白なら右、黒なら左に曲がって色を反転する」だけの規則から、無秩序な動きの後に突然まっすぐな「高速道路」を作ることで知られる。ターマイトはこれを一般化し、セルの色(状態)を増やしたり、アリ自身に内部状態を持たせたりしたものである。名前はチューリングマシンとシロアリ(termite)の合成で、実際、設計次第でターマイトは計算を実行できることが知られている。

## 仕組み

1. 格子の各セルは色(状態)を持ち、アリは位置と向きを持つ
2. アリは今いるセルの色を見て、規則表に従って右か左に曲がる
3. セルの色を次の色に塗り替え、1歩前進する
4. これを繰り返す。格子は周期境界(トーラス)にすると端で止まらない

例えば3色規則 `RLR` は「色0では右、色1では左、色2では右に曲がり、色を1つ進める」という意味である。規則文字列を変えるだけで、対称な模様、迷路のような軌跡、規則的な成長など全く違う振る舞いが現れる。

## 特性・トレードオフ

- **計算量**: 1歩は定数時間で、全体で `O(歩数)`。メモリは格子の大きさ分
- **予測の難しさ**: 規則が単純でも、模様がどうなるかは実際に走らせるまで分からないことが多い
- **計算能力**: 内部状態を持つターマイトは、無限に広がる格子を前提にすればチューリング完全になりうる。格子そのものがテープの役割を果たす(有限のトーラス格子の実装例は状態数が有限で、計算能力の主張はそのままでは成り立たない)
- **使いどころ**: 複雑系・人工生命の教材、手続き型の模様生成、状態機械の設計実験

## 使うときの注意

- 有限格子ではアリが自分の軌跡と干渉して振る舞いが変わる。無限格子のつもりで観察する場合は十分大きく取るか周期境界にする
- 規則の表記法は文献によって異なる(色の順序、曲がる向きの記号など)。実装前に定義を確認すること

## 実装例(多色規則文字列(例 RLR)でトーラス格子を歩く)

```python
def run_turmite(steps: int, rows: int, cols: int, rule: str) -> list[list[int]]:
    grid = [[0] * cols for _ in range(rows)]
    r, c, direction = rows // 2, cols // 2, 0  # 向き: 0上 1右 2下 3左
    dirs = [(-1, 0), (0, 1), (1, 0), (0, -1)]
    for _ in range(steps):
        state = grid[r][c]
        direction = (direction + (1 if rule[state] == "R" else -1)) % 4
        grid[r][c] = (state + 1) % len(rule)  # 色を1つ進める
        dr, dc = dirs[direction]
        r = (r + dr) % rows
        c = (c + dc) % cols
    return grid
```

```typescript
function runTurmite(steps: number, rows: number, cols: number, rule: string): number[][] {
  const grid: number[][] = Array.from({ length: rows }, () => new Array<number>(cols).fill(0));
  let r = Math.floor(rows / 2);
  let c = Math.floor(cols / 2);
  let direction = 0; // 向き: 0上 1右 2下 3左
  const dirs: [number, number][] = [[-1, 0], [0, 1], [1, 0], [0, -1]];
  for (let i = 0; i < steps; i++) {
    const state = grid[r][c];
    direction = (direction + (rule[state] === "R" ? 1 : 3)) % 4;
    grid[r][c] = (state + 1) % rule.length; // 色を1つ進める
    r = (r + dirs[direction][0] + rows) % rows;
    c = (c + dirs[direction][1] + cols) % cols;
  }
  return grid;
}
```

```cpp
#include <string>
#include <vector>
using namespace std;

vector<vector<int>> runTurmite(int steps, int rows, int cols, const string& rule) {
    vector<vector<int>> grid(rows, vector<int>(cols, 0));
    int r = rows / 2, c = cols / 2, direction = 0;  // 向き: 0上 1右 2下 3左
    const int dirs[4][2] = {{-1, 0}, {0, 1}, {1, 0}, {0, -1}};
    for (int i = 0; i < steps; i++) {
        int state = grid[r][c];
        direction = (direction + (rule[state] == 'R' ? 1 : 3)) % 4;
        grid[r][c] = (state + 1) % (int)rule.size();  // 色を1つ進める
        r = (r + dirs[direction][0] + rows) % rows;
        c = (c + dirs[direction][1] + cols) % cols;
    }
    return grid;
}
```

```rust
fn run_turmite(steps: usize, rows: i32, cols: i32, rule: &[u8]) -> Vec<Vec<i32>> {
    let mut grid = vec![vec![0; cols as usize]; rows as usize];
    let (mut r, mut c, mut direction) = (rows / 2, cols / 2, 0usize);
    let dirs = [(-1, 0), (0, 1), (1, 0), (0, -1)]; // 上・右・下・左
    for _ in 0..steps {
        let state = grid[r as usize][c as usize] as usize;
        direction = (direction + if rule[state] == b'R' { 1 } else { 3 }) % 4;
        grid[r as usize][c as usize] = ((state + 1) % rule.len()) as i32;
        r = (r + dirs[direction].0 + rows) % rows;
        c = (c + dirs[direction].1 + cols) % cols;
    }
    grid
}
```

```csharp
using System;

static int[][] RunTurmite(int steps, int rows, int cols, string rule)
{
    var grid = new int[rows][];
    for (int i = 0; i < rows; i++) grid[i] = new int[cols];
    int r = rows / 2, c = cols / 2, direction = 0; // 向き: 0上 1右 2下 3左
    int[,] dirs = { { -1, 0 }, { 0, 1 }, { 1, 0 }, { 0, -1 } };
    for (int i = 0; i < steps; i++)
    {
        int state = grid[r][c];
        direction = (direction + (rule[state] == 'R' ? 1 : 3)) % 4;
        grid[r][c] = (state + 1) % rule.Length; // 色を1つ進める
        r = (r + dirs[direction, 0] + rows) % rows;
        c = (c + dirs[direction, 1] + cols) % cols;
    }
    return grid;
}
```
