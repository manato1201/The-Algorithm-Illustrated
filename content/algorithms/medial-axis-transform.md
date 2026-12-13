---
name: 中心軸変換(MAT)
category: CG・3Dレンダリング
subcategory: ジオメトリ処理
complexity: 距離変換O(W H)、細線化は図形の太さ×W H程度
summary: 図形の骨格(中心軸)と各点での内接円半径の組で形を表す。骨格と半径から元の図形を復元できる。
---

## 概要

文字や臓器のような細長い図形は、輪郭そのものより「中心線と太さ」で表す方が扱いやすいことがある。中心軸は、図形に内接する最大円の中心の軌跡であり、各中心点にその円の半径を持たせたものが中心軸変換(MAT)である。骨格と半径があれば、円の和集合として元の図形を復元できる。

文字認識、血管や道路の中心線抽出、ロボットの経路計画(障害物から最も離れた経路)など、形の「芯」を取り出す場面で使われる。

## 仕組み

連続な図形の中心軸は境界のボロノイ図と関係するが、画像(格子)では次の近似がよく使われる。

1. 各セルについて背景までの距離を求める(距離変換。BFSや2パス走査で計算できる)
2. 図形を細線化して1セル幅の骨格にする。Zhang–Suen法は、連結性を壊さない境界セルを条件付きで削る操作を繰り返す
3. 骨格の各セルに距離変換の値を半径として持たせる

実装例は文字列の格子('#'が図形)を入力に、骨格セルの座標と半径(セル単位)のリストを返す。距離は4近傍BFSによるマンハッタン距離で、ユークリッド距離の内接円半径とはずれる。

## 特性・トレードオフ

- **計算量**: 距離変換はO(W H)。細線化は反復回数が図形の太さに比例するため、全体では太さ×W H程度になる
- **復元可能性**: 骨格と半径から元の図形をほぼ復元できるため、形の圧縮表現としても使える
- **ノイズに敏感**: 境界の小さな凹凸が骨格に余分な枝を作る。実務では短い枝の剪定(プルーニング)がほぼ必須になる
- **使いどころ**: 文字・血管・道路の中心線抽出、経路計画、形状のマッチングなど

## 使うときの注意

細線化の骨格は、真の中心軸(最大円の中心の軌跡)と完全には一致しない。特に斜め方向の太さでは、距離変換の値が実際の内接円半径とずれる。精度が要る場合は、境界点のボロノイ図から中心軸を構成する方法を検討すること。また骨格の枝の剪定基準は用途で大きく変わるため、半径の小さい枝から切るなどの方針を決めておく。実装例は図形の周囲に背景があることを前提とし、図形が格子の端に接していたり背景がなかったりすると、細線化が端まで進まず距離も正しくならない。

## 実装例

```python
from collections import deque


def medial_axis(grid):
    # grid: '#' が図形の文字列リスト。骨格セルの ((x, y), 半径) を返す
    h = len(grid)
    w = len(grid[0])
    img = [[grid[y][x] == "#" for x in range(w)] for y in range(h)]
    # 背景までの距離(BFS)
    dist = [[-1] * w for _ in range(h)]
    queue = deque()
    for y in range(h):
        for x in range(w):
            if not img[y][x]:
                dist[y][x] = 0
                queue.append((x, y))
    while queue:
        x, y = queue.popleft()
        for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            nx, ny = x + dx, y + dy
            if 0 <= nx < w and 0 <= ny < h and dist[ny][nx] == -1:
                dist[ny][nx] = dist[y][x] + 1
                queue.append((nx, ny))
    # Zhang–Suen細線化
    def neighbors(x, y):
        return [img[y - 1][x], img[y - 1][x + 1], img[y][x + 1],
                img[y + 1][x + 1], img[y + 1][x], img[y + 1][x - 1],
                img[y][x - 1], img[y - 1][x - 1]]

    changed = True
    while changed:
        changed = False
        for step in range(2):
            to_remove = []
            for y in range(1, h - 1):
                for x in range(1, w - 1):
                    if not img[y][x]:
                        continue
                    p = neighbors(x, y)
                    count = sum(p)
                    if count < 2 or count > 6:
                        continue
                    transitions = sum(
                        1 for k in range(8) if not p[k] and p[(k + 1) % 8])
                    if transitions != 1:
                        continue
                    if step == 0:
                        if p[0] and p[2] and p[4]:
                            continue
                        if p[2] and p[4] and p[6]:
                            continue
                    else:
                        if p[0] and p[2] and p[6]:
                            continue
                        if p[0] and p[4] and p[6]:
                            continue
                    to_remove.append((x, y))
            for x, y in to_remove:
                img[y][x] = False
                changed = True
    return [((x, y), dist[y][x])
            for y in range(h) for x in range(w) if img[y][x]]
```

