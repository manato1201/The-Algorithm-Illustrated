---
name: バグアルゴリズム
category: 制御・ロボティクス
subcategory: 経路計画
complexity: O(壁の長さ)
summary: 目標へまっすぐ進み、壁に当たったら壁伝いに進んで、行けるようになったらまた直線に戻る。
---

## 概要

地図を持たない、触る感覚だけの小さなロボットでも目標に着けるだろうか。1987 年、ルメルスキーとステパノフは、虫のような単純な動きでも、行ける道があれば必ず着くことを証明した。目標への直線を覚えておき、近づいてその線に戻れたときだけ壁を離れるのがこつ。

## 仕組み

1. 目標へ向かう直線の上を進む
2. 壁に当たったら、壁を左手で触るように進む
3. 当たった所より目標に近い位置で直線に戻れたら、壁を離れる

## 特性・トレードオフ

- **長所**: 地図も大きなメモリもいらない
- **弱点**: 道は最短にならない

## 実装例

`bug2(["..........","....##....","....##....","S...##...G","....##....","....##....",".........."])` の結果は `[1,15]`(図と同じ入力)。

```python
def bug2(rows: list[str]) -> list[int]:
    map: list[list[str]] = []
    for r in rows:
        map.append(list(r))
    h = len(map)
    w = len(map[0])
    dy = [0, 1, 0, -1]
    dx = [1, 0, -1, 0]
    y = 0
    gx = 0
    for r in range(h):
        for c in range(w):
            if map[r][c] == "S":
                y = r
            if map[r][c] == "G":
                gx = c
    line = y
    x = 0
    dir = 0
    follow = False
    hit = 0
    steps = 0
    while not (y == line and x == gx) and steps < 60:
        if not follow and map[y][x + 1] == "#":
            follow = True
            hit = x
            dir = 1
        if follow:
            # 左手に壁があるように回る
            for turn in [3, 0, 1, 2]:
                d = (dir + turn) % 4
                ny = y + dy[d]
                nx = x + dx[d]
                if ny >= 0 and ny < h and nx >= 0 and nx < w and map[ny][nx] != "#":
                    dir = d
                    break
            y += dy[dir]
            x += dx[dir]
            if y == line and x > hit:
                follow = False
        else:
            x += 1
        steps += 1
    return [1 if y == line and x == gx else 0, steps]
```

```typescript
function bug2(rows: string[]): number[] {
  const map: string[][] = [];
  for (const r of rows) {
    map.push([...r]);
  }
  const h = map.length;
  const w = map[0].length;
  const dy = [0, 1, 0, -1];
  const dx = [1, 0, -1, 0];
  let y = 0;
  let gx = 0;
  for (let r = 0; r < h; r++) {
    for (let c = 0; c < w; c++) {
      if (map[r][c] === "S") {
        y = r;
      }
      if (map[r][c] === "G") {
        gx = c;
      }
    }
  }
  const line = y;
  let x = 0;
  let dir = 0;
  let follow = false;
  let hit = 0;
  let steps = 0;
  while (!(y === line && x === gx) && steps < 60) {
    if (!follow && map[y][x + 1] === "#") {
      follow = true;
      hit = x;
      dir = 1;
    }
    if (follow) {
      // 左手に壁があるように回る
      for (const turn of [3, 0, 1, 2]) {
        const d = (dir + turn) % 4;
        const ny = y + dy[d];
        const nx = x + dx[d];
        if (ny >= 0 && ny < h && nx >= 0 && nx < w && map[ny][nx] !== "#") {
          dir = d;
          break;
        }
      }
      y += dy[dir];
      x += dx[dir];
      if (y === line && x > hit) {
        follow = false;
      }
    } else {
      x++;
    }
    steps++;
  }
  return [y === line && x === gx ? 1 : 0, steps];
}
```

