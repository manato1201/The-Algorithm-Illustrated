---
name: 牛耕式の網羅経路
category: 制御・ロボティクス
subcategory: 経路計画
complexity: O(マスの数)
summary: 畑を耕す牛のように、端まで行っては折り返し、残った所へ移りながら、全部の床を通る。
---

## 概要

掃除や草刈りでは、目標に着くことより「全部の場所を通る」ことが大切になる。障害物で分かれた場所を区切り、区切りの中では行ったり来たりすればよい。2000 年ごろ、チョセットたちが、必ず全部を通れる分け方を示した。名前はギリシャ語の「牛の折り返し」から。

## 仕組み

1. いまの列を、進めるところまで進む
2. 端に着いたら、となりのまだの列へ移って逆向きに進む
3. 周りに残りがなければ、いちばん近い残りへ移動する

## 特性・トレードオフ

- **長所**: 曲がる回数が少なく、むだが少ない
- **使いどころ**: 掃除ロボット、農業機械、海底の調査

## 実装例

`coverage(["......","......","..##..","..##..","......"])` の結果は `[26,5]`(図と同じ入力)。

```python
def coverage(rows: list[str]) -> list[int]:
    map: list[list[str]] = []
    for r in rows:
        map.append(list(r))
    h = len(map)
    w = len(map[0])
    seen = [[0] * w for _ in range(h)]
    dy = [1, 0, -1, 0]
    dx = [0, 1, 0, -1]
    y = 0
    x = 0
    down = 1
    count = 1
    walk = 0
    seen[0][0] = 1
    while True:
        ny = y + down
        if ny >= 0 and ny < h and map[ny][x] != "#" and seen[ny][x] == 0:
            y = ny
        else:
            # 上下に進めない。いちばん近い、まだの所を幅優先で探す
            dist = [[-1] * w for _ in range(h)]
            q = [y * w + x]
            dist[y][x] = 0
            to = -1
            while len(q) > 0 and to < 0:
                v = q.pop(0)
                vy = v // w
                vx = v % w
                if seen[vy][vx] == 0:
                    to = v
                for d in [1, 0, 2, 3]:
                    ty = vy + dy[d]
                    tx = vx + dx[d]
                    if ty >= 0 and ty < h and tx >= 0 and tx < w and map[ty][tx] != "#" and dist[ty][tx] < 0:
                        dist[ty][tx] = dist[vy][vx] + 1
                        q.append(ty * w + tx)
            if to < 0:
                break
            y = to // w
            x = to % w
            go = dist[y][x]
            walk += go - 1
            down = 1 if y + 1 < h and map[y + 1][x] != "#" and seen[y + 1][x] == 0 else -1
        seen[y][x] = 1
        count += 1
    return [count, walk]
```

```typescript
function coverage(rows: string[]): number[] {
  const map: string[][] = [];
  for (const r of rows) {
    map.push([...r]);
  }
  const h = map.length;
  const w = map[0].length;
  const seen = Array.from({ length: h }, () => Array<number>(w).fill(0));
  const dy = [1, 0, -1, 0];
  const dx = [0, 1, 0, -1];
  let y = 0;
  let x = 0;
  let down = 1;
  let count = 1;
  let walk = 0;
  seen[0][0] = 1;
  while (true) {
    const ny = y + down;
    if (ny >= 0 && ny < h && map[ny][x] !== "#" && seen[ny][x] === 0) {
      y = ny;
    } else {
      // 上下に進めない。いちばん近い、まだの所を幅優先で探す
      const dist = Array.from({ length: h }, () => Array<number>(w).fill(-1));
      const q = [y * w + x];
      dist[y][x] = 0;
      let to = -1;
      while (q.length > 0 && to < 0) {
        const v = q.shift()!;
        const vy = Math.floor(v / w);
        const vx = v % w;
        if (seen[vy][vx] === 0) {
          to = v;
        }
        for (const d of [1, 0, 2, 3]) {
          const ty = vy + dy[d];
          const tx = vx + dx[d];
          if (ty >= 0 && ty < h && tx >= 0 && tx < w && map[ty][tx] !== "#" && dist[ty][tx] < 0) {
            dist[ty][tx] = dist[vy][vx] + 1;
            q.push(ty * w + tx);
          }
        }
      }
      if (to < 0) {
        break;
      }
      y = Math.floor(to / w);
      x = to % w;
      const go = dist[y][x];
      walk += go - 1;
      down = y + 1 < h && map[y + 1][x] !== "#" && seen[y + 1][x] === 0 ? 1 : -1;
    }
    seen[y][x] = 1;
    count++;
  }
  return [count, walk];
}
```

