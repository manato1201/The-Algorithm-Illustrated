---
name: 行き止まり埋め
category: 探索
subcategory: グラフ・経路探索
complexity: O(マスの数)
summary: 行き止まりを次々に埋めていくと、最後に出口までの道だけが残る。
---

## 概要

紙の迷路を手で解くとき、行き止まりを塗りつぶしていく方法。探索のように歩き回らず、全体を見て「道になりえない所」を消していく。どのマスから始めても結果は同じなので、並べて一度に処理できる。

## 仕組み

1. 空いている隣が 1 つしかないマス(行き止まり)を探す
2. 入口と出口でなければ、壁にする
3. 埋めたことで新しく行き止まりになった隣も、続けて埋める
4. 残ったマスが答えの道

## 特性・トレードオフ

- **計算量**: どのマスも 1 回しか埋めないので O(マスの数)
- **条件**: 輪のある迷路では、輪がすべて残る
- **関係**: グラフから次数 1 の点を取り続ける処理と同じ

## 実装例

`fillDeadEnds(["#########","#S..#...#","###.#.#.#","#...#.#.#","#.###.#.#","#.....#.#","#.###.#.#","#...#.#E#","#########"])` の結果は `[[1,1],[1,2],[1,3],[1,5],[1,6],[1,7],[2,3],[2,5],[2,7],[3,1],[3,2],[3,3],[3,5],[3,7],[4,1],[4,5],[4,7],[5,1],[5,2],[5,3],[5,4],[5,5],[5,7],[6,7],[7,7]]`(図と同じ入力)。

```python
def fill_dead_ends(m: list[str]) -> list[list[int]]:
    g: list[list[str]] = []
    for line in m:
        g.append(list(line))
    changed = True
    while changed:
        changed = False
        dead: list[list[int]] = []
        for r in range(1, len(g) - 1):
            for c in range(1, len(g[0]) - 1):
                if g[r][c] != ".":
                    continue
                ways = 0
                for y, x in [[r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]]:
                    if g[y][x] != "#" and g[y][x] != "x":
                        ways += 1
                if ways <= 1:
                    dead.append([r, c])
        for r, c in dead:
            g[r][c] = "x"
            changed = True
    path: list[list[int]] = []
    for r in range(len(g)):
        for c in range(len(g[0])):
            if g[r][c] != "#" and g[r][c] != "x":
                path.append([r, c])
    return path
```

```typescript
function fillDeadEnds(m: string[]): number[][] {
  const g: string[][] = [];
  for (const line of m) {
    g.push([...line]);
  }
  let changed = true;
  while (changed) {
    changed = false;
    const dead: number[][] = [];
    for (let r = 1; r < g.length - 1; r++) {
      for (let c = 1; c < g[0].length - 1; c++) {
        if (g[r][c] !== ".") {
          continue;
        }
        let ways = 0;
        for (const [y, x] of [[r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]]) {
          if (g[y][x] !== "#" && g[y][x] !== "x") {
            ways++;
          }
        }
        if (ways <= 1) {
          dead.push([r, c]);
        }
      }
    }
    for (const [r, c] of dead) {
      g[r][c] = "x";
      changed = true;
    }
  }
  const path: number[][] = [];
  for (let r = 0; r < g.length; r++) {
    for (let c = 0; c < g[0].length; c++) {
      if (g[r][c] !== "#" && g[r][c] !== "x") {
        path.push([r, c]);
      }
    }
  }
  return path;
}
```

