---
name: 空間の囚人のジレンマ
category: シミュレーション・群知能
subcategory: セルオートマトン
complexity: "1 歩が O(マスの数)"
summary: となりと対戦し、いちばん得をした人のやり方をまねると、裏切りが有利でも、協力のかたまりが生き残る。
---

## 概要

1992 年、ノヴァクとメイは、記憶も作戦もない人たちを格子に並べた。裏切る方が得なのに、となりだけと付き合う世界では、協力する人がかたまって助け合い、消えずに残る。1 人の裏切り者から始めると、万華鏡のような模様が広がることでも有名になった。

## 仕組み

1. まわりの 8 人と自分で、1 回ずつ対戦して得を足す
2. 協力どうしは 1、裏切りが協力から取ると b
3. まわりで最も得をした人のやり方をまねる

## 特性・トレードオフ

- **b が 1.8 と 2 の間**: 協力と裏切りが、ずっと入り乱れる
- **分かること**: 付き合う相手が限られると、協力が育つ

## 実装例

`spatialGame(19,1.85,24)` の結果は `184`(図と同じ入力)。

```python
def spatial_game(n: int, b: float, steps: int) -> int:
    g = [[1] * n for _ in range(n)]
    g[9][9] = 0
    count = n * n - 1
    for t in range(steps):
        gain = [[0.0] * n for _ in range(n)]
        next_ = [[0] * n for _ in range(n)]
        for y in range(n):
            for x in range(n):
                for a in range(y + n - 1, y + n + 1 + 1):
                    for c in range(x + n - 1, x + n + 1 + 1):
                        if g[a % n][c % n] == 1:
                            gain[y][x] += 1.0 if g[y][x] == 1 else b
        count = 0
        for y in range(n):
            for x in range(n):
                best = -1.0
                for a in range(y + n - 1, y + n + 1 + 1):
                    for c in range(x + n - 1, x + n + 1 + 1):
                        if gain[a % n][c % n] > best:
                            best = gain[a % n][c % n]
                            next_[y][x] = g[a % n][c % n]
                count += next_[y][x]
        g = next_
    return count
```

```typescript
function spatialGame(n: number, b: number, steps: number): number {
  let g = Array.from({ length: n }, () => Array<number>(n).fill(1));
  g[9][9] = 0;
  let count = n * n - 1;
  for (let t = 0; t < steps; t++) {
    const gain = Array.from({ length: n }, () => Array<number>(n).fill(0.0));
    const next = Array.from({ length: n }, () => Array<number>(n).fill(0));
    for (let y = 0; y < n; y++) {
      for (let x = 0; x < n; x++) {
        for (let a = y + n - 1; a <= y + n + 1; a++) {
          for (let c = x + n - 1; c <= x + n + 1; c++) {
            if (g[a % n][c % n] === 1) {
              gain[y][x] += g[y][x] === 1 ? 1.0 : b;
            }
          }
        }
      }
    }
    count = 0;
    for (let y = 0; y < n; y++) {
      for (let x = 0; x < n; x++) {
        let best = -1.0;
        for (let a = y + n - 1; a <= y + n + 1; a++) {
          for (let c = x + n - 1; c <= x + n + 1; c++) {
            if (gain[a % n][c % n] > best) {
              best = gain[a % n][c % n];
              next[y][x] = g[a % n][c % n];
            }
          }
        }
        count += next[y][x];
      }
    }
    g = next;
  }
  return count;
}
```

