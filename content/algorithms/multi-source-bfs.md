---
name: 多点スタートの幅優先探索
category: 探索
subcategory: グラフ・経路探索
complexity: O(マスの数)
summary: 複数の始点を最初から全部キューに入れ、いちばん近い始点までの距離を一度に求める。
---

## 概要

「どのマスからも、いちばん近い駅までの歩数を知りたい」。駅ごとに探索すると、駅の数だけ時間がかかる。全部の駅を距離 0 として同時に広げれば、1 回の探索で済む。見えない 1 つの出発点から、全部の駅へ距離 0 の道があると思えばよい。

## 仕組み

1. 始点をすべて距離 0 にして、キューに入れる
2. ふつうの幅優先探索で広げる
3. 先に届いた波の距離が、そのまま最短になる

## 特性・トレードオフ

- **計算量**: 始点がいくつあっても O(マスの数)
- **応用**: 火の広がり、感染の広がり、最寄りの施設の地図
- **関係**: どの始点から来たかも覚えると、離散的なボロノイ図になる

## 実装例

`nearestStation(["S..#...","...#..S",".#.....",".#..#..","....#.S"])` の結果は `[[0,1,2,-1,3,2,1],[1,2,3,-1,2,1,0],[2,-1,4,4,3,2,1],[3,-1,5,5,-1,2,1],[4,5,6,6,-1,1,0]]`(図と同じ入力)。

```python
DR = [0, 1, 0, -1]
DC = [1, 0, -1, 0]


def nearest_station(g: list[str]) -> list[list[int]]:
    rows = len(g)
    cols = len(g[0])
    dist = [[-1] * cols for _ in range(rows)]
    wave: list[list[int]] = []
    for r in range(rows):
        for c in range(cols):
            if g[r][c] == "S":
                dist[r][c] = 0
                wave.append([r, c])
    while len(wave) > 0:
        next_: list[list[int]] = []
        for r, c in wave:
            for k in range(4):
                y = r + DR[k]
                x = c + DC[k]
                if y < 0 or y >= rows or x < 0 or x >= cols:
                    continue
                if g[y][x] == "#" or dist[y][x] >= 0:
                    continue
                dist[y][x] = dist[r][c] + 1
                next_.append([y, x])
        wave = next_
    return dist
```

```typescript
const DR: number[] = [0, 1, 0, -1];
const DC: number[] = [1, 0, -1, 0];

function nearestStation(g: string[]): number[][] {
  const rows = g.length;
  const cols = g[0].length;
  const dist = Array.from({ length: rows }, () => Array<number>(cols).fill(-1));
  let wave: number[][] = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (g[r][c] === "S") {
        dist[r][c] = 0;
        wave.push([r, c]);
      }
    }
  }
  while (wave.length > 0) {
    const next: number[][] = [];
    for (const [r, c] of wave) {
      for (let k = 0; k < 4; k++) {
        const y = r + DR[k];
        const x = c + DC[k];
        if (y < 0 || y >= rows || x < 0 || x >= cols) {
          continue;
        }
        if (g[y][x] === "#" || dist[y][x] >= 0) {
          continue;
        }
        dist[y][x] = dist[r][c] + 1;
        next.push([y, x]);
      }
    }
    wave = next;
  }
  return dist;
}
```

```cpp
#include <string>
#include <vector>

const std::vector<int> DR = {0, 1, 0, -1};
const std::vector<int> DC = {1, 0, -1, 0};

std::vector<std::vector<int>> nearestStation(const std::vector<std::string>& g) {
    int rows = (int)g.size();
    int cols = (int)g[0].size();
    std::vector<std::vector<int>> dist(rows, std::vector<int>(cols, -1));
    std::vector<std::vector<int>> wave;
    for (int r = 0; r < rows; r++) {
        for (int c = 0; c < cols; c++) {
            if (g[r][c] == 'S') {
                dist[r][c] = 0;
                wave.push_back(std::vector<int>{r, c});
            }
        }
    }
    while ((int)wave.size() > 0) {
        std::vector<std::vector<int>> next;
        for (const auto& item : wave) {
            int r = item[0], c = item[1];
            for (int k = 0; k < 4; k++) {
                int y = r + DR[k];
                int x = c + DC[k];
                if (y < 0 || y >= rows || x < 0 || x >= cols) {
                    continue;
                }
                if (g[y][x] == '#' || dist[y][x] >= 0) {
                    continue;
                }
                dist[y][x] = dist[r][c] + 1;
                next.push_back(std::vector<int>{y, x});
            }
        }
        wave = next;
    }
    return dist;
}
```

```rust
const DR: &[i32] = &[0, 1, 0, -1];
const DC: &[i32] = &[1, 0, -1, 0];

fn nearest_station(g: &[String]) -> Vec<Vec<i32>> {
    let rows = g.len() as i32;
    let cols = g[0].len() as i32;
    let mut dist = vec![vec![-1; cols as usize]; rows as usize];
    let mut wave: Vec<Vec<i32>> = vec![];
    for r in 0..rows {
        for c in 0..cols {
            if g[r as usize].as_bytes()[c as usize] as char == 'S' {
                dist[r as usize][c as usize] = 0;
                wave.push(vec![r, c]);
            }
        }
    }
    while wave.len() as i32 > 0 {
        let mut next: Vec<Vec<i32>> = vec![];
        for item in &wave {
            let (r, c) = (item[0], item[1]);
            for k in 0..4 {
                let y = r + DR[k as usize];
                let x = c + DC[k as usize];
                if y < 0 || y >= rows || x < 0 || x >= cols {
                    continue;
                }
                if g[y as usize].as_bytes()[x as usize] as char == '#' || dist[y as usize][x as usize] >= 0 {
                    continue;
                }
                dist[y as usize][x as usize] = dist[r as usize][c as usize] + 1;
                next.push(vec![y, x]);
            }
        }
        wave = next.clone();
    }
    dist
}
```

```csharp
static readonly List<int> DR = new List<int> { 0, 1, 0, -1 };
static readonly List<int> DC = new List<int> { 1, 0, -1, 0 };

static List<List<int>> NearestStation(List<string> g)
{
    int rows = g.Count;
    int cols = g[0].Length;
    List<List<int>> dist = Enumerable.Range(0, rows).Select(_ => Enumerable.Repeat(-1, cols).ToList()).ToList();
    var wave = new List<List<int>>();
    for (int r = 0; r < rows; r++)
    {
        for (int c = 0; c < cols; c++)
        {
            if (g[r][c] == 'S')
            {
                dist[r][c] = 0;
                wave.Add(new List<int> { r, c });
            }
        }
    }
    while (wave.Count > 0)
    {
        var next = new List<List<int>>();
        foreach (var item in wave)
        {
            int r = item[0], c = item[1];
            for (int k = 0; k < 4; k++)
            {
                int y = r + DR[k];
                int x = c + DC[k];
                if (y < 0 || y >= rows || x < 0 || x >= cols)
                {
                    continue;
                }
                if (g[y][x] == '#' || dist[y][x] >= 0)
                {
                    continue;
                }
                dist[y][x] = dist[r][c] + 1;
                next.Add(new List<int> { y, x });
            }
        }
        wave = next;
    }
    return dist;
}
```
