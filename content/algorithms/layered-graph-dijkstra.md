---
name: 層に分けた最短路
category: グラフ
subcategory: 最短路
complexity: O(k·E log V)
summary: 「無料券を k 枚まで使える」のような条件を、グラフを層に複製して解く。
---

## 概要

割引券、乗り換えの回数、燃料の残り。こうした条件があると、同じ点でも状態によって先が変わる。「点と状態の組」を新しい点と見れば、条件は消えて、ふつうの最短路になる。

## 仕組み

1. 点を(場所, 使った枚数)の組にふやす
2. ふつうの移動は同じ層の中、券を使う移動は重み 0 で次の層へ
3. ふつうのダイクストラ法を行う
4. 終点の、どの層でもいちばん短いものが答え

## 特性・トレードオフ

- **計算量**: 点も辺も (k+1) 倍になる
- **使いどころ**: 残りの体力、持っている鍵の集合、曜日や時刻
- **考え方**: 条件を「状態」に入れれば、いつもの方法が使える

## 実装例

`freePass(5,[[0,1,4],[0,2,9],[1,2,3],[1,3,8],[2,3,2],[2,4,10],[3,4,6]],1)` の結果は `7`(図と同じ入力)。

```python
def free_pass(n: int, edges: list[list[int]], k: int) -> int:
    dist = [[10**9] * n for _ in range(k + 1)]
    done = [[0] * n for _ in range(k + 1)]
    dist[0][0] = 0
    while True:
        row = -1
        v = -1
        for i in range(k + 1):
            for j in range(n):
                if done[i][j] == 0 and dist[i][j] < 10**9 and (v < 0 or dist[i][j] < dist[row][v]):
                    row = i
                    v = j
        if v < 0:
            break
        done[row][v] = 1
        for a, b, w in edges:
            if a != v and b != v:
                continue
            to = b if a == v else a
            dist[row][to] = min(dist[row][to], dist[row][v] + w)
            # 券を使うと、重み 0 で次の層へ移る
            if row < k:
                dist[row + 1][to] = min(dist[row + 1][to], dist[row][v])
    best = 10**9
    for i in range(k + 1):
        best = min(best, dist[i][n - 1])
    return best
```

```typescript
function freePass(n: number, edges: number[][], k: number): number {
  const dist = Array.from({ length: k + 1 }, () => Array<number>(n).fill(1e9));
  const done = Array.from({ length: k + 1 }, () => Array<number>(n).fill(0));
  dist[0][0] = 0;
  while (true) {
    let row = -1;
    let v = -1;
    for (let i = 0; i <= k; i++) {
      for (let j = 0; j < n; j++) {
        if (done[i][j] === 0 && dist[i][j] < 1e9 && (v < 0 || dist[i][j] < dist[row][v])) {
          row = i;
          v = j;
        }
      }
    }
    if (v < 0) {
      break;
    }
    done[row][v] = 1;
    for (const [a, b, w] of edges) {
      if (a !== v && b !== v) {
        continue;
      }
      const to = a === v ? b : a;
      dist[row][to] = Math.min(dist[row][to], dist[row][v] + w);
      // 券を使うと、重み 0 で次の層へ移る
      if (row < k) {
        dist[row + 1][to] = Math.min(dist[row + 1][to], dist[row][v]);
      }
    }
  }
  let best = 1e9;
  for (let i = 0; i <= k; i++) {
    best = Math.min(best, dist[i][n - 1]);
  }
  return best;
}
```