```cpp
#include <vector>

int spatialGame(int n, double b, int steps) {
    std::vector<std::vector<int>> g(n, std::vector<int>(n, 1));
    g[9][9] = 0;
    int count = n * n - 1;
    for (int t = 0; t < steps; t++) {
        std::vector<std::vector<double>> gain(n, std::vector<double>(n, 0.0));
        std::vector<std::vector<int>> next(n, std::vector<int>(n, 0));
        for (int y = 0; y < n; y++) {
            for (int x = 0; x < n; x++) {
                for (int a = y + n - 1; a <= y + n + 1; a++) {
                    for (int c = x + n - 1; c <= x + n + 1; c++) {
                        if (g[a % n][c % n] == 1) {
                            gain[y][x] += g[y][x] == 1 ? 1.0 : b;
                        }
                    }
                }
            }
        }
        count = 0;
        for (int y = 0; y < n; y++) {
            for (int x = 0; x < n; x++) {
                double best = -1.0;
                for (int a = y + n - 1; a <= y + n + 1; a++) {
                    for (int c = x + n - 1; c <= x + n + 1; c++) {
                        if (gain[a % n][c % n] > best) {
                            best = gain[a % n][c % n];
                            next[y][x] = g[a % n][c % n];
                        }
                    }
                }
                count += next[y][x];
            }
        }
        g = next;
    }
    return count;
}
```

```rust
fn spatial_game(n: i32, b: f64, steps: i32) -> i32 {
    let mut g = vec![vec![1; n as usize]; n as usize];
    g[9][9] = 0;
    let mut count = n * n - 1;
    for t in 0..steps {
        let mut gain = vec![vec![0.0_f64; n as usize]; n as usize];
        let mut next = vec![vec![0; n as usize]; n as usize];
        for y in 0..n {
            for x in 0..n {
                for a in y + n - 1..=y + n + 1 {
                    for c in x + n - 1..=x + n + 1 {
                        if g[(a % n) as usize][(c % n) as usize] == 1 {
                            gain[y as usize][x as usize] += if g[y as usize][x as usize] == 1 { 1.0 } else { b };
                        }
                    }
                }
            }
        }
        count = 0;
        for y in 0..n {
            for x in 0..n {
                let mut best: f64 = -1.0;
                for a in y + n - 1..=y + n + 1 {
                    for c in x + n - 1..=x + n + 1 {
                        if gain[(a % n) as usize][(c % n) as usize] > best {
                            best = gain[(a % n) as usize][(c % n) as usize];
                            next[y as usize][x as usize] = g[(a % n) as usize][(c % n) as usize];
                        }
                    }
                }
                count += next[y as usize][x as usize];
            }
        }
        g = next.clone();
    }
    count
}
```

```csharp
static int SpatialGame(int n, double b, int steps)
{
    List<List<int>> g = Enumerable.Range(0, n).Select(_ => Enumerable.Repeat(1, n).ToList()).ToList();
    g[9][9] = 0;
    int count = n * n - 1;
    for (int t = 0; t < steps; t++)
    {
        List<List<double>> gain = Enumerable.Range(0, n).Select(_ => Enumerable.Repeat(0.0, n).ToList()).ToList();
        List<List<int>> next = Enumerable.Range(0, n).Select(_ => Enumerable.Repeat(0, n).ToList()).ToList();
        for (int y = 0; y < n; y++)
        {
            for (int x = 0; x < n; x++)
            {
                for (int a = y + n - 1; a <= y + n + 1; a++)
                {
                    for (int c = x + n - 1; c <= x + n + 1; c++)
                    {
                        if (g[a % n][c % n] == 1)
                        {
                            gain[y][x] += g[y][x] == 1 ? 1.0 : b;
                        }
                    }
                }
            }
        }
        count = 0;
        for (int y = 0; y < n; y++)
        {
            for (int x = 0; x < n; x++)
            {
                double best = -1.0;
                for (int a = y + n - 1; a <= y + n + 1; a++)
                {
                    for (int c = x + n - 1; c <= x + n + 1; c++)
                    {
                        if (gain[a % n][c % n] > best)
                        {
                            best = gain[a % n][c % n];
                            next[y][x] = g[a % n][c % n];
                        }
                    }
                }
                count += next[y][x];
            }
        }
        g = next;
    }
    return count;
}
```
