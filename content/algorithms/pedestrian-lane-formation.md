---
name: 歩行者の列の形成
category: シミュレーション・群知能
subcategory: 群れ行動シミュレーション
complexity: "1 歩が O(人数)"
summary: 正面をふさがれたら空いている横へずれる、という決まりだけで、逆向きの人の流れが自然に列へ分かれる。
---

## 概要

混んだ廊下では、だれも決めていないのに、同じ向きの人どうしが列になって歩く。前の人の後ろなら、よけずに済むからだ。1990 年代から、格子の上の短い決まりでもこの列が現れることが示され、駅の通路や避難の計画を考えるのに使われている。

## 仕組み

1. 前のマスが空いていれば進む
2. 逆向きの人がいれば、空いている横へずれる
3. 後ろに同じ向きの人が続き、列が育つ

## 特性・トレードオフ

- **分かること**: 列ができると、ぶつかる回数が大きく減る
- **混みすぎると**: どちらも動けなくなる境目がある

## 実装例

`lanes(8,22,56,60,5)` の結果は `75`(図と同じ入力)。

```python
def lanes(h: int, w: int, people: int, steps: int, seed: int) -> int:
    g = [[0] * w for _ in range(h)]
    s = seed
    k = 0
    rate = 0
    while k < people:
        s = s * 16807 % 2147483647
        y = s // 64 % h
        x = s // 4096 % w
        if g[y][x] != 0:
            continue
        g[y][x] = 1 if k % 2 == 0 else -1
        k += 1
    for t in range(1, steps + 1):
        next_ = [[0] * w for _ in range(h)]
        ahead = 0
        for i in range(h * w):
            y = i // w
            x = i % w
            v = g[y][x]
            if v == 0:
                continue
            f1 = (x + v + w) % w
            f2 = (x + 2 * v + w) % w
            s = s * 16807 % 2147483647
            side = 1 if s // 64 % 2 == 0 else -1
            a = y
            b = x
            if g[y][f1] == 0 and next_[y][f1] == 0 and g[y][f2] != -v:
                b = f1
            elif g[y][f1] != v:
                # 横のマスのうち、先に逆向きの人がいない方へずれる
                best = -99
                for d in [side, -side]:
                    r = y + d
                    if r < 0 or r >= h or g[r][x] != 0 or next_[r][x] != 0:
                        continue
                    q = 0
                    for m in range(1, 5):
                        q += g[r][(x + m * v + w) % w] * v
                    if q > best:
                        best = q
                        a = r
                if a == y and g[y][f1] == 0 and next_[y][f1] == 0:
                    b = f1
            if next_[a][b] != 0:
                a = y
                b = x
            if b != x:
                ahead += 1
            next_[a][b] = v
        g = next_
        rate = ahead * 100 // people
    return rate
```

```typescript
function lanes(h: number, w: number, people: number, steps: number, seed: number): number {
  let g = Array.from({ length: h }, () => Array<number>(w).fill(0));
  let s = seed;
  let k = 0;
  let rate = 0;
  while (k < people) {
    s = (s * 16807) % 2147483647;
    const y = Math.floor(s / 64) % h;
    const x = Math.floor(s / 4096) % w;
    if (g[y][x] !== 0) {
      continue;
    }
    g[y][x] = k % 2 === 0 ? 1 : -1;
    k++;
  }
  for (let t = 1; t <= steps; t++) {
    const next = Array.from({ length: h }, () => Array<number>(w).fill(0));
    let ahead = 0;
    for (let i = 0; i < h * w; i++) {
      const y = Math.floor(i / w);
      const x = i % w;
      const v = g[y][x];
      if (v === 0) {
        continue;
      }
      const f1 = (x + v + w) % w;
      const f2 = (x + 2 * v + w) % w;
      s = (s * 16807) % 2147483647;
      const side = Math.floor(s / 64) % 2 === 0 ? 1 : -1;
      let a = y;
      let b = x;
      if (g[y][f1] === 0 && next[y][f1] === 0 && g[y][f2] !== -v) {
        b = f1;
      } else if (g[y][f1] !== v) {
        // 横のマスのうち、先に逆向きの人がいない方へずれる
        let best = -99;
        for (const d of [side, -side]) {
          const r = y + d;
          if (r < 0 || r >= h || g[r][x] !== 0 || next[r][x] !== 0) {
            continue;
          }
          let q = 0;
          for (let m = 1; m < 5; m++) {
            q += g[r][(x + m * v + w) % w] * v;
          }
          if (q > best) {
            best = q;
            a = r;
          }
        }
        if (a === y && g[y][f1] === 0 && next[y][f1] === 0) {
          b = f1;
        }
      }
      if (next[a][b] !== 0) {
        a = y;
        b = x;
      }
      if (b !== x) {
        ahead++;
      }
      next[a][b] = v;
    }
    g = next;
    rate = Math.floor(ahead * 100 / people);
  }
  return rate;
}
```

