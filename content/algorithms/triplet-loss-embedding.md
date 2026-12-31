---
name: 三つ組の損失(似た物を近くへ)
category: 機械学習
subcategory: 最適化基礎
complexity: "1 組につき O(次元)"
summary: 「基準・同じ仲間・違う仲間」の 3 つを組にして、同じ仲間を近づけ、違う仲間を決めた差より遠ざけるように置き場所を学ぶ。
---

## 概要

顔の見分けでは、人の数だけ種類があり、新しい人も増える。種類を当てる代わりに、「同じ人は近く、違う人は遠く」なる置き場所を学べば、後から来た人も距離だけで見分けられる。2015 年、グーグルの FaceNet がこの方法で当時の記録を大きく塗りかえた。

## 仕組み

1. 基準 a、同じ仲間 p、違う仲間 n を選ぶ
2. 損失 = max(0, d(a, p)² − d(a, n)² + 余裕)
3. 損失が 0 より大きければ、p を引き寄せ、n を押し離す
4. 組を替えてくり返す

## 特性・トレードオフ

- **組の選び方**: すでに離れている組では何も学べない。まぎらわしい組を選ぶ

## 実装例

`triplet([[1,2],[4,3],[2,5],[3,2.2],[1.6,3.6],[4.4,4.8]],[0,0,0,1,1,1],240,4,3)` の結果は `[[0.8498,2.6829],[1.4193,3.0605],[1.291,4.257],[4.1164,2.9083],[3.969,3.4436],[4.3545,4.2476]]`(図と同じ入力)。

```python
import math

def triplet(start: list[list[float]], kind: list[int], steps: int, room: float, seed: int) -> list[list[float]]:
    p = [row[:] for row in start]
    n = len(p)
    s = seed
    for t in range(steps):
        s = s * 16807 % 2147483647 * 16807 % 2147483647
        a = s % n
        # 仲間とよそ者を、くじで 1 つずつ選ぶ
        s = s * 16807 % 2147483647 * 16807 % 2147483647
        far = s % n
        while far == a or kind[far] != kind[a]:
            far = (far + 1) % n
        s = s * 16807 % 2147483647 * 16807 % 2147483647
        near2 = s % n
        while kind[near2] == kind[a]:
            near2 = (near2 + 1) % n
        df = math.pow(p[far][0] - p[a][0], 2) + math.pow(p[far][1] - p[a][1], 2)
        dn = math.pow(p[near2][0] - p[a][0], 2) + math.pow(p[near2][1] - p[a][1], 2)
        loss = max(0, df - dn + room)
        if loss <= 0:
            continue
        for k in range(2):
            u = p[a][k] - p[far][k]
            w = p[a][k] - p[near2][k]
            p[a][k] -= 0.05 * (u - w)
            p[far][k] += 0.05 * u
            p[near2][k] -= 0.05 * w
    return p
```

```typescript
function triplet(start: number[][], kind: number[], steps: number, room: number, seed: number): number[][] {
  const p = start.map((row) => [...row]);
  const n = p.length;
  let s = seed;
  for (let t = 0; t < steps; t++) {
    s = ((s * 16807) % 2147483647 * 16807) % 2147483647;
    const a = s % n;
    // 仲間とよそ者を、くじで 1 つずつ選ぶ
    s = ((s * 16807) % 2147483647 * 16807) % 2147483647;
    let far = s % n;
    while (far === a || kind[far] !== kind[a]) {
      far = (far + 1) % n;
    }
    s = ((s * 16807) % 2147483647 * 16807) % 2147483647;
    let near2 = s % n;
    while (kind[near2] === kind[a]) {
      near2 = (near2 + 1) % n;
    }
    const df = Math.pow(p[far][0] - p[a][0], 2) + Math.pow(p[far][1] - p[a][1], 2);
    const dn = Math.pow(p[near2][0] - p[a][0], 2) + Math.pow(p[near2][1] - p[a][1], 2);
    const loss = Math.max(0, df - dn + room);
    if (loss <= 0) {
      continue;
    }
    for (let k = 0; k < 2; k++) {
      const u = p[a][k] - p[far][k];
      const w = p[a][k] - p[near2][k];
      p[a][k] -= 0.05 * (u - w);
      p[far][k] += 0.05 * u;
      p[near2][k] -= 0.05 * w;
    }
  }
  return p;
}
```