```typescript
function medialAxis(
  grid: string[],
): { x: number; y: number; radius: number }[] {
  // grid: '#' が図形。骨格セルの座標と半径を返す
  const h = grid.length;
  const w = grid[0].length;
  const img = grid.map((row) => [...row].map((c) => c === "#"));
  // 背景までの距離(BFS)
  const dist = Array.from({ length: h }, () => new Array<number>(w).fill(-1));
  const queue: [number, number][] = [];
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (!img[y][x]) {
        dist[y][x] = 0;
        queue.push([x, y]);
      }
    }
  }
  for (let head = 0; head < queue.length; head++) {
    const [x, y] = queue[head];
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) {
      const nx = x + dx;
      const ny = y + dy;
      if (nx >= 0 && ny >= 0 && nx < w && ny < h && dist[ny][nx] === -1) {
        dist[ny][nx] = dist[y][x] + 1;
        queue.push([nx, ny]);
      }
    }
  }
  // Zhang–Suen細線化
  const neighbors = (x: number, y: number) => [
    img[y - 1][x], img[y - 1][x + 1], img[y][x + 1], img[y + 1][x + 1],
    img[y + 1][x], img[y + 1][x - 1], img[y][x - 1], img[y - 1][x - 1],
  ];
  let changed = true;
  while (changed) {
    changed = false;
    for (let step = 0; step < 2; step++) {
      const toRemove: [number, number][] = [];
      for (let y = 1; y < h - 1; y++) {
        for (let x = 1; x < w - 1; x++) {
          if (!img[y][x]) continue;
          const p = neighbors(x, y);
          const count = p.filter(Boolean).length;
          if (count < 2 || count > 6) continue;
          let transitions = 0;
          for (let k = 0; k < 8; k++) {
            if (!p[k] && p[(k + 1) % 8]) transitions++;
          }
          if (transitions !== 1) continue;
          if (step === 0) {
            if (p[0] && p[2] && p[4]) continue;
            if (p[2] && p[4] && p[6]) continue;
          } else {
            if (p[0] && p[2] && p[6]) continue;
            if (p[0] && p[4] && p[6]) continue;
          }
          toRemove.push([x, y]);
        }
      }
      for (const [x, y] of toRemove) {
        img[y][x] = false;
        changed = true;
      }
    }
  }
  const result: { x: number; y: number; radius: number }[] = [];
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (img[y][x]) result.push({ x, y, radius: dist[y][x] });
    }
  }
  return result;
}
```

