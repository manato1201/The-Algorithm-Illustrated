---
name: ワトール(魚とサメの海)
category: シミュレーション・群知能
subcategory: セルオートマトン
complexity: "1 歩が O(マスの数)"
summary: 魚は動いて増え、サメは魚を食べないと飢える、という決まりだけで、数の波が交互にくり返す。
---

## 概要

1984 年、デュードニーが科学雑誌の連載で紹介した、ドーナツの形をした海の世界。魚が増えるとサメが増え、食べ尽くすとサメが減り、また魚が増える。微分方程式で知られた「食う・食われる」の波が、1 匹ずつを動かすだけでも、ひとりでに現れる。

## 仕組み

1. 魚は空いたとなりへ動き、決まった年になると子を残す
2. サメは、となりに魚がいれば食べて元気になる
3. 食べられないと元気が減り、0 になると死ぬ

## 特性・トレードオフ

- **見え方**: 魚の群れの縁を、サメの帯が追いかける
- **調整**: 増える早さが少し違うだけで、どちらかが滅びる

## 実装例

`wator(16,90,50,28)` の結果は `[75,57]`(図と同じ入力)。

```python
def wator(n: int, steps: int, fish_at: int, seed: int) -> list[int]:
    # 0 = 空、正 = 魚の年、負 = サメの元気
    g = [[0] * n for _ in range(n)]
    s = seed
    for k in range(fish_at):
        s = s * 16807 % 2147483647
        p = s // 64 % (n * n)
        g[p // n][p % n] = -4 if k % 6 == 0 else 1
    fish = 0
    shark = 0
    for t in range(steps):
        done = [[0] * n for _ in range(n)]
        for y in range(n):
            for x in range(n):
                v = g[y][x]
                if v == 0 or done[y][x] == 1:
                    continue
                s = s * 16807 % 2147483647
                turn = s // 64 % 4
                a = -1
                b = -1
                for k in range(4):
                    d = (turn + k) % 4
                    p = (y + (1 if d == 0 else n - 1 if d == 1 else 0)) % n
                    q = (x + (1 if d == 2 else n - 1 if d == 3 else 0)) % n
                    if v < 0 and g[p][q] > 0:
                        a = p
                        b = q
                        break
                    if g[p][q] == 0 and a < 0:
                        a = p
                        b = q
                turn = 0
                if v > 0:
                    old = v + 1
                    g[y][x] = old
                    if a >= 0:
                        g[a][b] = 1 if old > 2 else old
                        done[a][b] = 1
                        g[y][x] = 1 if old > 2 else 0
                else:
                    power = -v - 1
                    if a >= 0 and g[a][b] > 0:
                        power += 2
                    if power <= 0:
                        g[y][x] = 0
                        continue
                    g[y][x] = -power
                    if a >= 0:
                        born = power > 10
                        g[a][b] = -(power // 2) if born else -power
                        done[a][b] = 1
                        g[y][x] = -(power // 2) if born else 0
        fish = 0
        shark = 0
        for r in g:
            for v in r:
                if v > 0:
                    fish += 1
                if v < 0:
                    shark += 1
    return [fish, shark]
```

```typescript
function wator(n: number, steps: number, fishAt: number, seed: number): number[] {
  // 0 = 空、正 = 魚の年、負 = サメの元気
  const g = Array.from({ length: n }, () => Array<number>(n).fill(0));
  let s = seed;
  for (let k = 0; k < fishAt; k++) {
    s = (s * 16807) % 2147483647;
    const p = Math.floor(s / 64) % (n * n);
    g[Math.floor(p / n)][p % n] = k % 6 === 0 ? -4 : 1;
  }
  let fish = 0;
  let shark = 0;
  for (let t = 0; t < steps; t++) {
    const done = Array.from({ length: n }, () => Array<number>(n).fill(0));
    for (let y = 0; y < n; y++) {
      for (let x = 0; x < n; x++) {
        const v = g[y][x];
        if (v === 0 || done[y][x] === 1) {
          continue;
        }
        s = (s * 16807) % 2147483647;
        let turn = Math.floor(s / 64) % 4;
        let a = -1;
        let b = -1;
        for (let k = 0; k < 4; k++) {
          const d = (turn + k) % 4;
          const p = (y + (d === 0 ? 1 : d === 1 ? n - 1 : 0)) % n;
          const q = (x + (d === 2 ? 1 : d === 3 ? n - 1 : 0)) % n;
          if (v < 0 && g[p][q] > 0) {
            a = p;
            b = q;
            break;
          }
          if (g[p][q] === 0 && a < 0) {
            a = p;
            b = q;
          }
        }
        turn = 0;
        if (v > 0) {
          const old = v + 1;
          g[y][x] = old;
          if (a >= 0) {
            g[a][b] = old > 2 ? 1 : old;
            done[a][b] = 1;
            g[y][x] = old > 2 ? 1 : 0;
          }
        } else {
          let power = -v - 1;
          if (a >= 0 && g[a][b] > 0) {
            power += 2;
          }
          if (power <= 0) {
            g[y][x] = 0;
            continue;
          }
          g[y][x] = -power;
          if (a >= 0) {
            const born = power > 10;
            g[a][b] = born ? -Math.floor(power / 2) : -power;
            done[a][b] = 1;
            g[y][x] = born ? -Math.floor(power / 2) : 0;
          }
        }
      }
    }
    fish = 0;
    shark = 0;
    for (const r of g) {
      for (const v of r) {
        if (v > 0) {
          fish++;
        }
        if (v < 0) {
          shark++;
        }
      }
    }
  }
  return [fish, shark];
}
```

