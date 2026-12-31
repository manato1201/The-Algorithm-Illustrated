---
name: マインスイーパーの論理推理
category: ゲーム
subcategory: ゲームAI・意思決定
complexity: "1 回が O(マスの数)"
summary: 数字と「まだ開けていないとなりのマスの数」を比べ、必ず地雷・必ず安全と言えるマスを決めていく。
---

## 概要

地雷の場所を当てる遊びは、広く一般の形では「解けるかを決めるのがとても難しい問題」だと 2000 年に証明された。しかし、数字 1 つだけを見る単純な決まりを、変わらなくなるまでくり返すだけでも、多くの場面を解ける。決まりを何度も当てはめて答えを広げる考え方の、分かりやすい例。

## 仕組み

1. 数字 − 見つけた地雷 = 残りの未確定の数 なら、全部が地雷
2. 数字 = 見つけた地雷の数 なら、残りは全部安全
3. 安全なマスを開け、変わらなくなるまでくり返す

## 特性・トレードオフ

- **弱点**: 数字 2 つを組み合わせて分かる形は、解けない
- **発展**: 2 つの数字の差を取る、地雷の確率を計算する

## 実装例

`mineSolver(["..*...","...*..","..**..","......","*.....",".*...."],[0,5])` の結果は `36`(図と同じ入力)。

```python
def mine_solver(rows: list[str], start: list[int]) -> int:
    h = len(rows)
    map: list[list[str]] = []
    for r in rows:
        map.append(list(r))
    w = len(map[0])
    # -1 = まだ、-2 = 地雷、0 以上 = 開けたマスの数字
    see = [[-1] * w for _ in range(h)]
    open = [start[0] * w + start[1]]
    known = 0
    while True:
        while len(open) > 0:
            v = open.pop()
            y = v // w
            x = v % w
            if see[y][x] != -1:
                continue
            c = 0
            for a in range(max(0, y - 1), min(h, y + 2)):
                for b in range(max(0, x - 1), min(w, x + 2)):
                    if map[a][b] == "*":
                        c += 1
            see[y][x] = c
            known += 1
        done = True
        y = 0
        while y < h and done:
            x = 0
            while x < w and done:
                if see[y][x] < 0:
                    x += 1
                    continue
                mine = 0
                rest: list[int] = []
                for a in range(max(0, y - 1), min(h, y + 2)):
                    for b in range(max(0, x - 1), min(w, x + 2)):
                        if see[a][b] == -2:
                            mine += 1
                        if see[a][b] == -1:
                            rest.append(a * w + b)
                if len(rest) == 0:
                    x += 1
                    continue
                if mine == see[y][x]:
                    for v in rest:
                        open.append(v)
                    done = False
                elif see[y][x] - mine == len(rest):
                    for v in rest:
                        see[v // w][v % w] = -2
                    known += len(rest)
                    done = False
                x += 1
            y += 1
        if done:
            break
    return known
```

```typescript
function mineSolver(rows: string[], start: number[]): number {
  const h = rows.length;
  const map: string[][] = [];
  for (const r of rows) {
    map.push([...r]);
  }
  const w = map[0].length;
  // -1 = まだ、-2 = 地雷、0 以上 = 開けたマスの数字
  const see = Array.from({ length: h }, () => Array<number>(w).fill(-1));
  const open = [start[0] * w + start[1]];
  let known = 0;
  while (true) {
    while (open.length > 0) {
      const v = open.pop()!;
      const y = Math.floor(v / w);
      const x = v % w;
      if (see[y][x] !== -1) {
        continue;
      }
      let c = 0;
      for (let a = Math.max(0, y - 1); a < Math.min(h, y + 2); a++) {
        for (let b = Math.max(0, x - 1); b < Math.min(w, x + 2); b++) {
          if (map[a][b] === "*") {
            c++;
          }
        }
      }
      see[y][x] = c;
      known++;
    }
    let done = true;
    for (let y = 0; y < h && done; y++) {
      for (let x = 0; x < w && done; x++) {
        if (see[y][x] < 0) {
          continue;
        }
        let mine = 0;
        const rest: number[] = [];
        for (let a = Math.max(0, y - 1); a < Math.min(h, y + 2); a++) {
          for (let b = Math.max(0, x - 1); b < Math.min(w, x + 2); b++) {
            if (see[a][b] === -2) {
              mine++;
            }
            if (see[a][b] === -1) {
              rest.push(a * w + b);
            }
          }
        }
        if (rest.length === 0) {
          continue;
        }
        if (mine === see[y][x]) {
          for (const v of rest) {
            open.push(v);
          }
          done = false;
        } else if (see[y][x] - mine === rest.length) {
          for (const v of rest) {
            see[Math.floor(v / w)][v % w] = -2;
          }
          known += rest.length;
          done = false;
        }
      }
    }
    if (done) {
      break;
    }
  }
  return known;
}
```