```cpp
#include <string>
#include <vector>

std::vector<int> bug2(const std::vector<std::string>& rows) {
    std::vector<std::vector<char>> map;
    for (const std::string& r : rows) {
        map.push_back(std::vector<char>(r.begin(), r.end()));
    }
    int h = (int)map.size();
    int w = (int)map[0].size();
    std::vector<int> dy = {0, 1, 0, -1};
    std::vector<int> dx = {1, 0, -1, 0};
    int y = 0;
    int gx = 0;
    for (int r = 0; r < h; r++) {
        for (int c = 0; c < w; c++) {
            if (map[r][c] == 'S') {
                y = r;
            }
            if (map[r][c] == 'G') {
                gx = c;
            }
        }
    }
    int line = y;
    int x = 0;
    int dir = 0;
    bool follow = false;
    int hit = 0;
    int steps = 0;
    while (!(y == line && x == gx) && steps < 60) {
        if (!follow && map[y][x + 1] == '#') {
            follow = true;
            hit = x;
            dir = 1;
        }
        if (follow) {
            // 左手に壁があるように回る
            for (int turn : std::vector<int>{3, 0, 1, 2}) {
                int d = (dir + turn) % 4;
                int ny = y + dy[d];
                int nx = x + dx[d];
                if (ny >= 0 && ny < h && nx >= 0 && nx < w && map[ny][nx] != '#') {
                    dir = d;
                    break;
                }
            }
            y += dy[dir];
            x += dx[dir];
            if (y == line && x > hit) {
                follow = false;
            }
        } else {
            x++;
        }
        steps++;
    }
    return std::vector<int>{y == line && x == gx ? 1 : 0, steps};
}
```

```rust
fn bug2(rows: &[String]) -> Vec<i32> {
    let mut map: Vec<Vec<char>> = vec![];
    for r in rows {
        map.push(r.chars().collect::<Vec<char>>());
    }
    let h = map.len() as i32;
    let w = map[0].len() as i32;
    let dy = vec![0, 1, 0, -1];
    let dx = vec![1, 0, -1, 0];
    let mut y: i32 = 0;
    let mut gx: i32 = 0;
    for r in 0..h {
        for c in 0..w {
            if map[r as usize][c as usize] == 'S' {
                y = r;
            }
            if map[r as usize][c as usize] == 'G' {
                gx = c;
            }
        }
    }
    let line = y;
    let mut x: i32 = 0;
    let mut dir: i32 = 0;
    let mut follow = false;
    let mut hit: i32 = 0;
    let mut steps: i32 = 0;
    while !(y == line && x == gx) && steps < 60 {
        if !follow && map[y as usize][(x + 1) as usize] == '#' {
            follow = true;
            hit = x;
            dir = 1;
        }
        if follow {
            // 左手に壁があるように回る
            for turn in vec![3, 0, 1, 2] {
                let d = (dir + turn) % 4;
                let ny = y + dy[d as usize];
                let nx = x + dx[d as usize];
                if ny >= 0 && ny < h && nx >= 0 && nx < w && map[ny as usize][nx as usize] != '#' {
                    dir = d;
                    break;
                }
            }
            y += dy[dir as usize];
            x += dx[dir as usize];
            if y == line && x > hit {
                follow = false;
            }
        } else {
            x += 1;
        }
        steps += 1;
    }
    vec![if y == line && x == gx { 1 } else { 0 }, steps]
}
```

```csharp
static List<int> Bug2(List<string> rows)
{
    var map = new List<List<char>>();
    foreach (string r in rows)
    {
        map.Add(r.ToList());
    }
    int h = map.Count;
    int w = map[0].Count;
    var dy = new List<int> { 0, 1, 0, -1 };
    var dx = new List<int> { 1, 0, -1, 0 };
    int y = 0;
    int gx = 0;
    for (int r = 0; r < h; r++)
    {
        for (int c = 0; c < w; c++)
        {
            if (map[r][c] == 'S')
            {
                y = r;
            }
            if (map[r][c] == 'G')
            {
                gx = c;
            }
        }
    }
    int line = y;
    int x = 0;
    int dir = 0;
    bool follow = false;
    int hit = 0;
    int steps = 0;
    while (!(y == line && x == gx) && steps < 60)
    {
        if (!follow && map[y][x + 1] == '#')
        {
            follow = true;
            hit = x;
            dir = 1;
        }
        if (follow)
        {
            // 左手に壁があるように回る
            foreach (int turn in new List<int> { 3, 0, 1, 2 }) {
                int d = (dir + turn) % 4;
                int ny = y + dy[d];
                int nx = x + dx[d];
                if (ny >= 0 && ny < h && nx >= 0 && nx < w && map[ny][nx] != '#')
                {
                    dir = d;
                    break;
                }
            }
            y += dy[dir];
            x += dx[dir];
            if (y == line && x > hit)
            {
                follow = false;
            }
        }
        else
        {
            x++;
        }
        steps++;
    }
    return new List<int> { y == line && x == gx ? 1 : 0, steps };
}
```