```cpp
#include <algorithm>
#include <vector>

int freePass(int n, const std::vector<std::vector<int>>& edges, int k) {
    std::vector<std::vector<int>> dist(k + 1, std::vector<int>(n, 1000000000));
    std::vector<std::vector<int>> done(k + 1, std::vector<int>(n, 0));
    dist[0][0] = 0;
    while (true) {
        int row = -1;
        int v = -1;
        for (int i = 0; i <= k; i++) {
            for (int j = 0; j < n; j++) {
                if (done[i][j] == 0 && dist[i][j] < 1000000000 && (v < 0 || dist[i][j] < dist[row][v])) {
                    row = i;
                    v = j;
                }
            }
        }
        if (v < 0) {
            break;
        }
        done[row][v] = 1;
        for (const auto& item : edges) {
            int a = item[0], b = item[1], w = item[2];
            if (a != v && b != v) {
                continue;
            }
            int to = a == v ? b : a;
            dist[row][to] = std::min(dist[row][to], dist[row][v] + w);
            // 券を使うと、重み 0 で次の層へ移る
            if (row < k) {
                dist[row + 1][to] = std::min(dist[row + 1][to], dist[row][v]);
            }
        }
    }
    int best = 1000000000;
    for (int i = 0; i <= k; i++) {
        best = std::min(best, dist[i][n - 1]);
    }
    return best;
}
```

```rust
fn free_pass(n: i32, edges: &[Vec<i32>], k: i32) -> i32 {
    let mut dist = vec![vec![1_000_000_000; n as usize]; (k + 1) as usize];
    let mut done = vec![vec![0; n as usize]; (k + 1) as usize];
    dist[0][0] = 0;
    loop {
        let mut row: i32 = -1;
        let mut v: i32 = -1;
        for i in 0..=k {
            for j in 0..n {
                if done[i as usize][j as usize] == 0 && dist[i as usize][j as usize] < 1_000_000_000 && (v < 0 || dist[i as usize][j as usize] < dist[row as usize][v as usize]) {
                    row = i;
                    v = j;
                }
            }
        }
        if v < 0 {
            break;
        }
        done[row as usize][v as usize] = 1;
        for item in edges {
            let (a, b, w) = (item[0], item[1], item[2]);
            if a != v && b != v {
                continue;
            }
            let to = if a == v { b } else { a };
            dist[row as usize][to as usize] = dist[row as usize][to as usize].min(dist[row as usize][v as usize] + w);
            // 券を使うと、重み 0 で次の層へ移る
            if row < k {
                dist[(row + 1) as usize][to as usize] = dist[(row + 1) as usize][to as usize].min(dist[row as usize][v as usize]);
            }
        }
    }
    let mut best = 1_000_000_000;
    for i in 0..=k {
        best = best.min(dist[i as usize][(n - 1) as usize]);
    }
    best
}
```

```csharp
static int FreePass(int n, List<List<int>> edges, int k)
{
    List<List<int>> dist = Enumerable.Range(0, k + 1).Select(_ => Enumerable.Repeat(1_000_000_000, n).ToList()).ToList();
    List<List<int>> done = Enumerable.Range(0, k + 1).Select(_ => Enumerable.Repeat(0, n).ToList()).ToList();
    dist[0][0] = 0;
    while (true)
    {
        int row = -1;
        int v = -1;
        for (int i = 0; i <= k; i++)
        {
            for (int j = 0; j < n; j++)
            {
                if (done[i][j] == 0 && dist[i][j] < 1_000_000_000 && (v < 0 || dist[i][j] < dist[row][v]))
                {
                    row = i;
                    v = j;
                }
            }
        }
        if (v < 0)
        {
            break;
        }
        done[row][v] = 1;
        foreach (var item in edges)
        {
            int a = item[0], b = item[1], w = item[2];
            if (a != v && b != v)
            {
                continue;
            }
            int to = a == v ? b : a;
            dist[row][to] = Math.Min(dist[row][to], dist[row][v] + w);
            // 券を使うと、重み 0 で次の層へ移る
            if (row < k)
            {
                dist[row + 1][to] = Math.Min(dist[row + 1][to], dist[row][v]);
            }
        }
    }
    int best = 1_000_000_000;
    for (int i = 0; i <= k; i++)
    {
        best = Math.Min(best, dist[i][n - 1]);
    }
    return best;
}
```
