---
name: ワーンスドルフの規則
category: 探索
subcategory: グラフ・経路探索
complexity: およそ O(マスの数)
summary: ナイトの巡歴を、「次に行ける先が最も少ないマスへ進む」規則で解く。
---

## 概要

ナイトの動きで全部のマスを 1 回ずつ回るパズル。しらみつぶしでは、8×8 でも終わらない。1823 年に出されたこの規則は、行きにくいマスから先に片づけるという欲張りな方法で、後戻りなしにほとんど成功する。

## 仕組み

1. いまのマスから、行けるマスをすべて挙げる
2. それぞれについて、そこからさらに行ける数を数える
3. その数が最も少ないマスへ進む

## 特性・トレードオフ

- **計算量**: 1 手ごとに一定の手間なので、マスの数に比例
- **確実か**: 盤が大きいと失敗することがある。同点の選び方で変わる
- **考え方**: 「選べる手が少ない所から決める」は、制約を解くときの定石

## 実装例

`knightsTour(5)` の結果は `[[0,13,8,19,2],[23,18,1,14,9],[12,7,24,3,20],[17,22,5,10,15],[6,11,16,21,4]]`(図と同じ入力)。

```python
JR = [-2, -1, 1, 2, 2, 1, -1, -2]
JC = [1, 2, 2, 1, -1, -2, -2, -1]


def exits(b: list[list[int]], r: int, c: int) -> list[list[int]]:
    out: list[list[int]] = []
    for k in range(8):
        y = r + JR[k]
        x = c + JC[k]
        if y >= 0 and y < len(b) and x >= 0 and x < len(b) and b[y][x] < 0:
            out.append([y, x])
    return out


def knights_tour(size: int) -> list[list[int]]:
    b = [[-1] * size for _ in range(size)]
    r = 0
    c = 0
    b[0][0] = 0
    for step in range(1, size * size):
        next_ = exits(b, r, c)
        best = -1
        fewest = 10**9
        for i in range(len(next_)):
            ways = len(exits(b, next_[i][0], next_[i][1]))
            if ways < fewest:
                fewest = ways
                best = i
        r = next_[best][0]
        c = next_[best][1]
        b[r][c] = step
    return b
```

```typescript
const JR: number[] = [-2, -1, 1, 2, 2, 1, -1, -2];
const JC: number[] = [1, 2, 2, 1, -1, -2, -2, -1];

function exits(b: number[][], r: number, c: number): number[][] {
  const out: number[][] = [];
  for (let k = 0; k < 8; k++) {
    const y = r + JR[k];
    const x = c + JC[k];
    if (y >= 0 && y < b.length && x >= 0 && x < b.length && b[y][x] < 0) {
      out.push([y, x]);
    }
  }
  return out;
}

function knightsTour(size: number): number[][] {
  const b = Array.from({ length: size }, () => Array<number>(size).fill(-1));
  let r = 0;
  let c = 0;
  b[0][0] = 0;
  for (let step = 1; step < size * size; step++) {
    const next = exits(b, r, c);
    let best = -1;
    let fewest = 1e9;
    for (let i = 0; i < next.length; i++) {
      const ways = exits(b, next[i][0], next[i][1]).length;
      if (ways < fewest) {
        fewest = ways;
        best = i;
      }
    }
    r = next[best][0];
    c = next[best][1];
    b[r][c] = step;
  }
  return b;
}
```

```cpp
#include <vector>

const std::vector<int> JR = {-2, -1, 1, 2, 2, 1, -1, -2};
const std::vector<int> JC = {1, 2, 2, 1, -1, -2, -2, -1};

std::vector<std::vector<int>> exits(const std::vector<std::vector<int>>& b, int r, int c) {
    std::vector<std::vector<int>> out;
    for (int k = 0; k < 8; k++) {
        int y = r + JR[k];
        int x = c + JC[k];
        if (y >= 0 && y < (int)b.size() && x >= 0 && x < (int)b.size() && b[y][x] < 0) {
            out.push_back(std::vector<int>{y, x});
        }
    }
    return out;
}

std::vector<std::vector<int>> knightsTour(int size) {
    std::vector<std::vector<int>> b(size, std::vector<int>(size, -1));
    int r = 0;
    int c = 0;
    b[0][0] = 0;
    for (int step = 1; step < size * size; step++) {
        std::vector<std::vector<int>> next = exits(b, r, c);
        int best = -1;
        int fewest = 1000000000;
        for (int i = 0; i < (int)next.size(); i++) {
            int ways = (int)exits(b, next[i][0], next[i][1]).size();
            if (ways < fewest) {
                fewest = ways;
                best = i;
            }
        }
        r = next[best][0];
        c = next[best][1];
        b[r][c] = step;
    }
    return b;
}
```

```rust
const JR: &[i32] = &[-2, -1, 1, 2, 2, 1, -1, -2];
const JC: &[i32] = &[1, 2, 2, 1, -1, -2, -2, -1];

fn exits(b: &[Vec<i32>], r: i32, c: i32) -> Vec<Vec<i32>> {
    let mut out: Vec<Vec<i32>> = vec![];
    for k in 0..8 {
        let y = r + JR[k as usize];
        let x = c + JC[k as usize];
        if y >= 0 && y < b.len() as i32 && x >= 0 && x < b.len() as i32 && b[y as usize][x as usize] < 0 {
            out.push(vec![y, x]);
        }
    }
    out
}

fn knights_tour(size: i32) -> Vec<Vec<i32>> {
    let mut b = vec![vec![-1; size as usize]; size as usize];
    let mut r: i32 = 0;
    let mut c: i32 = 0;
    b[0][0] = 0;
    for step in 1..size * size {
        let next = exits(&b, r, c);
        let mut best: i32 = -1;
        let mut fewest = 1_000_000_000;
        for i in 0..next.len() as i32 {
            let ways = exits(&b, next[i as usize][0], next[i as usize][1]).len() as i32;
            if ways < fewest {
                fewest = ways;
                best = i;
            }
        }
        r = next[best as usize][0];
        c = next[best as usize][1];
        b[r as usize][c as usize] = step;
    }
    b
}
```

```csharp
static readonly List<int> JR = new List<int> { -2, -1, 1, 2, 2, 1, -1, -2 };
static readonly List<int> JC = new List<int> { 1, 2, 2, 1, -1, -2, -2, -1 };

static List<List<int>> Exits(List<List<int>> b, int r, int c)
{
    var @out = new List<List<int>>();
    for (int k = 0; k < 8; k++)
    {
        int y = r + JR[k];
        int x = c + JC[k];
        if (y >= 0 && y < b.Count && x >= 0 && x < b.Count && b[y][x] < 0)
        {
            @out.Add(new List<int> { y, x });
        }
    }
    return @out;
}

static List<List<int>> KnightsTour(int size)
{
    List<List<int>> b = Enumerable.Range(0, size).Select(_ => Enumerable.Repeat(-1, size).ToList()).ToList();
    int r = 0;
    int c = 0;
    b[0][0] = 0;
    for (int step = 1; step < size * size; step++)
    {
        List<List<int>> next = Exits(b, r, c);
        int best = -1;
        int fewest = 1_000_000_000;
        for (int i = 0; i < next.Count; i++)
        {
            int ways = Exits(b, next[i][0], next[i][1]).Count;
            if (ways < fewest)
            {
                fewest = ways;
                best = i;
            }
        }
        r = next[best][0];
        c = next[best][1];
        b[r][c] = step;
    }
    return b;
}
```