```cpp
#include <string>
#include <vector>

std::vector<std::vector<int>> fillDeadEnds(const std::vector<std::string>& m) {
    std::vector<std::vector<char>> g;
    for (const std::string& line : m) {
        g.push_back(std::vector<char>(line.begin(), line.end()));
    }
    bool changed = true;
    while (changed) {
        changed = false;
        std::vector<std::vector<int>> dead;
        for (int r = 1; r < (int)g.size() - 1; r++) {
            for (int c = 1; c < (int)g[0].size() - 1; c++) {
                if (g[r][c] != '.') {
                    continue;
                }
                int ways = 0;
                for (const auto& item : std::vector<std::vector<int>>{std::vector<int>{r - 1, c}, std::vector<int>{r + 1, c}, std::vector<int>{r, c - 1}, std::vector<int>{r, c + 1}}) {
                    int y = item[0], x = item[1];
                    if (g[y][x] != '#' && g[y][x] != 'x') {
                        ways++;
                    }
                }
                if (ways <= 1) {
                    dead.push_back(std::vector<int>{r, c});
                }
            }
        }
        for (const auto& item2 : dead) {
            int r = item2[0], c = item2[1];
            g[r][c] = 'x';
            changed = true;
        }
    }
    std::vector<std::vector<int>> path;
    for (int r = 0; r < (int)g.size(); r++) {
        for (int c = 0; c < (int)g[0].size(); c++) {
            if (g[r][c] != '#' && g[r][c] != 'x') {
                path.push_back(std::vector<int>{r, c});
            }
        }
    }
    return path;
}
```

```rust
fn fill_dead_ends(m: &[String]) -> Vec<Vec<i32>> {
    let mut g: Vec<Vec<char>> = vec![];
    for line in m {
        g.push(line.chars().collect::<Vec<char>>());
    }
    let mut changed = true;
    while changed {
        changed = false;
        let mut dead: Vec<Vec<i32>> = vec![];
        for r in 1..g.len() as i32 - 1 {
            for c in 1..g[0].len() as i32 - 1 {
                if g[r as usize][c as usize] != '.' {
                    continue;
                }
                let mut ways: i32 = 0;
                for item in vec![vec![r - 1, c], vec![r + 1, c], vec![r, c - 1], vec![r, c + 1]] {
                    let (y, x) = (item[0], item[1]);
                    if g[y as usize][x as usize] != '#' && g[y as usize][x as usize] != 'x' {
                        ways += 1;
                    }
                }
                if ways <= 1 {
                    dead.push(vec![r, c]);
                }
            }
        }
        for item in &dead {
            let (r, c) = (item[0], item[1]);
            g[r as usize][c as usize] = 'x';
            changed = true;
        }
    }
    let mut path: Vec<Vec<i32>> = vec![];
    for r in 0..g.len() as i32 {
        for c in 0..g[0].len() as i32 {
            if g[r as usize][c as usize] != '#' && g[r as usize][c as usize] != 'x' {
                path.push(vec![r, c]);
            }
        }
    }
    path
}
```

```csharp
static List<List<int>> FillDeadEnds(List<string> m)
{
    var g = new List<List<char>>();
    foreach (string line in m)
    {
        g.Add(line.ToList());
    }
    bool changed = true;
    while (changed)
    {
        changed = false;
        var dead = new List<List<int>>();
        for (int r = 1; r < g.Count - 1; r++)
        {
            for (int c = 1; c < g[0].Count - 1; c++)
            {
                if (g[r][c] != '.')
                {
                    continue;
                }
                int ways = 0;
                foreach (var item in new List<List<int>> { new List<int> { r - 1, c }, new List<int> { r + 1, c }, new List<int> { r, c - 1 }, new List<int> { r, c + 1 } }) {
                    int y = item[0], x = item[1];
                    if (g[y][x] != '#' && g[y][x] != 'x')
                    {
                        ways++;
                    }
                }
                if (ways <= 1)
                {
                    dead.Add(new List<int> { r, c });
                }
            }
        }
        foreach (var item2 in dead)
        {
            int r = item2[0], c = item2[1];
            g[r][c] = 'x';
            changed = true;
        }
    }
    var path = new List<List<int>>();
    for (int r = 0; r < g.Count; r++)
    {
        for (int c = 0; c < g[0].Count; c++)
        {
            if (g[r][c] != '#' && g[r][c] != 'x')
            {
                path.Add(new List<int> { r, c });
            }
        }
    }
    return path;
}
```