```cpp
#include <algorithm>
#include <string>
#include <vector>

int mineSolver(const std::vector<std::string>& rows, const std::vector<int>& start) {
    int h = (int)rows.size();
    std::vector<std::vector<char>> map;
    for (const std::string& r : rows) {
        map.push_back(std::vector<char>(r.begin(), r.end()));
    }
    int w = (int)map[0].size();
    // -1 = まだ、-2 = 地雷、0 以上 = 開けたマスの数字
    std::vector<std::vector<int>> see(h, std::vector<int>(w, -1));
    std::vector<int> open = {start[0] * w + start[1]};
    int known = 0;
    while (true) {
        while ((int)open.size() > 0) {
            int v = open.back();
            open.pop_back();
            int y = v / w;
            int x = v % w;
            if (see[y][x] != -1) {
                continue;
            }
            int c = 0;
            for (int a = std::max(0, y - 1); a < std::min(h, y + 2); a++) {
                for (int b = std::max(0, x - 1); b < std::min(w, x + 2); b++) {
                    if (map[a][b] == '*') {
                        c++;
                    }
                }
            }
            see[y][x] = c;
            known++;
        }
        bool done = true;
        for (int y = 0; y < h && done; y++) {
            for (int x = 0; x < w && done; x++) {
                if (see[y][x] < 0) {
                    continue;
                }
                int mine = 0;
                std::vector<int> rest;
                for (int a = std::max(0, y - 1); a < std::min(h, y + 2); a++) {
                    for (int b = std::max(0, x - 1); b < std::min(w, x + 2); b++) {
                        if (see[a][b] == -2) {
                            mine++;
                        }
                        if (see[a][b] == -1) {
                            rest.push_back(a * w + b);
                        }
                    }
                }
                if ((int)rest.size() == 0) {
                    continue;
                }
                if (mine == see[y][x]) {
                    for (int v : rest) {
                        open.push_back(v);
                    }
                    done = false;
                } else if (see[y][x] - mine == (int)rest.size()) {
                    for (int v : rest) {
                        see[v / w][v % w] = -2;
                    }
                    known += (int)rest.size();
                    done = false;
                }
            }
        }
        if (done) {
            break;
        }
    }
    return known;
}
```