```cpp
#include <vector>

long long lanes(long long h, long long w, long long people, long long steps, long long seed) {
    std::vector<std::vector<long long>> g(h, std::vector<long long>(w, 0));
    long long s = seed;
    long long k = 0;
    long long rate = 0;
    while (k < people) {
        s = s * 16807 % 2147483647;
        long long y = s / 64 % h;
        long long x = s / 4096 % w;
        if (g[y][x] != 0) {
            continue;
        }
        g[y][x] = k % 2 == 0 ? 1 : -1;
        k++;
    }
    for (long long t = 1; t <= steps; t++) {
        std::vector<std::vector<long long>> next(h, std::vector<long long>(w, 0));
        long long ahead = 0;
        for (long long i = 0; i < h * w; i++) {
            long long y = i / w;
            long long x = i % w;
            long long v = g[y][x];
            if (v == 0) {
                continue;
            }
            long long f1 = (x + v + w) % w;
            long long f2 = (x + 2 * v + w) % w;
            s = s * 16807 % 2147483647;
            long long side = s / 64 % 2 == 0 ? 1 : -1;
            long long a = y;
            long long b = x;
            if (g[y][f1] == 0 && next[y][f1] == 0 && g[y][f2] != -v) {
                b = f1;
            } else if (g[y][f1] != v) {
                // 横のマスのうち、先に逆向きの人がいない方へずれる
                long long best = -99;
                for (long long d : std::vector<long long>{side, -side}) {
                    long long r = y + d;
                    if (r < 0 || r >= h || g[r][x] != 0 || next[r][x] != 0) {
                        continue;
                    }
                    long long q = 0;
                    for (long long m = 1; m < 5; m++) {
                        q += g[r][(x + m * v + w) % w] * v;
                    }
                    if (q > best) {
                        best = q;
                        a = r;
                    }
                }
                if (a == y && g[y][f1] == 0 && next[y][f1] == 0) {
                    b = f1;
                }
            }
            if (next[a][b] != 0) {
                a = y;
                b = x;
            }
            if (b != x) {
                ahead++;
            }
            next[a][b] = v;
        }
        g = next;
        rate = ahead * 100 / people;
    }
    return rate;
}
```

