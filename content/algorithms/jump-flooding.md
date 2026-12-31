---
name: ジャンプフラッディング法
category: 計算幾何
subcategory: 三角形分割・分割図
complexity: O(n² log n)
summary: 大きな歩幅から順に「いちばん近い種」を伝え合い、ボロノイ図を一気に塗る。
---

## 概要

マスごとに全部の種との距離を比べると、種が多いほど遅い。歩幅を半分ずつにしながら、周り 8 つのマスから種の情報をもらえば、log n 回で全体に行き渡る。GPU が得意な動きなので、画面の縁取りや距離の場を作るのに使われる(2006 年)。

## 仕組み

1. 種のマスに、自分の番号を書く
2. 歩幅を「幅の半分」から始め、各マスが 8 方向の相手の種を調べて、近い方を取る
3. 歩幅を半分にして、1 になるまで続ける

## 特性・トレードオフ

- **計算量**: マスの数 × log(幅)。種の数に関係しない
- **正確さ**: ごくまれに間違えるマスがある

## 実装例

`jumpFlood(8,[[1,1],[6,2],[2,6],[7,7]])` の結果は `[[0,0,0,0,2,2,2,2],[0,0,0,0,2,2,2,2],[0,0,0,0,2,2,2,2],[0,0,0,0,2,2,2,2],[1,1,1,1,2,2,2,2],[1,1,1,1,1,3,3,3],[1,1,1,1,1,3,3,3],[1,1,1,1,1,3,3,3]]`(図と同じ入力)。

```python
def jump_flood(n: int, seeds: list[list[int]]) -> list[list[int]]:
    own = [[-1] * n for _ in range(n)]
    for i in range(len(seeds)):
        own[seeds[i][0]][seeds[i][1]] = i
    step = n // 2
    while step > 0:
        next_ = [row[:] for row in own]
        for y in range(n):
            for x in range(n):
                best = 10**9
                for dy in range(-1, 2):
                    for dx in range(-1, 2):
                        v = y + dy * step
                        u = x + dx * step
                        if v < 0 or v >= n or u < 0 or u >= n or own[v][u] < 0:
                            continue
                        k = own[v][u]
                        d = (seeds[k][0] - y) * (seeds[k][0] - y) + (seeds[k][1] - x) * (seeds[k][1] - x)
                        if d < best:
                            best = d
                            next_[y][x] = k
        own = next_
        step = step // 2
    return own
```

```typescript
function jumpFlood(n: number, seeds: number[][]): number[][] {
  let own = Array.from({ length: n }, () => Array<number>(n).fill(-1));
  for (let i = 0; i < seeds.length; i++) {
    own[seeds[i][0]][seeds[i][1]] = i;
  }
  for (let step = Math.floor(n / 2); step > 0; step = Math.floor(step / 2)) {
    const next = own.map((row) => [...row]);
    for (let y = 0; y < n; y++) {
      for (let x = 0; x < n; x++) {
        let best = 1e9;
        for (let dy = -1; dy <= 1; dy++) {
          for (let dx = -1; dx <= 1; dx++) {
            const v = y + dy * step;
            const u = x + dx * step;
            if (v < 0 || v >= n || u < 0 || u >= n || own[v][u] < 0) {
              continue;
            }
            const k = own[v][u];
            const d = (seeds[k][0] - y) * (seeds[k][0] - y) + (seeds[k][1] - x) * (seeds[k][1] - x);
            if (d < best) {
              best = d;
              next[y][x] = k;
            }
          }
        }
      }
    }
    own = next;
  }
  return own;
}
```

```cpp
#include <vector>

std::vector<std::vector<int>> jumpFlood(int n, const std::vector<std::vector<int>>& seeds) {
    std::vector<std::vector<int>> own(n, std::vector<int>(n, -1));
    for (int i = 0; i < (int)seeds.size(); i++) {
        own[seeds[i][0]][seeds[i][1]] = i;
    }
    for (int step = n / 2; step > 0; step = step / 2) {
        std::vector<std::vector<int>> next = own;
        for (int y = 0; y < n; y++) {
            for (int x = 0; x < n; x++) {
                int best = 1000000000;
                for (int dy = -1; dy <= 1; dy++) {
                    for (int dx = -1; dx <= 1; dx++) {
                        int v = y + dy * step;
                        int u = x + dx * step;
                        if (v < 0 || v >= n || u < 0 || u >= n || own[v][u] < 0) {
                            continue;
                        }
                        int k = own[v][u];
                        int d = (seeds[k][0] - y) * (seeds[k][0] - y) + (seeds[k][1] - x) * (seeds[k][1] - x);
                        if (d < best) {
                            best = d;
                            next[y][x] = k;
                        }
                    }
                }
            }
        }
        own = next;
    }
    return own;
}
```

```rust
fn jump_flood(n: i32, seeds: &[Vec<i32>]) -> Vec<Vec<i32>> {
    let mut own = vec![vec![-1; n as usize]; n as usize];
    for i in 0..seeds.len() as i32 {
        own[seeds[i as usize][0] as usize][seeds[i as usize][1] as usize] = i;
    }
    let mut step = n / 2;
    while step > 0 {
        let mut next = own.clone();
        for y in 0..n {
            for x in 0..n {
                let mut best = 1_000_000_000;
                for dy in -1..=1 {
                    for dx in -1..=1 {
                        let v = y + dy * step;
                        let u = x + dx * step;
                        if v < 0 || v >= n || u < 0 || u >= n || own[v as usize][u as usize] < 0 {
                            continue;
                        }
                        let k = own[v as usize][u as usize];
                        let d = (seeds[k as usize][0] - y) * (seeds[k as usize][0] - y) + (seeds[k as usize][1] - x) * (seeds[k as usize][1] - x);
                        if d < best {
                            best = d;
                            next[y as usize][x as usize] = k;
                        }
                    }
                }
            }
        }
        own = next.clone();
        step = step / 2;
    }
    own
}
```

```csharp
static List<List<int>> JumpFlood(int n, List<List<int>> seeds)
{
    List<List<int>> own = Enumerable.Range(0, n).Select(_ => Enumerable.Repeat(-1, n).ToList()).ToList();
    for (int i = 0; i < seeds.Count; i++)
    {
        own[seeds[i][0]][seeds[i][1]] = i;
    }
    for (int step = n / 2; step > 0; step = step / 2)
    {
        List<List<int>> next = own.Select(row => new List<int>(row)).ToList();
        for (int y = 0; y < n; y++)
        {
            for (int x = 0; x < n; x++)
            {
                int best = 1_000_000_000;
                for (int dy = -1; dy <= 1; dy++)
                {
                    for (int dx = -1; dx <= 1; dx++)
                    {
                        int v = y + dy * step;
                        int u = x + dx * step;
                        if (v < 0 || v >= n || u < 0 || u >= n || own[v][u] < 0)
                        {
                            continue;
                        }
                        int k = own[v][u];
                        int d = (seeds[k][0] - y) * (seeds[k][0] - y) + (seeds[k][1] - x) * (seeds[k][1] - x);
                        if (d < best)
                        {
                            best = d;
                            next[y][x] = k;
                        }
                    }
                }
            }
        }
        own = next;
    }
    return own;
}
```
