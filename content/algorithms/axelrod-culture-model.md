---
name: アクセルロッドの文化の広がり
category: シミュレーション・群知能
subcategory: セルオートマトン
complexity: "1 歩が O(特徴の数)"
summary: 似ている人ほど付き合い、付き合うとさらに似る。それでも全員が同じにはならず、違う文化のかたまりが残る。
---

## 概要

1997 年、アクセルロッドは「人は付き合うほど似るのに、なぜ違いが消えないのか」を考えた。似ていない相手とは話さない、という当たり前の決まりを足すと、共通点が 1 つもない境目ができ、そこで広がりが止まる。違いが残る仕組みを、とても短い決まりで示した。

## 仕組み

1. くじで 1 人と、そのとなりを選ぶ
2. 同じ特徴の割合を確率として、付き合うかを決める
3. 付き合ったら、違う特徴を 1 つまねる

## 特性・トレードオフ

- **止まるとき**: となりが「全く同じ」か「全く違う」だけになった
- **特徴の種類が多いほど**: 残る文化の数が増える

## 実装例

`culture(9,3,5,6000,4)` の結果は `18`(図と同じ入力)。

```python
def culture(n: int, traits: int, kinds: int, steps: int, seed: int) -> int:
    g = [[0] * traits for _ in range(n * n)]
    s = seed
    for i in range(n * n):
        for k in range(traits):
            s = s * 16807 % 2147483647
            g[i][k] = s // 512 % kinds
    count = 0
    for t in range(steps + 1):
        if t % 400 == 0:
            seen: list[int] = []
            for p in g:
                v = 0
                for q in p:
                    v = v * kinds + q
                if not v in seen:
                    seen.append(v)
            count = len(seen)
        s = s * 16807 % 2147483647
        i = s // 64 % (n * n)
        s = s * 16807 % 2147483647
        d = s // 64 % 4
        y = i // n + (1 if d == 0 else -1 if d == 1 else 0)
        x = i % n + (1 if d == 2 else -1 if d == 3 else 0)
        if y < 0 or x < 0 or y >= n or x >= n:
            continue
        j = y * n + x
        diff: list[int] = []
        for k in range(traits):
            if g[i][k] != g[j][k]:
                diff.append(k)
        s = s * 16807 % 2147483647
        if len(diff) == 0 or s // 64 % traits < len(diff):
            continue
        k = diff[s // 4096 % len(diff)]
        g[i][k] = g[j][k]
    return count
```

```typescript
function culture(n: number, traits: number, kinds: number, steps: number, seed: number): number {
  const g = Array.from({ length: n * n }, () => Array<number>(traits).fill(0));
  let s = seed;
  for (let i = 0; i < n * n; i++) {
    for (let k = 0; k < traits; k++) {
      s = (s * 16807) % 2147483647;
      g[i][k] = Math.floor(s / 512) % kinds;
    }
  }
  let count = 0;
  for (let t = 0; t <= steps; t++) {
    if (t % 400 === 0) {
      const seen: number[] = [];
      for (const p of g) {
        let v = 0;
        for (const q of p) {
          v = v * kinds + q;
        }
        if (!seen.includes(v)) {
          seen.push(v);
        }
      }
      count = seen.length;
    }
    s = (s * 16807) % 2147483647;
    const i = Math.floor(s / 64) % (n * n);
    s = (s * 16807) % 2147483647;
    const d = Math.floor(s / 64) % 4;
    const y = Math.floor(i / n) + (d === 0 ? 1 : d === 1 ? -1 : 0);
    const x = i % n + (d === 2 ? 1 : d === 3 ? -1 : 0);
    if (y < 0 || x < 0 || y >= n || x >= n) {
      continue;
    }
    const j = y * n + x;
    const diff: number[] = [];
    for (let k = 0; k < traits; k++) {
      if (g[i][k] !== g[j][k]) {
        diff.push(k);
      }
    }
    s = (s * 16807) % 2147483647;
    if (diff.length === 0 || Math.floor(s / 64) % traits < diff.length) {
      continue;
    }
    const k = diff[Math.floor(s / 4096) % diff.length];
    g[i][k] = g[j][k];
  }
  return count;
}
```