```cpp
#include <algorithm>
#include <cmath>
#include <vector>

std::vector<std::vector<double>> triplet(const std::vector<std::vector<double>>& start, const std::vector<long long>& kind, long long steps, double room, long long seed) {
    std::vector<std::vector<double>> p = start;
    long long n = (long long)p.size();
    long long s = seed;
    for (long long t = 0; t < steps; t++) {
        s = s * 16807 % 2147483647 * 16807 % 2147483647;
        long long a = s % n;
        // 仲間とよそ者を、くじで 1 つずつ選ぶ
        s = s * 16807 % 2147483647 * 16807 % 2147483647;
        long long far_ = s % n;
        while (far_ == a || kind[far_] != kind[a]) {
            far_ = (far_ + 1) % n;
        }
        s = s * 16807 % 2147483647 * 16807 % 2147483647;
        long long near2 = s % n;
        while (kind[near2] == kind[a]) {
            near2 = (near2 + 1) % n;
        }
        double df = std::pow(p[far_][0] - p[a][0], 2) + std::pow(p[far_][1] - p[a][1], 2);
        double dn = std::pow(p[near2][0] - p[a][0], 2) + std::pow(p[near2][1] - p[a][1], 2);
        double loss = std::max<double>(0.0, df - dn + room);
        if (loss <= 0) {
            continue;
        }
        for (long long k = 0; k < 2; k++) {
            double u = p[a][k] - p[far_][k];
            double w = p[a][k] - p[near2][k];
            p[a][k] -= 0.05 * (u - w);
            p[far_][k] += 0.05 * u;
            p[near2][k] -= 0.05 * w;
        }
    }
    return p;
}
```

```rust
fn triplet(start: &[Vec<f64>], kind: &[i64], steps: i64, room: f64, seed: i64) -> Vec<Vec<f64>> {
    let mut p = start.to_vec();
    let n = p.len() as i64;
    let mut s = seed;
    for t in 0..steps {
        s = s * 16807 % 2147483647 * 16807 % 2147483647;
        let a = s % n;
        // 仲間とよそ者を、くじで 1 つずつ選ぶ
        s = s * 16807 % 2147483647 * 16807 % 2147483647;
        let mut far = s % n;
        while far == a || kind[far as usize] != kind[a as usize] {
            far = (far + 1) % n;
        }
        s = s * 16807 % 2147483647 * 16807 % 2147483647;
        let mut near2 = s % n;
        while kind[near2 as usize] == kind[a as usize] {
            near2 = (near2 + 1) % n;
        }
        let df = (p[far as usize][0] - p[a as usize][0]).powf(2.0) + (p[far as usize][1] - p[a as usize][1]).powf(2.0);
        let dn = (p[near2 as usize][0] - p[a as usize][0]).powf(2.0) + (p[near2 as usize][1] - p[a as usize][1]).powf(2.0);
        let loss = 0.0_f64.max(df - dn + room);
        if loss <= 0.0 {
            continue;
        }
        for k in 0..2 {
            let u = p[a as usize][k as usize] - p[far as usize][k as usize];
            let w = p[a as usize][k as usize] - p[near2 as usize][k as usize];
            p[a as usize][k as usize] -= 0.05 * (u - w);
            p[far as usize][k as usize] += 0.05 * u;
            p[near2 as usize][k as usize] -= 0.05 * w;
        }
    }
    p
}
```

```csharp
static List<List<double>> Triplet(List<List<double>> start, List<long> kind, long steps, double room, long seed)
{
    List<List<double>> p = start.Select(row => new List<double>(row)).ToList();
    long n = p.Count;
    long s = seed;
    for (long t = 0; t < steps; t++)
    {
        s = s * 16807 % 2147483647 * 16807 % 2147483647;
        long a = s % n;
        // 仲間とよそ者を、くじで 1 つずつ選ぶ
        s = s * 16807 % 2147483647 * 16807 % 2147483647;
        long far = s % n;
        while (far == a || kind[(int)far] != kind[(int)a])
        {
            far = (far + 1) % n;
        }
        s = s * 16807 % 2147483647 * 16807 % 2147483647;
        long near2 = s % n;
        while (kind[(int)near2] == kind[(int)a])
        {
            near2 = (near2 + 1) % n;
        }
        double df = Math.Pow(p[(int)far][0] - p[(int)a][0], 2) + Math.Pow(p[(int)far][1] - p[(int)a][1], 2);
        double dn = Math.Pow(p[(int)near2][0] - p[(int)a][0], 2) + Math.Pow(p[(int)near2][1] - p[(int)a][1], 2);
        double loss = Math.Max(0.0, df - dn + room);
        if (loss <= 0)
        {
            continue;
        }
        for (long k = 0; k < 2; k++)
        {
            double u = p[(int)a][(int)k] - p[(int)far][(int)k];
            double w = p[(int)a][(int)k] - p[(int)near2][(int)k];
            p[(int)a][(int)k] -= 0.05 * (u - w);
            p[(int)far][(int)k] += 0.05 * u;
            p[(int)near2][(int)k] -= 0.05 * w;
        }
    }
    return p;
}
```