```cpp
#include <queue>
#include <string>
#include <tuple>
#include <utility>
#include <vector>

// grid: '#' が図形。骨格セルの (x, y, 半径) を返す
std::vector<std::tuple<int, int, int>> medialAxis(
    const std::vector<std::string>& grid) {
    int h = static_cast<int>(grid.size());
    int w = static_cast<int>(grid[0].size());
    std::vector<std::vector<bool>> img(h, std::vector<bool>(w));
    for (int y = 0; y < h; y++)
        for (int x = 0; x < w; x++) img[y][x] = grid[y][x] == '#';
    // 背景までの距離(BFS)
    std::vector<std::vector<int>> dist(h, std::vector<int>(w, -1));
    std::queue<std::pair<int, int>> queue;
    for (int y = 0; y < h; y++)
        for (int x = 0; x < w; x++)
            if (!img[y][x]) {
                dist[y][x] = 0;
                queue.push({x, y});
            }
    const int dirs[4][2] = {{1, 0}, {-1, 0}, {0, 1}, {0, -1}};
    while (!queue.empty()) {
        auto [x, y] = queue.front();
        queue.pop();
        for (auto [dx, dy] : dirs) {
            int nx = x + dx, ny = y + dy;
            if (0 <= nx && nx < w && 0 <= ny && ny < h && dist[ny][nx] == -1) {
                dist[ny][nx] = dist[y][x] + 1;
                queue.push({nx, ny});
            }
        }
    }
    // Zhang–Suen細線化
    auto neighbors = [&](int x, int y) {
        return std::vector<bool>{
            img[y - 1][x], img[y - 1][x + 1], img[y][x + 1], img[y + 1][x + 1],
            img[y + 1][x], img[y + 1][x - 1], img[y][x - 1], img[y - 1][x - 1]};
    };
    bool changed = true;
    while (changed) {
        changed = false;
        for (int step = 0; step < 2; step++) {
            std::vector<std::pair<int, int>> toRemove;
            for (int y = 1; y < h - 1; y++) {
                for (int x = 1; x < w - 1; x++) {
                    if (!img[y][x]) continue;
                    auto p = neighbors(x, y);
                    int count = 0;
                    for (bool v : p) count += v ? 1 : 0;
                    if (count < 2 || count > 6) continue;
                    int transitions = 0;
                    for (int k = 0; k < 8; k++)
                        if (!p[k] && p[(k + 1) % 8]) transitions++;
                    if (transitions != 1) continue;
                    if (step == 0) {
                        if (p[0] && p[2] && p[4]) continue;
                        if (p[2] && p[4] && p[6]) continue;
                    } else {
                        if (p[0] && p[2] && p[6]) continue;
                        if (p[0] && p[4] && p[6]) continue;
                    }
                    toRemove.push_back({x, y});
                }
            }
            for (auto [x, y] : toRemove) {
                img[y][x] = false;
                changed = true;
            }
        }
    }
    std::vector<std::tuple<int, int, int>> result;
    for (int y = 0; y < h; y++)
        for (int x = 0; x < w; x++)
            if (img[y][x]) result.push_back({x, y, dist[y][x]});
    return result;
}
```

```rust
use std::collections::VecDeque;

// grid: '#' が図形。骨格セルの (x, y, 半径) を返す
fn medial_axis(grid: &[&str]) -> Vec<(usize, usize, i32)> {
    let h = grid.len();
    let w = grid[0].len();
    let mut img: Vec<Vec<bool>> = grid
        .iter()
        .map(|row| row.chars().map(|c| c == '#').collect())
        .collect();
    // 背景までの距離(BFS)
    let mut dist = vec![vec![-1i32; w]; h];
    let mut queue = VecDeque::new();
    for y in 0..h {
        for x in 0..w {
            if !img[y][x] {
                dist[y][x] = 0;
                queue.push_back((x, y));
            }
        }
    }
    while let Some((x, y)) = queue.pop_front() {
        for (dx, dy) in [(1i32, 0i32), (-1, 0), (0, 1), (0, -1)] {
            let nx = x as i32 + dx;
            let ny = y as i32 + dy;
            if nx >= 0 && ny >= 0 && (nx as usize) < w && (ny as usize) < h
                && dist[ny as usize][nx as usize] == -1
            {
                dist[ny as usize][nx as usize] = dist[y][x] + 1;
                queue.push_back((nx as usize, ny as usize));
            }
        }
    }
    // Zhang–Suen細線化
    let mut changed = true;
    while changed {
        changed = false;
        for step in 0..2 {
            let mut to_remove = Vec::new();
            for y in 1..h - 1 {
                for x in 1..w - 1 {
                    if !img[y][x] {
                        continue;
                    }
                    let p = [
                        img[y - 1][x], img[y - 1][x + 1], img[y][x + 1],
                        img[y + 1][x + 1], img[y + 1][x], img[y + 1][x - 1],
                        img[y][x - 1], img[y - 1][x - 1],
                    ];
                    let count = p.iter().filter(|&&v| v).count();
                    if !(2..=6).contains(&count) {
                        continue;
                    }
                    let transitions = (0..8)
                        .filter(|&k| !p[k] && p[(k + 1) % 8])
                        .count();
                    if transitions != 1 {
                        continue;
                    }
                    if step == 0 {
                        if p[0] && p[2] && p[4] {
                            continue;
                        }
                        if p[2] && p[4] && p[6] {
                            continue;
                        }
                    } else {
                        if p[0] && p[2] && p[6] {
                            continue;
                        }
                        if p[0] && p[4] && p[6] {
                            continue;
                        }
                    }
                    to_remove.push((x, y));
                }
            }
            for (x, y) in to_remove {
                img[y][x] = false;
                changed = true;
            }
        }
    }
    let mut result = Vec::new();
    for y in 0..h {
        for x in 0..w {
            if img[y][x] {
                result.push((x, y, dist[y][x]));
            }
        }
    }
    result
}
```

