---
name: くじ順で最近点対を探す
category: 計算幾何
subcategory: 分割統治・走査
complexity: 平均 O(n)
summary: 点をでたらめな順に入れ、いまの最短の幅のマス目で近所だけを調べる。最短が更新されたときだけ、マス目を作り直す。
---

## 概要

最も近い 2 点は、分割統治なら O(n log n) で求まる。1976 年、ラビンは、くじを使えば平均で O(n) になることを示し、くじを使う計算の強さを広く知らせた。i 番目の点で最短が変わる見込みは 2 ÷ i しかないので、作り直しがまれにしか起きないのが理由。

## 仕組み

1. 点をでたらめな順にする
2. いまの最短 d を 1 辺とするマス目に、点を入れていく
3. 新しい点の周りの 9 マスだけを調べる
4. d が縮んだら、マス目を作り直して全部入れ直す

## 特性・トレードオフ

- **1 マスの点の数**: 必ず 4 個以下なので、調べる手間は決まった数で済む

## 実装例

`closestPair([[1.2,6.4],[7.4,1.1],[3.8,3.2],[6.2,6.8],[0.9,1.4],[5.6,4.4],[2.2,4.9],[7.6,4.9],[4.2,6.1],[2.9,1.2],[5.3,1.9],[4.5,3.7],[6.9,2.9],[0.6,3.8]],5)` の結果は `0.8602`(図と同じ入力)。

```python
import math

def closest_pair(p: list[list[float]], seed: int) -> float:
    n = len(p)
    order = list(range(n))
    s = seed
    for i in range(n - 1, 0, -1):
        s = s * 16807 % 2147483647
        j = s // 64 % (i + 1)
        t = order[i]
        order[i] = order[j]
        order[j] = t
    d = math.hypot(p[order[0]][0] - p[order[1]][0], p[order[0]][1] - p[order[1]][1])
    bi = order[0]
    bj = order[1]
    rebuild = 0
    for k in range(2, n):
        v = order[k]
        cx = math.floor(p[v][0] / d)
        cy = math.floor(p[v][1] / d)
        old = d
        for q in range(k):
            w = order[q]
            # 周りの 9 マスにいる点だけを見る
            if abs(math.floor(p[w][0] / old) - cx) > 1 or abs(math.floor(p[w][1] / old) - cy) > 1:
                continue
            e = math.hypot(p[v][0] - p[w][0], p[v][1] - p[w][1])
            if e < d:
                d = e
                bi = v
                bj = w
        if d < old:
            rebuild += 1
    return d
```

```typescript
function closestPair(p: number[][], seed: number): number {
  const n = p.length;
  const order = Array.from({ length: n }, (_, i) => i);
  let s = seed;
  for (let i = n - 1; i > 0; i--) {
    s = (s * 16807) % 2147483647;
    const j = Math.floor(s / 64) % (i + 1);
    const t = order[i];
    order[i] = order[j];
    order[j] = t;
  }
  let d = Math.hypot(p[order[0]][0] - p[order[1]][0], p[order[0]][1] - p[order[1]][1]);
  let bi = order[0];
  let bj = order[1];
  let rebuild = 0;
  for (let k = 2; k < n; k++) {
    const v = order[k];
    const cx = Math.floor(p[v][0] / d);
    const cy = Math.floor(p[v][1] / d);
    const old = d;
    for (let q = 0; q < k; q++) {
      const w = order[q];
      // 周りの 9 マスにいる点だけを見る
      if (Math.abs(Math.floor(p[w][0] / old) - cx) > 1 || Math.abs(Math.floor(p[w][1] / old) - cy) > 1) {
        continue;
      }
      const e = Math.hypot(p[v][0] - p[w][0], p[v][1] - p[w][1]);
      if (e < d) {
        d = e;
        bi = v;
        bj = w;
      }
    }
    if (d < old) {
      rebuild++;
    }
  }
  return d;
}
```