```cpp
#include <vector>

std::vector<long long> wator(long long n, long long steps, long long fishAt, long long seed) {
    // 0 = 空、正 = 魚の年、負 = サメの元気
    std::vector<std::vector<long long>> g(n, std::vector<long long>(n, 0));
    long long s = seed;
    for (long long k = 0; k < fishAt; k++) {
        s = s * 16807 % 2147483647;
        long long p = s / 64 % (n * n);
        g[p / n][p % n] = k % 6 == 0 ? -4 : 1;
    }
    long long fish = 0;
    long long shark = 0;
    for (long long t = 0; t < steps; t++) {
        std::vector<std::vector<long long>> done(n, std::vector<long long>(n, 0));
        for (long long y = 0; y < n; y++) {
            for (long long x = 0; x < n; x++) {
                long long v = g[y][x];
                if (v == 0 || done[y][x] == 1) {
                    continue;
                }
                s = s * 16807 % 2147483647;
                long long turn = s / 64 % 4;
                long long a = -1;
                long long b = -1;
                for (long long k = 0; k < 4; k++) {
                    long long d = (turn + k) % 4;
                    long long p = (y + (d == 0 ? 1 : d == 1 ? n - 1 : 0)) % n;
                    long long q = (x + (d == 2 ? 1 : d == 3 ? n - 1 : 0)) % n;
                    if (v < 0 && g[p][q] > 0) {
                        a = p;
                        b = q;
                        break;
                    }
                    if (g[p][q] == 0 && a < 0) {
                        a = p;
                        b = q;
                    }
                }
                turn = 0;
                if (v > 0) {
                    long long old = v + 1;
                    g[y][x] = old;
                    if (a >= 0) {
                        g[a][b] = old > 2 ? 1 : old;
                        done[a][b] = 1;
                        g[y][x] = old > 2 ? 1 : 0;
                    }
                } else {
                    long long power = -v - 1;
                    if (a >= 0 && g[a][b] > 0) {
                        power += 2;
                    }
                    if (power <= 0) {
                        g[y][x] = 0;
                        continue;
                    }
                    g[y][x] = -power;
                    if (a >= 0) {
                        bool born = power > 10;
                        g[a][b] = born ? -(power / 2) : -power;
                        done[a][b] = 1;
                        g[y][x] = born ? -(power / 2) : 0;
                    }
                }
            }
        }
        fish = 0;
        shark = 0;
        for (const std::vector<long long>& r : g) {
            for (long long v : r) {
                if (v > 0) {
                    fish++;
                }
                if (v < 0) {
                    shark++;
                }
            }
        }
    }
    return std::vector<long long>{fish, shark};
}
```