```cpp
#include <algorithm>
#include <vector>

long long culture(long long n, long long traits, long long kinds, long long steps, long long seed) {
    std::vector<std::vector<long long>> g(n * n, std::vector<long long>(traits, 0));
    long long s = seed;
    for (long long i = 0; i < n * n; i++) {
        for (long long k = 0; k < traits; k++) {
            s = s * 16807 % 2147483647;
            g[i][k] = s / 512 % kinds;
        }
    }
    long long count = 0;
    for (long long t = 0; t <= steps; t++) {
        if (t % 400 == 0) {
            std::vector<long long> seen;
            for (const std::vector<long long>& p : g) {
                long long v = 0;
                for (long long q : p) {
                    v = v * kinds + q;
                }
                if (!(std::find(seen.begin(), seen.end(), v) != seen.end())) {
                    seen.push_back(v);
                }
            }
            count = (long long)seen.size();
        }
        s = s * 16807 % 2147483647;
        long long i = s / 64 % (n * n);
        s = s * 16807 % 2147483647;
        long long d = s / 64 % 4;
        long long y = i / n + (d == 0 ? 1 : d == 1 ? -1 : 0);
        long long x = i % n + (d == 2 ? 1 : d == 3 ? -1 : 0);
        if (y < 0 || x < 0 || y >= n || x >= n) {
            continue;
        }
        long long j = y * n + x;
        std::vector<long long> diff;
        for (long long k = 0; k < traits; k++) {
            if (g[i][k] != g[j][k]) {
                diff.push_back(k);
            }
        }
        s = s * 16807 % 2147483647;
        if ((long long)diff.size() == 0 || s / 64 % traits < (long long)diff.size()) {
            continue;
        }
        long long k = diff[s / 4096 % (long long)diff.size()];
        g[i][k] = g[j][k];
    }
    return count;
}
```

```rust
fn culture(n: i64, traits: i64, kinds: i64, steps: i64, seed: i64) -> i64 {
    let mut g = vec![vec![0; traits as usize]; (n * n) as usize];
    let mut s = seed;
    for i in 0..n * n {
        for k in 0..traits {
            s = s * 16807 % 2147483647;
            g[i as usize][k as usize] = s / 512 % kinds;
        }
    }
    let mut count: i64 = 0;
    for t in 0..=steps {
        if t % 400 == 0 {
            let mut seen: Vec<i64> = vec![];
            for p in &g {
                let mut v: i64 = 0;
                for &q in p {
                    v = v * kinds + q;
                }
                if !seen.contains(&v) {
                    seen.push(v);
                }
            }
            count = seen.len() as i64;
        }
        s = s * 16807 % 2147483647;
        let mut i = s / 64 % (n * n);
        s = s * 16807 % 2147483647;
        let d = s / 64 % 4;
        let y = i / n + (if d == 0 { 1 } else { if d == 1 { -1 } else { 0 } });
        let x = i % n + (if d == 2 { 1 } else { if d == 3 { -1 } else { 0 } });
        if y < 0 || x < 0 || y >= n || x >= n {
            continue;
        }
        let j = y * n + x;
        let mut diff: Vec<i64> = vec![];
        for k in 0..traits {
            if g[i as usize][k as usize] != g[j as usize][k as usize] {
                diff.push(k);
            }
        }
        s = s * 16807 % 2147483647;
        if diff.len() as i64 == 0 || s / 64 % traits < diff.len() as i64 {
            continue;
        }
        let mut k = diff[(s / 4096 % diff.len() as i64) as usize];
        g[i as usize][k as usize] = g[j as usize][k as usize];
    }
    count
}
```

```csharp
static long Culture(long n, long traits, long kinds, long steps, long seed)
{
    List<List<long>> g = Enumerable.Range(0, (int)(n * n)).Select(_ => Enumerable.Repeat((long)0, (int)traits).ToList()).ToList();
    long s = seed;
    for (long i = 0; i < n * n; i++)
    {
        for (long k = 0; k < traits; k++)
        {
            s = s * 16807 % 2147483647;
            g[(int)i][(int)k] = s / 512 % kinds;
        }
    }
    long count = 0;
    for (long t = 0; t <= steps; t++)
    {
        if (t % 400 == 0)
        {
            var seen = new List<long>();
            foreach (List<long> p in g)
            {
                long v = 0;
                foreach (long q in p)
                {
                    v = v * kinds + q;
                }
                if (!seen.Contains(v))
                {
                    seen.Add(v);
                }
            }
            count = seen.Count;
        }
        s = s * 16807 % 2147483647;
        long i = s / 64 % (n * n);
        s = s * 16807 % 2147483647;
        long d = s / 64 % 4;
        long y = i / n + (d == 0 ? 1 : d == 1 ? -1 : 0);
        long x = i % n + (d == 2 ? 1 : d == 3 ? -1 : 0);
        if (y < 0 || x < 0 || y >= n || x >= n)
        {
            continue;
        }
        long j = y * n + x;
        var diff = new List<long>();
        for (long k2 = 0; k2 < traits; k2++)
        {
            if (g[(int)i][(int)k2] != g[(int)j][(int)k2])
            {
                diff.Add(k2);
            }
        }
        s = s * 16807 % 2147483647;
        if (diff.Count == 0 || s / 64 % traits < diff.Count)
        {
            continue;
        }
        long k = diff[(int)(s / 4096 % diff.Count)];
        g[(int)i][(int)k] = g[(int)j][(int)k];
    }
    return count;
}
```