```csharp
// grid: '#' が図形。骨格セルの (x, y, 半径) を返す
static List<(int x, int y, int radius)> MedialAxis(List<string> grid)
{
    int h = grid.Count;
    int w = grid[0].Length;
    var img = grid.Select(row => row.Select(c => c == '#').ToArray()).ToArray();
    // 背景までの距離(BFS)
    var dist = Enumerable.Range(0, h)
        .Select(_ => Enumerable.Repeat(-1, w).ToArray()).ToArray();
    var queue = new Queue<(int x, int y)>();
    for (int y = 0; y < h; y++)
        for (int x = 0; x < w; x++)
            if (!img[y][x])
            {
                dist[y][x] = 0;
                queue.Enqueue((x, y));
            }
    while (queue.Count > 0)
    {
        var (x, y) = queue.Dequeue();
        foreach (var (dx, dy) in new[] { (1, 0), (-1, 0), (0, 1), (0, -1) })
        {
            int nx = x + dx, ny = y + dy;
            if (nx >= 0 && ny >= 0 && nx < w && ny < h && dist[ny][nx] == -1)
            {
                dist[ny][nx] = dist[y][x] + 1;
                queue.Enqueue((nx, ny));
            }
        }
    }
    // Zhang–Suen細線化
    bool[] Neighbors(int x, int y) => new[]
    {
        img[y - 1][x], img[y - 1][x + 1], img[y][x + 1], img[y + 1][x + 1],
        img[y + 1][x], img[y + 1][x - 1], img[y][x - 1], img[y - 1][x - 1],
    };
    bool changed = true;
    while (changed)
    {
        changed = false;
        for (int step = 0; step < 2; step++)
        {
            var toRemove = new List<(int x, int y)>();
            for (int y = 1; y < h - 1; y++)
            {
                for (int x = 1; x < w - 1; x++)
                {
                    if (!img[y][x]) continue;
                    var p = Neighbors(x, y);
                    int count = p.Count(v => v);
                    if (count < 2 || count > 6) continue;
                    int transitions = Enumerable.Range(0, 8)
                        .Count(k => !p[k] && p[(k + 1) % 8]);
                    if (transitions != 1) continue;
                    if (step == 0)
                    {
                        if (p[0] && p[2] && p[4]) continue;
                        if (p[2] && p[4] && p[6]) continue;
                    }
                    else
                    {
                        if (p[0] && p[2] && p[6]) continue;
                        if (p[0] && p[4] && p[6]) continue;
                    }
                    toRemove.Add((x, y));
                }
            }
            foreach (var (x, y) in toRemove)
            {
                img[y][x] = false;
                changed = true;
            }
        }
    }
    var result = new List<(int, int, int)>();
    for (int y = 0; y < h; y++)
        for (int x = 0; x < w; x++)
            if (img[y][x]) result.Add((x, y, dist[y][x]));
    return result;
}
```