```rust
fn lanes(h: i64, w: i64, people: i64, steps: i64, seed: i64) -> i64 {
    let mut g = vec![vec![0; w as usize]; h as usize];
    let mut s = seed;
    let mut k: i64 = 0;
    let mut rate: i64 = 0;
    while k < people {
        s = s * 16807 % 2147483647;
        let y = s / 64 % h;
        let x = s / 4096 % w;
        if g[y as usize][x as usize] != 0 {
            continue;
        }
        g[y as usize][x as usize] = if k % 2 == 0 { 1 } else { -1 };
        k += 1;
    }
    for t in 1..=steps {
        let mut next = vec![vec![0; w as usize]; h as usize];
        let mut ahead: i64 = 0;
        for i in 0..h * w {
            let y = i / w;
            let x = i % w;
            let v = g[y as usize][x as usize];
            if v == 0 {
                continue;
            }
            let f1 = (x + v + w) % w;
            let f2 = (x + 2 * v + w) % w;
            s = s * 16807 % 2147483647;
            let side = if s / 64 % 2 == 0 { 1 } else { -1 };
            let mut a = y;
            let mut b = x;
            if g[y as usize][f1 as usize] == 0 && next[y as usize][f1 as usize] == 0 && g[y as usize][f2 as usize] != -v {
                b = f1;
            } else if g[y as usize][f1 as usize] != v {
                // 横のマスのうち、先に逆向きの人がいない方へずれる
                let mut best: i64 = -99;
                for d in vec![side, -side] {
                    let r = y + d;
                    if r < 0 || r >= h || g[r as usize][x as usize] != 0 || next[r as usize][x as usize] != 0 {
                        continue;
                    }
                    let mut q: i64 = 0;
                    for m in 1..5 {
                        q += g[r as usize][((x + m * v + w) % w) as usize] * v;
                    }
                    if q > best {
                        best = q;
                        a = r;
                    }
                }
                if a == y && g[y as usize][f1 as usize] == 0 && next[y as usize][f1 as usize] == 0 {
                    b = f1;
                }
            }
            if next[a as usize][b as usize] != 0 {
                a = y;
                b = x;
            }
            if b != x {
                ahead += 1;
            }
            next[a as usize][b as usize] = v;
        }
        g = next.clone();
        rate = ahead * 100 / people;
    }
    rate
}
```

```csharp
static long Lanes(long h, long w, long people, long steps, long seed)
{
    List<List<long>> g = Enumerable.Range(0, (int)h).Select(_ => Enumerable.Repeat((long)0, (int)w).ToList()).ToList();
    long s = seed;
    long k = 0;
    long rate = 0;
    while (k < people)
    {
        s = s * 16807 % 2147483647;
        long y = s / 64 % h;
        long x = s / 4096 % w;
        if (g[(int)y][(int)x] != 0)
        {
            continue;
        }
        g[(int)y][(int)x] = k % 2 == 0 ? 1 : -1;
        k++;
    }
    for (long t = 1; t <= steps; t++)
    {
        List<List<long>> next = Enumerable.Range(0, (int)h).Select(_ => Enumerable.Repeat((long)0, (int)w).ToList()).ToList();
        long ahead = 0;
        for (long i = 0; i < h * w; i++)
        {
            long y = i / w;
            long x = i % w;
            long v = g[(int)y][(int)x];
            if (v == 0)
            {
                continue;
            }
            long f1 = (x + v + w) % w;
            long f2 = (x + 2 * v + w) % w;
            s = s * 16807 % 2147483647;
            long side = s / 64 % 2 == 0 ? 1 : -1;
            long a = y;
            long b = x;
            if (g[(int)y][(int)f1] == 0 && next[(int)y][(int)f1] == 0 && g[(int)y][(int)f2] != -v)
            {
                b = f1;
            }
            else if (g[(int)y][(int)f1] != v)
            {
                // 横のマスのうち、先に逆向きの人がいない方へずれる
                long best = -99;
                foreach (long d in new List<long> { side, -side }) {
                    long r = y + d;
                    if (r < 0 || r >= h || g[(int)r][(int)x] != 0 || next[(int)r][(int)x] != 0)
                    {
                        continue;
                    }
                    long q = 0;
                    for (long m = 1; m < 5; m++)
                    {
                        q += g[(int)r][(int)((x + m * v + w) % w)] * v;
                    }
                    if (q > best)
                    {
                        best = q;
                        a = r;
                    }
                }
                if (a == y && g[(int)y][(int)f1] == 0 && next[(int)y][(int)f1] == 0)
                {
                    b = f1;
                }
            }
            if (next[(int)a][(int)b] != 0)
            {
                a = y;
                b = x;
            }
            if (b != x)
            {
                ahead++;
            }
            next[(int)a][(int)b] = v;
        }
        g = next;
        rate = ahead * 100 / people;
    }
    return rate;
}
```