```cpp
#include <string>
#include <vector>

std::vector<int> coverage(const std::vector<std::string>& rows) {
    std::vector<std::vector<char>> map;
    for (const std::string& r : rows) {
        map.push_back(std::vector<char>(r.begin(), r.end()));
    }
    int h = (int)map.size();
    int w = (int)map[0].size();
    std::vector<std::vector<int>> seen(h, std::vector<int>(w, 0));
    std::vector<int> dy = {1, 0, -1, 0};
    std::vector<int> dx = {0, 1, 0, -1};
    int y = 0;
    int x = 0;
    int down = 1;
    int count = 1;
    int walk = 0;
    seen[0][0] = 1;
    while (true) {
        int ny = y + down;
        if (ny >= 0 && ny < h && map[ny][x] != '#' && seen[ny][x] == 0) {
            y = ny;
        } else {
            // 上下に進めない。いちばん近い、まだの所を幅優先で探す
            std::vector<std::vector<int>> dist(h, std::vector<int>(w, -1));
            std::vector<int> q = {y * w + x};
            dist[y][x] = 0;
            int to = -1;
            while ((int)q.size() > 0 && to < 0) {
                int v = q.front();
                q.erase(q.begin());
                int vy = v / w;
                int vx = v % w;
                if (seen[vy][vx] == 0) {
                    to = v;
                }
                for (int d : std::vector<int>{1, 0, 2, 3}) {
                    int ty = vy + dy[d];
                    int tx = vx + dx[d];
                    if (ty >= 0 && ty < h && tx >= 0 && tx < w && map[ty][tx] != '#' && dist[ty][tx] < 0) {
                        dist[ty][tx] = dist[vy][vx] + 1;
                        q.push_back(ty * w + tx);
                    }
                }
            }
            if (to < 0) {
                break;
            }
            y = to / w;
            x = to % w;
            int go = dist[y][x];
            walk += go - 1;
            down = y + 1 < h && map[y + 1][x] != '#' && seen[y + 1][x] == 0 ? 1 : -1;
        }
        seen[y][x] = 1;
        count++;
    }
    return std::vector<int>{count, walk};
}
```

```rust
fn coverage(rows: &[String]) -> Vec<i32> {
    let mut map: Vec<Vec<char>> = vec![];
    for r in rows {
        map.push(r.chars().collect::<Vec<char>>());
    }
    let h = map.len() as i32;
    let w = map[0].len() as i32;
    let mut seen = vec![vec![0; w as usize]; h as usize];
    let dy = vec![1, 0, -1, 0];
    let dx = vec![0, 1, 0, -1];
    let mut y: i32 = 0;
    let mut x: i32 = 0;
    let mut down: i32 = 1;
    let mut count: i32 = 1;
    let mut walk: i32 = 0;
    seen[0][0] = 1;
    loop {
        let ny = y + down;
        if ny >= 0 && ny < h && map[ny as usize][x as usize] != '#' && seen[ny as usize][x as usize] == 0 {
            y = ny;
        } else {
            // 上下に進めない。いちばん近い、まだの所を幅優先で探す
            let mut dist = vec![vec![-1; w as usize]; h as usize];
            let mut q = vec![y * w + x];
            dist[y as usize][x as usize] = 0;
            let mut to: i32 = -1;
            while q.len() as i32 > 0 && to < 0 {
                let v = q.remove(0);
                let vy = v / w;
                let vx = v % w;
                if seen[vy as usize][vx as usize] == 0 {
                    to = v;
                }
                for d in vec![1, 0, 2, 3] {
                    let ty = vy + dy[d as usize];
                    let tx = vx + dx[d as usize];
                    if ty >= 0 && ty < h && tx >= 0 && tx < w && map[ty as usize][tx as usize] != '#' && dist[ty as usize][tx as usize] < 0 {
                        dist[ty as usize][tx as usize] = dist[vy as usize][vx as usize] + 1;
                        q.push(ty * w + tx);
                    }
                }
            }
            if to < 0 {
                break;
            }
            y = to / w;
            x = to % w;
            let go = dist[y as usize][x as usize];
            walk += go - 1;
            down = if y + 1 < h && map[(y + 1) as usize][x as usize] != '#' && seen[(y + 1) as usize][x as usize] == 0 { 1 } else { -1 };
        }
        seen[y as usize][x as usize] = 1;
        count += 1;
    }
    vec![count, walk]
}
```

```csharp
static List<int> Coverage(List<string> rows)
{
    var map = new List<List<char>>();
    foreach (string r in rows)
    {
        map.Add(r.ToList());
    }
    int h = map.Count;
    int w = map[0].Count;
    List<List<int>> seen = Enumerable.Range(0, h).Select(_ => Enumerable.Repeat(0, w).ToList()).ToList();
    var dy = new List<int> { 1, 0, -1, 0 };
    var dx = new List<int> { 0, 1, 0, -1 };
    int y = 0;
    int x = 0;
    int down = 1;
    int count = 1;
    int walk = 0;
    seen[0][0] = 1;
    while (true)
    {
        int ny = y + down;
        if (ny >= 0 && ny < h && map[ny][x] != '#' && seen[ny][x] == 0)
        {
            y = ny;
        }
        else
        {
            // 上下に進めない。いちばん近い、まだの所を幅優先で探す
            List<List<int>> dist = Enumerable.Range(0, h).Select(_ => Enumerable.Repeat(-1, w).ToList()).ToList();
            var q = new List<int> { y * w + x };
            dist[y][x] = 0;
            int to = -1;
            while (q.Count > 0 && to < 0)
            {
                int v = q[0];
                q.RemoveAt(0);
                int vy = v / w;
                int vx = v % w;
                if (seen[vy][vx] == 0)
                {
                    to = v;
                }
                foreach (int d in new List<int> { 1, 0, 2, 3 }) {
                    int ty = vy + dy[d];
                    int tx = vx + dx[d];
                    if (ty >= 0 && ty < h && tx >= 0 && tx < w && map[ty][tx] != '#' && dist[ty][tx] < 0)
                    {
                        dist[ty][tx] = dist[vy][vx] + 1;
                        q.Add(ty * w + tx);
                    }
                }
            }
            if (to < 0)
            {
                break;
            }
            y = to / w;
            x = to % w;
            int go = dist[y][x];
            walk += go - 1;
            down = y + 1 < h && map[y + 1][x] != '#' && seen[y + 1][x] == 0 ? 1 : -1;
        }
        seen[y][x] = 1;
        count++;
    }
    return new List<int> { count, walk };
}
```