```cpp
#include <cmath>
#include <numeric>
#include <vector>

// 0, 1, …, n-1
std::vector<long long> range(long long n) {
    std::vector<long long> v(n);
    std::iota(v.begin(), v.end(), 0);
    return v;
}

double closestPair(const std::vector<std::vector<double>>& p, long long seed) {
    long long n = (long long)p.size();
    std::vector<long long> order = range(n);
    long long s = seed;
    for (long long i = n - 1; i > 0; i--) {
        s = s * 16807 % 2147483647;
        long long j = s / 64 % (i + 1);
        long long t = order[i];
        order[i] = order[j];
        order[j] = t;
    }
    double d = std::hypot(p[order[0]][0] - p[order[1]][0], p[order[0]][1] - p[order[1]][1]);
    long long bi = order[0];
    long long bj = order[1];
    long long rebuild = 0;
    for (long long k = 2; k < n; k++) {
        long long v = order[k];
        long long cx = (long long)std::floor(p[v][0] / d);
        long long cy = (long long)std::floor(p[v][1] / d);
        double old = d;
        for (long long q = 0; q < k; q++) {
            long long w = order[q];
            // 周りの 9 マスにいる点だけを見る
            if (std::abs((long long)std::floor(p[w][0] / old) - cx) > 1 || std::abs((long long)std::floor(p[w][1] / old) - cy) > 1) {
                continue;
            }
            double e = std::hypot(p[v][0] - p[w][0], p[v][1] - p[w][1]);
            if (e < d) {
                d = e;
                bi = v;
                bj = w;
            }
        }
        if (d < old) {
            rebuild++;
        }
    }
    return d;
}
```

```rust
fn closest_pair(p: &[Vec<f64>], seed: i64) -> f64 {
    let n = p.len() as i64;
    let mut order = (0..n).collect::<Vec<i64>>();
    let mut s = seed;
    for i in (1..=n - 1).rev() {
        s = s * 16807 % 2147483647;
        let j = s / 64 % (i + 1);
        let t = order[i as usize];
        order[i as usize] = order[j as usize];
        order[j as usize] = t;
    }
    let mut d = (p[order[0] as usize][0] - p[order[1] as usize][0]).hypot(p[order[0] as usize][1] - p[order[1] as usize][1]);
    let mut bi = order[0];
    let mut bj = order[1];
    let mut rebuild: i64 = 0;
    for k in 2..n {
        let v = order[k as usize];
        let cx = (p[v as usize][0] / d).floor() as i64;
        let cy = (p[v as usize][1] / d).floor() as i64;
        let old = d;
        for q in 0..k {
            let w = order[q as usize];
            // 周りの 9 マスにいる点だけを見る
            if ((p[w as usize][0] / old).floor() as i64 - cx).abs() > 1 || ((p[w as usize][1] / old).floor() as i64 - cy).abs() > 1 {
                continue;
            }
            let e = (p[v as usize][0] - p[w as usize][0]).hypot(p[v as usize][1] - p[w as usize][1]);
            if e < d {
                d = e;
                bi = v;
                bj = w;
            }
        }
        if d < old {
            rebuild += 1;
        }
    }
    d
}
```

```csharp
static double ClosestPair(List<List<double>> p, long seed)
{
    long n = p.Count;
    List<long> order = Enumerable.Range(0, (int)n).Select(i => (long)i).ToList();
    long s = seed;
    for (long i = n - 1; i > 0; i--)
    {
        s = s * 16807 % 2147483647;
        long j = s / 64 % (i + 1);
        long t = order[(int)i];
        order[(int)i] = order[(int)j];
        order[(int)j] = t;
    }
    double d = Math.Sqrt((p[(int)order[0]][0] - p[(int)order[1]][0]) * (p[(int)order[0]][0] - p[(int)order[1]][0]) + (p[(int)order[0]][1] - p[(int)order[1]][1]) * (p[(int)order[0]][1] - p[(int)order[1]][1]));
    long bi = order[0];
    long bj = order[1];
    long rebuild = 0;
    for (long k = 2; k < n; k++)
    {
        long v = order[(int)k];
        long cx = (long)Math.Floor(p[(int)v][0] / d);
        long cy = (long)Math.Floor(p[(int)v][1] / d);
        double old = d;
        for (long q = 0; q < k; q++)
        {
            long w = order[(int)q];
            // 周りの 9 マスにいる点だけを見る
            if (Math.Abs((long)Math.Floor(p[(int)w][0] / old) - cx) > 1 || Math.Abs((long)Math.Floor(p[(int)w][1] / old) - cy) > 1)
            {
                continue;
            }
            double e = Math.Sqrt((p[(int)v][0] - p[(int)w][0]) * (p[(int)v][0] - p[(int)w][0]) + (p[(int)v][1] - p[(int)w][1]) * (p[(int)v][1] - p[(int)w][1]));
            if (e < d)
            {
                d = e;
                bi = v;
                bj = w;
            }
        }
        if (d < old)
        {
            rebuild++;
        }
    }
    return d;
}
```
