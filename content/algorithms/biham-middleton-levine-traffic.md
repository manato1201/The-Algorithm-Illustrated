---
name: BML 交通モデル
category: シミュレーション・群知能
subcategory: セルオートマトン
complexity: "1 歩が O(マスの数)"
summary: 右へ進む車と上へ進む車が交互に 1 マスずつ動くだけで、車の数がある割合を超えると急に全体が止まる。
---

## 概要

1992 年、ビハムたちは、格子の町の道路を最も単純な決まりにした。運転の上手下手も信号の故障もないのに、車の割合が 3 割ほどを超えると、斜めの渋滞が全体をふさぐ。渋滞は「だれかのせい」ではなく、密度だけで起こりうることを示した有名なモデル。

## 仕組み

1. 奇数の時刻は、右向きの車が前の空いたマスへ進む
2. 偶数の時刻は、上向きの車が進む
3. 前がふさがっていれば待つ。端は反対側につながる

## 特性・トレードオフ

- **少ないとき**: 縞の模様になって、全部が動き続ける
- **多いとき**: 急に全部が止まる

## 実装例

`bml(12,76,60,3)` の結果は `15`(図と同じ入力)。

```python
def bml(n: int, cars: int, steps: int, seed: int) -> int:
    g = [[0] * n for _ in range(n)]
    s = seed
    placed = 0
    rate = 0
    while placed < cars:
        s = s * 16807 % 2147483647
        p = s // 64 % (n * n)
        if g[p // n][p % n] > 0:
            continue
        g[p // n][p % n] = 1 + placed % 2
        placed += 1
    for t in range(steps):
        kind = 1 + t % 2
        next_ = [[0] * n for _ in range(n)]
        moved = 0
        for y in range(n):
            for x in range(n):
                if g[y][x] == 0:
                    continue
                a = y if kind == 1 else (y + n - 1) % n
                b = (x + 1) % n if kind == 1 else x
                if g[y][x] == kind and g[a][b] == 0:
                    next_[a][b] = kind
                    moved += 1
                else:
                    next_[y][x] = g[y][x]
        g = next_
        rate = moved * 200 // cars
    return rate
```

```typescript
function bml(n: number, cars: number, steps: number, seed: number): number {
  let g = Array.from({ length: n }, () => Array<number>(n).fill(0));
  let s = seed;
  let placed = 0;
  let rate = 0;
  while (placed < cars) {
    s = (s * 16807) % 2147483647;
    const p = Math.floor(s / 64) % (n * n);
    if (g[Math.floor(p / n)][p % n] > 0) {
      continue;
    }
    g[Math.floor(p / n)][p % n] = 1 + placed % 2;
    placed++;
  }
  for (let t = 0; t < steps; t++) {
    const kind = 1 + t % 2;
    const next = Array.from({ length: n }, () => Array<number>(n).fill(0));
    let moved = 0;
    for (let y = 0; y < n; y++) {
      for (let x = 0; x < n; x++) {
        if (g[y][x] === 0) {
          continue;
        }
        const a = kind === 1 ? y : (y + n - 1) % n;
        const b = kind === 1 ? (x + 1) % n : x;
        if (g[y][x] === kind && g[a][b] === 0) {
          next[a][b] = kind;
          moved++;
        } else {
          next[y][x] = g[y][x];
        }
      }
    }
    g = next;
    rate = Math.floor(moved * 200 / cars);
  }
  return rate;
}
```

```cpp
#include <vector>

long long bml(long long n, long long cars, long long steps, long long seed) {
    std::vector<std::vector<long long>> g(n, std::vector<long long>(n, 0));
    long long s = seed;
    long long placed = 0;
    long long rate = 0;
    while (placed < cars) {
        s = s * 16807 % 2147483647;
        long long p = s / 64 % (n * n);
        if (g[p / n][p % n] > 0) {
            continue;
        }
        g[p / n][p % n] = 1 + placed % 2;
        placed++;
    }
    for (long long t = 0; t < steps; t++) {
        long long kind = 1 + t % 2;
        std::vector<std::vector<long long>> next(n, std::vector<long long>(n, 0));
        long long moved = 0;
        for (long long y = 0; y < n; y++) {
            for (long long x = 0; x < n; x++) {
                if (g[y][x] == 0) {
                    continue;
                }
                long long a = kind == 1 ? y : (y + n - 1) % n;
                long long b = kind == 1 ? (x + 1) % n : x;
                if (g[y][x] == kind && g[a][b] == 0) {
                    next[a][b] = kind;
                    moved++;
                } else {
                    next[y][x] = g[y][x];
                }
            }
        }
        g = next;
        rate = moved * 200 / cars;
    }
    return rate;
}
```

```rust
fn bml(n: i64, cars: i64, steps: i64, seed: i64) -> i64 {
    let mut g = vec![vec![0; n as usize]; n as usize];
    let mut s = seed;
    let mut placed: i64 = 0;
    let mut rate: i64 = 0;
    while placed < cars {
        s = s * 16807 % 2147483647;
        let p = s / 64 % (n * n);
        if g[(p / n) as usize][(p % n) as usize] > 0 {
            continue;
        }
        g[(p / n) as usize][(p % n) as usize] = 1 + placed % 2;
        placed += 1;
    }
    for t in 0..steps {
        let kind = 1 + t % 2;
        let mut next = vec![vec![0; n as usize]; n as usize];
        let mut moved: i64 = 0;
        for y in 0..n {
            for x in 0..n {
                if g[y as usize][x as usize] == 0 {
                    continue;
                }
                let a = if kind == 1 { y } else { (y + n - 1) % n };
                let b = if kind == 1 { (x + 1) % n } else { x };
                if g[y as usize][x as usize] == kind && g[a as usize][b as usize] == 0 {
                    next[a as usize][b as usize] = kind;
                    moved += 1;
                } else {
                    next[y as usize][x as usize] = g[y as usize][x as usize];
                }
            }
        }
        g = next.clone();
        rate = moved * 200 / cars;
    }
    rate
}
```

```csharp
static long Bml(long n, long cars, long steps, long seed)
{
    List<List<long>> g = Enumerable.Range(0, (int)n).Select(_ => Enumerable.Repeat((long)0, (int)n).ToList()).ToList();
    long s = seed;
    long placed = 0;
    long rate = 0;
    while (placed < cars)
    {
        s = s * 16807 % 2147483647;
        long p = s / 64 % (n * n);
        if (g[(int)(p / n)][(int)(p % n)] > 0)
        {
            continue;
        }
        g[(int)(p / n)][(int)(p % n)] = 1 + placed % 2;
        placed++;
    }
    for (long t = 0; t < steps; t++)
    {
        long kind = 1 + t % 2;
        List<List<long>> next = Enumerable.Range(0, (int)n).Select(_ => Enumerable.Repeat((long)0, (int)n).ToList()).ToList();
        long moved = 0;
        for (long y = 0; y < n; y++)
        {
            for (long x = 0; x < n; x++)
            {
                if (g[(int)y][(int)x] == 0)
                {
                    continue;
                }
                long a = kind == 1 ? y : (y + n - 1) % n;
                long b = kind == 1 ? (x + 1) % n : x;
                if (g[(int)y][(int)x] == kind && g[(int)a][(int)b] == 0)
                {
                    next[(int)a][(int)b] = kind;
                    moved++;
                }
                else
                {
                    next[(int)y][(int)x] = g[(int)y][(int)x];
                }
            }
        }
        g = next;
        rate = moved * 200 / cars;
    }
    return rate;
}
```
