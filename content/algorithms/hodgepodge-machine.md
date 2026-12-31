---
name: ホッジポッジ・マシン
category: シミュレーション・群知能
subcategory: セルオートマトン
complexity: "1 歩が O(マスの数)"
summary: 「健康・感染・病気」の 3 つの決まりで、化学の実験に似た渦巻きの波を作る。
---

## 概要

1951 年、ベロウソフは、色が行ったり来たりする薬の反応を見つけたが、ありえないと言われて論文を断られた。のちに同じ反応で渦巻きが見え、有名になった。1980 年代にゲルハルトとシュスターが作ったこの単純な格子の決まりでも、そっくりな渦が現れる。

## 仕組み

1. 健康なマスは、まわりの感染と病気の数で感染する
2. 感染したマスは、まわりの平均 + g へ進む
3. 病気になったマスは、次に健康へ戻る

## 特性・トレードオフ

- **g が小さい**: ゆっくりした渦
- **見え方**: でたらめな始まりから、渦がひとりでに生まれる

## 実装例

`hodgepodge(18,20,6,48,5)` の結果は `[[0,0,0,0,0,0,0,20,19,15,11,10,13,18,20,0,0,0],[0,0,0,0,0,0,0,20,20,17,13,13,15,20,20,0,0,0],[0,0,0,0,0,0,0,0,20,18,15,14,16,20,20,0,0,0],[0,0,0,0,0,0…`(図と同じ入力)。

```python
def hodgepodge(n: int, sick: int, speed: int, steps: int, seed: int) -> list[list[int]]:
    g = [[0] * n for _ in range(n)]
    s = seed
    for y in range(n):
        for x in range(n):
            s = s * 16807 % 2147483647
            g[y][x] = s // 512 % (sick + 1)
    for t in range(1, steps + 1):
        next_ = [[0] * n for _ in range(n)]
        for y in range(n):
            for x in range(n):
                if g[y][x] == sick:
                    continue
                ill = 0
                bad = 0
                total = 0
                for a in range(y + n - 1, y + n + 1 + 1):
                    for b in range(x + n - 1, x + n + 1 + 1):
                        v = g[a % n][b % n]
                        total += v
                        if v == sick:
                            ill += 1
                        elif v > 0:
                            bad += 1
                if g[y][x] == 0:
                    next_[y][x] = bad // 2 + ill // 3
                else:
                    next_[y][x] = min(sick, total // (ill + bad) + speed)
        g = next_
    return g
```

```typescript
function hodgepodge(n: number, sick: number, speed: number, steps: number, seed: number): number[][] {
  let g = Array.from({ length: n }, () => Array<number>(n).fill(0));
  let s = seed;
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      s = (s * 16807) % 2147483647;
      g[y][x] = Math.floor(s / 512) % (sick + 1);
    }
  }
  for (let t = 1; t <= steps; t++) {
    const next = Array.from({ length: n }, () => Array<number>(n).fill(0));
    for (let y = 0; y < n; y++) {
      for (let x = 0; x < n; x++) {
        if (g[y][x] === sick) {
          continue;
        }
        let ill = 0;
        let bad = 0;
        let total = 0;
        for (let a = y + n - 1; a <= y + n + 1; a++) {
          for (let b = x + n - 1; b <= x + n + 1; b++) {
            const v = g[a % n][b % n];
            total += v;
            if (v === sick) {
              ill++;
            } else if (v > 0) {
              bad++;
            }
          }
        }
        if (g[y][x] === 0) {
          next[y][x] = Math.floor(bad / 2) + Math.floor(ill / 3);
        } else {
          next[y][x] = Math.min(sick, Math.floor(total / (ill + bad)) + speed);
        }
      }
    }
    g = next;
  }
  return g;
}
```

