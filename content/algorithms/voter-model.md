---
name: 投票者モデル
category: シミュレーション・群知能
subcategory: セルオートマトン
complexity: "1 歩が O(1)"
summary: くじで選んだ人が、となりの 1 人の意見をそのまままねる。それだけで、いつか全員が同じ意見になる。
---

## 概要

1973 年ごろ、クリフォードとサドベリーが、生き物の縄張り争いの式として考え、すぐに意見の広がりのモデルとして研究された。説得も多数決もなく、ただまねるだけなのに、意見のかたまりが育ち、境目だけで争いが続く。どちらが残るかの確率は、初めの割合に等しい。

## 仕組み

1. くじで 1 人を選ぶ
2. となりの 4 人から、くじで 1 人を選ぶ
3. その人の意見をまねる。くり返す

## 特性・トレードオフ

- **どちらが残るか**: 確率は、初めの人数の割合
- **かかる時間**: 平らな格子では、およそ N log N 回

## 実装例

`voter(12,3000,8)` の結果は `31`(図と同じ入力)。

```python
def voter(n: int, steps: int, seed: int) -> int:
    g = [[0] * n for _ in range(n)]
    s = seed
    count = 0
    for y in range(n):
        for x in range(n):
            s = s * 16807 % 2147483647
            g[y][x] = s // 512 % 2
            count += g[y][x]
    for t in range(1, steps + 1):
        s = s * 16807 % 2147483647
        p = s // 64 % (n * n)
        s = s * 16807 % 2147483647
        d = s // 64 % 4
        y = p // n
        x = p % n
        a = (y + (1 if d == 0 else n - 1 if d == 1 else 0)) % n
        b = (x + (1 if d == 2 else n - 1 if d == 3 else 0)) % n
        count += g[a][b] - g[y][x]
        g[y][x] = g[a][b]
    return count
```

```typescript
function voter(n: number, steps: number, seed: number): number {
  const g = Array.from({ length: n }, () => Array<number>(n).fill(0));
  let s = seed;
  let count = 0;
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      s = (s * 16807) % 2147483647;
      g[y][x] = Math.floor(s / 512) % 2;
      count += g[y][x];
    }
  }
  for (let t = 1; t <= steps; t++) {
    s = (s * 16807) % 2147483647;
    const p = Math.floor(s / 64) % (n * n);
    s = (s * 16807) % 2147483647;
    const d = Math.floor(s / 64) % 4;
    const y = Math.floor(p / n);
    const x = p % n;
    const a = (y + (d === 0 ? 1 : d === 1 ? n - 1 : 0)) % n;
    const b = (x + (d === 2 ? 1 : d === 3 ? n - 1 : 0)) % n;
    count += g[a][b] - g[y][x];
    g[y][x] = g[a][b];
  }
  return count;
}
```

```cpp
#include <vector>

long long voter(long long n, long long steps, long long seed) {
    std::vector<std::vector<long long>> g(n, std::vector<long long>(n, 0));
    long long s = seed;
    long long count = 0;
    for (long long y = 0; y < n; y++) {
        for (long long x = 0; x < n; x++) {
            s = s * 16807 % 2147483647;
            g[y][x] = s / 512 % 2;
            count += g[y][x];
        }
    }
    for (long long t = 1; t <= steps; t++) {
        s = s * 16807 % 2147483647;
        long long p = s / 64 % (n * n);
        s = s * 16807 % 2147483647;
        long long d = s / 64 % 4;
        long long y = p / n;
        long long x = p % n;
        long long a = (y + (d == 0 ? 1 : d == 1 ? n - 1 : 0)) % n;
        long long b = (x + (d == 2 ? 1 : d == 3 ? n - 1 : 0)) % n;
        count += g[a][b] - g[y][x];
        g[y][x] = g[a][b];
    }
    return count;
}
```

```rust
fn voter(n: i64, steps: i64, seed: i64) -> i64 {
    let mut g = vec![vec![0; n as usize]; n as usize];
    let mut s = seed;
    let mut count: i64 = 0;
    for y in 0..n {
        for x in 0..n {
            s = s * 16807 % 2147483647;
            g[y as usize][x as usize] = s / 512 % 2;
            count += g[y as usize][x as usize];
        }
    }
    for t in 1..=steps {
        s = s * 16807 % 2147483647;
        let p = s / 64 % (n * n);
        s = s * 16807 % 2147483647;
        let d = s / 64 % 4;
        let mut y = p / n;
        let mut x = p % n;
        let a = (y + (if d == 0 { 1 } else { if d == 1 { n - 1 } else { 0 } })) % n;
        let b = (x + (if d == 2 { 1 } else { if d == 3 { n - 1 } else { 0 } })) % n;
        count += g[a as usize][b as usize] - g[y as usize][x as usize];
        g[y as usize][x as usize] = g[a as usize][b as usize];
    }
    count
}
```

```csharp
static long Voter(long n, long steps, long seed)
{
    List<List<long>> g = Enumerable.Range(0, (int)n).Select(_ => Enumerable.Repeat((long)0, (int)n).ToList()).ToList();
    long s = seed;
    long count = 0;
    for (long y = 0; y < n; y++)
    {
        for (long x = 0; x < n; x++)
        {
            s = s * 16807 % 2147483647;
            g[(int)y][(int)x] = s / 512 % 2;
            count += g[(int)y][(int)x];
        }
    }
    for (long t = 1; t <= steps; t++)
    {
        s = s * 16807 % 2147483647;
        long p = s / 64 % (n * n);
        s = s * 16807 % 2147483647;
        long d = s / 64 % 4;
        long y = p / n;
        long x = p % n;
        long a = (y + (d == 0 ? 1 : d == 1 ? n - 1 : 0)) % n;
        long b = (x + (d == 2 ? 1 : d == 3 ? n - 1 : 0)) % n;
        count += g[(int)a][(int)b] - g[(int)y][(int)x];
        g[(int)y][(int)x] = g[(int)a][(int)b];
    }
    return count;
}
```