```rust
fn wator(n: i64, steps: i64, fish_at: i64, seed: i64) -> Vec<i64> {
    // 0 = 空、正 = 魚の年、負 = サメの元気
    let mut g = vec![vec![0; n as usize]; n as usize];
    let mut s = seed;
    for k in 0..fish_at {
        s = s * 16807 % 2147483647;
        let p = s / 64 % (n * n);
        g[(p / n) as usize][(p % n) as usize] = if k % 6 == 0 { -4 } else { 1 };
    }
    let mut fish: i64 = 0;
    let mut shark: i64 = 0;
    for t in 0..steps {
        let mut done = vec![vec![0; n as usize]; n as usize];
        for y in 0..n {
            for x in 0..n {
                let v = g[y as usize][x as usize];
                if v == 0 || done[y as usize][x as usize] == 1 {
                    continue;
                }
                s = s * 16807 % 2147483647;
                let mut turn = s / 64 % 4;
                let mut a: i64 = -1;
                let mut b: i64 = -1;
                for k in 0..4 {
                    let d = (turn + k) % 4;
                    let p = (y + (if d == 0 { 1 } else { if d == 1 { n - 1 } else { 0 } })) % n;
                    let q = (x + (if d == 2 { 1 } else { if d == 3 { n - 1 } else { 0 } })) % n;
                    if v < 0 && g[p as usize][q as usize] > 0 {
                        a = p;
                        b = q;
                        break;
                    }
                    if g[p as usize][q as usize] == 0 && a < 0 {
                        a = p;
                        b = q;
                    }
                }
                turn = 0;
                if v > 0 {
                    let old = v + 1;
                    g[y as usize][x as usize] = old;
                    if a >= 0 {
                        g[a as usize][b as usize] = if old > 2 { 1 } else { old };
                        done[a as usize][b as usize] = 1;
                        g[y as usize][x as usize] = if old > 2 { 1 } else { 0 };
                    }
                } else {
                    let mut power = -v - 1;
                    if a >= 0 && g[a as usize][b as usize] > 0 {
                        power += 2;
                    }
                    if power <= 0 {
                        g[y as usize][x as usize] = 0;
                        continue;
                    }
                    g[y as usize][x as usize] = -power;
                    if a >= 0 {
                        let born = power > 10;
                        g[a as usize][b as usize] = if born { -(power / 2) } else { -power };
                        done[a as usize][b as usize] = 1;
                        g[y as usize][x as usize] = if born { -(power / 2) } else { 0 };
                    }
                }
            }
        }
        fish = 0;
        shark = 0;
        for r in &g {
            for &v in r {
                if v > 0 {
                    fish += 1;
                }
                if v < 0 {
                    shark += 1;
                }
            }
        }
    }
    vec![fish, shark]
}
```

```csharp
static List<long> Wator(long n, long steps, long fishAt, long seed)
{
    // 0 = 空、正 = 魚の年、負 = サメの元気
    List<List<long>> g = Enumerable.Range(0, (int)n).Select(_ => Enumerable.Repeat((long)0, (int)n).ToList()).ToList();
    long s = seed;
    for (long k = 0; k < fishAt; k++)
    {
        s = s * 16807 % 2147483647;
        long p = s / 64 % (n * n);
        g[(int)(p / n)][(int)(p % n)] = k % 6 == 0 ? -4 : 1;
    }
    long fish = 0;
    long shark = 0;
    for (long t = 0; t < steps; t++)
    {
        List<List<long>> done = Enumerable.Range(0, (int)n).Select(_ => Enumerable.Repeat((long)0, (int)n).ToList()).ToList();
        for (long y = 0; y < n; y++)
        {
            for (long x = 0; x < n; x++)
            {
                long v = g[(int)y][(int)x];
                if (v == 0 || done[(int)y][(int)x] == 1)
                {
                    continue;
                }
                s = s * 16807 % 2147483647;
                long turn = s / 64 % 4;
                long a = -1;
                long b = -1;
                for (long k = 0; k < 4; k++)
                {
                    long d = (turn + k) % 4;
                    long p = (y + (d == 0 ? 1 : d == 1 ? n - 1 : 0)) % n;
                    long q = (x + (d == 2 ? 1 : d == 3 ? n - 1 : 0)) % n;
                    if (v < 0 && g[(int)p][(int)q] > 0)
                    {
                        a = p;
                        b = q;
                        break;
                    }
                    if (g[(int)p][(int)q] == 0 && a < 0)
                    {
                        a = p;
                        b = q;
                    }
                }
                turn = 0;
                if (v > 0)
                {
                    long old = v + 1;
                    g[(int)y][(int)x] = old;
                    if (a >= 0)
                    {
                        g[(int)a][(int)b] = old > 2 ? 1 : old;
                        done[(int)a][(int)b] = 1;
                        g[(int)y][(int)x] = old > 2 ? 1 : 0;
                    }
                }
                else
                {
                    long power = -v - 1;
                    if (a >= 0 && g[(int)a][(int)b] > 0)
                    {
                        power += 2;
                    }
                    if (power <= 0)
                    {
                        g[(int)y][(int)x] = 0;
                        continue;
                    }
                    g[(int)y][(int)x] = -power;
                    if (a >= 0)
                    {
                        bool born = power > 10;
                        g[(int)a][(int)b] = born ? -(power / 2) : -power;
                        done[(int)a][(int)b] = 1;
                        g[(int)y][(int)x] = born ? -(power / 2) : 0;
                    }
                }
            }
        }
        fish = 0;
        shark = 0;
        foreach (List<long> r in g)
        {
            foreach (long v in r)
            {
                if (v > 0)
                {
                    fish++;
                }
                if (v < 0)
                {
                    shark++;
                }
            }
        }
    }
    return new List<long> { fish, shark };
}
```