```cpp
#include <algorithm>
#include <vector>

std::vector<std::vector<long long>> hodgepodge(long long n, long long sick, long long speed, long long steps, long long seed) {
    std::vector<std::vector<long long>> g(n, std::vector<long long>(n, 0));
    long long s = seed;
    for (long long y = 0; y < n; y++) {
        for (long long x = 0; x < n; x++) {
            s = s * 16807 % 2147483647;
            g[y][x] = s / 512 % (sick + 1);
        }
    }
    for (long long t = 1; t <= steps; t++) {
        std::vector<std::vector<long long>> next(n, std::vector<long long>(n, 0));
        for (long long y = 0; y < n; y++) {
            for (long long x = 0; x < n; x++) {
                if (g[y][x] == sick) {
                    continue;
                }
                long long ill = 0;
                long long bad = 0;
                long long total = 0;
                for (long long a = y + n - 1; a <= y + n + 1; a++) {
                    for (long long b = x + n - 1; b <= x + n + 1; b++) {
                        long long v = g[a % n][b % n];
                        total += v;
                        if (v == sick) {
                            ill++;
                        } else if (v > 0) {
                            bad++;
                        }
                    }
                }
                if (g[y][x] == 0) {
                    next[y][x] = bad / 2 + ill / 3;
                } else {
                    next[y][x] = std::min<long long>(sick, total / (ill + bad) + speed);
                }
            }
        }
        g = next;
    }
    return g;
}
```

```rust
fn hodgepodge(n: i64, sick: i64, speed: i64, steps: i64, seed: i64) -> Vec<Vec<i64>> {
    let mut g = vec![vec![0; n as usize]; n as usize];
    let mut s = seed;
    for y in 0..n {
        for x in 0..n {
            s = s * 16807 % 2147483647;
            g[y as usize][x as usize] = s / 512 % (sick + 1);
        }
    }
    for t in 1..=steps {
        let mut next = vec![vec![0; n as usize]; n as usize];
        for y in 0..n {
            for x in 0..n {
                if g[y as usize][x as usize] == sick {
                    continue;
                }
                let mut ill: i64 = 0;
                let mut bad: i64 = 0;
                let mut total: i64 = 0;
                for a in y + n - 1..=y + n + 1 {
                    for b in x + n - 1..=x + n + 1 {
                        let v = g[(a % n) as usize][(b % n) as usize];
                        total += v;
                        if v == sick {
                            ill += 1;
                        } else if v > 0 {
                            bad += 1;
                        }
                    }
                }
                if g[y as usize][x as usize] == 0 {
                    next[y as usize][x as usize] = bad / 2 + ill / 3;
                } else {
                    next[y as usize][x as usize] = sick.min(total / (ill + bad) + speed);
                }
            }
        }
        g = next.clone();
    }
    g
}
```

```csharp
static List<List<long>> Hodgepodge(long n, long sick, long speed, long steps, long seed)
{
    List<List<long>> g = Enumerable.Range(0, (int)n).Select(_ => Enumerable.Repeat((long)0, (int)n).ToList()).ToList();
    long s = seed;
    for (long y = 0; y < n; y++)
    {
        for (long x = 0; x < n; x++)
        {
            s = s * 16807 % 2147483647;
            g[(int)y][(int)x] = s / 512 % (sick + 1);
        }
    }
    for (long t = 1; t <= steps; t++)
    {
        List<List<long>> next = Enumerable.Range(0, (int)n).Select(_ => Enumerable.Repeat((long)0, (int)n).ToList()).ToList();
        for (long y = 0; y < n; y++)
        {
            for (long x = 0; x < n; x++)
            {
                if (g[(int)y][(int)x] == sick)
                {
                    continue;
                }
                long ill = 0;
                long bad = 0;
                long total = 0;
                for (long a = y + n - 1; a <= y + n + 1; a++)
                {
                    for (long b = x + n - 1; b <= x + n + 1; b++)
                    {
                        long v = g[(int)(a % n)][(int)(b % n)];
                        total += v;
                        if (v == sick)
                        {
                            ill++;
                        }
                        else if (v > 0)
                        {
                            bad++;
                        }
                    }
                }
                if (g[(int)y][(int)x] == 0)
                {
                    next[(int)y][(int)x] = bad / 2 + ill / 3;
                }
                else
                {
                    next[(int)y][(int)x] = Math.Min(sick, total / (ill + bad) + speed);
                }
            }
        }
        g = next;
    }
    return g;
}
```