```rust
fn mine_solver(rows: &[String], start: &[i32]) -> i32 {
    let h = rows.len() as i32;
    let mut map: Vec<Vec<char>> = vec![];
    for r in rows {
        map.push(r.chars().collect::<Vec<char>>());
    }
    let w = map[0].len() as i32;
    // -1 = まだ、-2 = 地雷、0 以上 = 開けたマスの数字
    let mut see = vec![vec![-1; w as usize]; h as usize];
    let mut open = vec![start[0] * w + start[1]];
    let mut known: i32 = 0;
    loop {
        while open.len() as i32 > 0 {
            let v = open.pop().unwrap();
            let mut y = v / w;
            let mut x = v % w;
            if see[y as usize][x as usize] != -1 {
                continue;
            }
            let mut c: i32 = 0;
            for a in 0_i32.max(y - 1)..h.min(y + 2) {
                for b in 0_i32.max(x - 1)..w.min(x + 2) {
                    if map[a as usize][b as usize] == '*' {
                        c += 1;
                    }
                }
            }
            see[y as usize][x as usize] = c;
            known += 1;
        }
        let mut done = true;
        let mut y: i32 = 0;
        while y < h && done {
            let mut x: i32 = 0;
            while x < w && done {
                if see[y as usize][x as usize] < 0 {
                    x += 1;
                    continue;
                }
                let mut mine: i32 = 0;
                let mut rest: Vec<i32> = vec![];
                for a in 0_i32.max(y - 1)..h.min(y + 2) {
                    for b in 0_i32.max(x - 1)..w.min(x + 2) {
                        if see[a as usize][b as usize] == -2 {
                            mine += 1;
                        }
                        if see[a as usize][b as usize] == -1 {
                            rest.push(a * w + b);
                        }
                    }
                }
                if rest.len() as i32 == 0 {
                    x += 1;
                    continue;
                }
                if mine == see[y as usize][x as usize] {
                    for &v in &rest {
                        open.push(v);
                    }
                    done = false;
                } else if see[y as usize][x as usize] - mine == rest.len() as i32 {
                    for &v in &rest {
                        see[(v / w) as usize][(v % w) as usize] = -2;
                    }
                    known += rest.len() as i32;
                    done = false;
                }
                x += 1;
            }
            y += 1;
        }
        if done {
            break;
        }
    }
    known
}
```

```csharp
static int MineSolver(List<string> rows, List<int> start)
{
    int h = rows.Count;
    var map = new List<List<char>>();
    foreach (string r in rows)
    {
        map.Add(r.ToList());
    }
    int w = map[0].Count;
    // -1 = まだ、-2 = 地雷、0 以上 = 開けたマスの数字
    List<List<int>> see = Enumerable.Range(0, h).Select(_ => Enumerable.Repeat(-1, w).ToList()).ToList();
    var open = new List<int> { start[0] * w + start[1] };
    int known = 0;
    while (true)
    {
        while (open.Count > 0)
        {
            int v = open[^1];
            open.RemoveAt(open.Count - 1);
            int y = v / w;
            int x = v % w;
            if (see[y][x] != -1)
            {
                continue;
            }
            int c = 0;
            for (int a = Math.Max(0, y - 1); a < Math.Min(h, y + 2); a++)
            {
                for (int b = Math.Max(0, x - 1); b < Math.Min(w, x + 2); b++)
                {
                    if (map[a][b] == '*')
                    {
                        c++;
                    }
                }
            }
            see[y][x] = c;
            known++;
        }
        bool done = true;
        for (int y = 0; y < h && done; y++)
        {
            for (int x = 0; x < w && done; x++)
            {
                if (see[y][x] < 0)
                {
                    continue;
                }
                int mine = 0;
                var rest = new List<int>();
                for (int a = Math.Max(0, y - 1); a < Math.Min(h, y + 2); a++)
                {
                    for (int b = Math.Max(0, x - 1); b < Math.Min(w, x + 2); b++)
                    {
                        if (see[a][b] == -2)
                        {
                            mine++;
                        }
                        if (see[a][b] == -1)
                        {
                            rest.Add(a * w + b);
                        }
                    }
                }
                if (rest.Count == 0)
                {
                    continue;
                }
                if (mine == see[y][x])
                {
                    foreach (int v in rest)
                    {
                        open.Add(v);
                    }
                    done = false;
                }
                else if (see[y][x] - mine == rest.Count)
                {
                    foreach (int v in rest)
                    {
                        see[v / w][v % w] = -2;
                    }
                    known += rest.Count;
                    done = false;
                }
            }
        }
        if (done)
        {
            break;
        }
    }
    return known;
}
```
