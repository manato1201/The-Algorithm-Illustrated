---
name: ミニバッチ k 平均法
category: 機械学習
subcategory: 教師なし学習
complexity: "1 回が O(引いた数 × k)"
summary: 全部の点を見ずに、くじで引いた少しの点だけで中心を動かし、大量のデータを素早く分ける。
---

## 概要

k 平均法は、1 回ごとに全部の点を見るので、何億点もあると遅い。2010 年、スカリーは、数十点ずつ引いて、中心ごとに「これまでの個数」で割った小さな一歩だけ動かせば、ほとんど同じ答えにずっと速く着くことを示した。流れてくるデータにもそのまま使える。

## 仕組み

1. くじで少しの点を引く
2. それぞれを、いちばん近い中心に割り当てる
3. 中心を、(1 ÷ その中心のこれまでの個数) だけ点へ寄せる

## 特性・トレードオフ

- **長所**: 点の数が増えても、1 回の時間が変わらない
- **弱点**: 答えは、全部を見る方法よりわずかに粗い

## 実装例

`miniBatch(60,3,14,6,4)` の結果は `0.5034`(図と同じ入力)。

```python
import math

def mini_batch(n: int, k: int, rounds: int, batch: int, seed: int) -> float:
    pts: list[list[float]] = []
    home = [[1.5, 1.5], [5.0, 2.0], [3.0, 5.0]]
    s = seed
    for i in range(n):
        s = s * 16807 % 2147483647
        x = home[i % 3][0] + s / 2147483647 * 2 - 1
        s = s * 16807 % 2147483647
        pts.append([x, home[i % 3][1] + s / 2147483647 * 2 - 1])
    c = [[2.5, 2.6], [3.4, 2.4], [3.2, 3.4]]
    count = [0] * k
    for t in range(1, rounds + 1):
        pick: list[int] = []
        for b in range(batch):
            s = s * 16807 % 2147483647
            pick.append(s // 64 % n)
        for i in pick:
            j = 0
            for q in range(1, k):
                if math.hypot(pts[i][0] - c[q][0], pts[i][1] - c[q][1]) < math.hypot(pts[i][0] - c[j][0], pts[i][1] - c[j][1]):
                    j = q
            count[j] += 1
            for d in range(2):
                c[j][d] += (pts[i][d] - c[j][d]) / count[j]
    worst = 0.0
    for h in home:
        near = 1.0e9
        for q in c:
            near = min(near, math.hypot(h[0] - q[0], h[1] - q[1]))
        worst = max(worst, near)
    return worst
```

```typescript
function miniBatch(n: number, k: number, rounds: number, batch: number, seed: number): number {
  const pts: number[][] = [];
  const home = [[1.5, 1.5], [5.0, 2.0], [3.0, 5.0]];
  let s = seed;
  for (let i = 0; i < n; i++) {
    s = (s * 16807) % 2147483647;
    const x = home[i % 3][0] + s / 2147483647 * 2 - 1;
    s = (s * 16807) % 2147483647;
    pts.push([x, home[i % 3][1] + s / 2147483647 * 2 - 1]);
  }
  const c = [[2.5, 2.6], [3.4, 2.4], [3.2, 3.4]];
  const count = Array<number>(k).fill(0);
  for (let t = 1; t <= rounds; t++) {
    const pick: number[] = [];
    for (let b = 0; b < batch; b++) {
      s = (s * 16807) % 2147483647;
      pick.push(Math.floor(s / 64) % n);
    }
    for (const i of pick) {
      let j = 0;
      for (let q = 1; q < k; q++) {
        if (Math.hypot(pts[i][0] - c[q][0], pts[i][1] - c[q][1]) < Math.hypot(pts[i][0] - c[j][0], pts[i][1] - c[j][1])) {
          j = q;
        }
      }
      count[j]++;
      for (let d = 0; d < 2; d++) {
        c[j][d] += (pts[i][d] - c[j][d]) / count[j];
      }
    }
  }
  let worst = 0.0;
  for (const h of home) {
    let near = 1.0e9;
    for (const q of c) {
      near = Math.min(near, Math.hypot(h[0] - q[0], h[1] - q[1]));
    }
    worst = Math.max(worst, near);
  }
  return worst;
}
```

```cpp
#include <algorithm>
#include <cmath>
#include <vector>

double miniBatch(long long n, long long k, long long rounds, long long batch, long long seed) {
    std::vector<std::vector<double>> pts;
    std::vector<std::vector<double>> home = {std::vector<double>{1.5, 1.5}, std::vector<double>{5.0, 2.0}, std::vector<double>{3.0, 5.0}};
    long long s = seed;
    for (long long i = 0; i < n; i++) {
        s = s * 16807 % 2147483647;
        double x = home[i % 3][0] + s / 2147483647.0 * 2 - 1;
        s = s * 16807 % 2147483647;
        pts.push_back(std::vector<double>{x, home[i % 3][1] + s / 2147483647.0 * 2 - 1});
    }
    std::vector<std::vector<double>> c = {std::vector<double>{2.5, 2.6}, std::vector<double>{3.4, 2.4}, std::vector<double>{3.2, 3.4}};
    std::vector<long long> count(k, 0);
    for (long long t = 1; t <= rounds; t++) {
        std::vector<long long> pick;
        for (long long b = 0; b < batch; b++) {
            s = s * 16807 % 2147483647;
            pick.push_back(s / 64 % n);
        }
        for (long long i : pick) {
            long long j = 0;
            for (long long q = 1; q < k; q++) {
                if (std::hypot(pts[i][0] - c[q][0], pts[i][1] - c[q][1]) < std::hypot(pts[i][0] - c[j][0], pts[i][1] - c[j][1])) {
                    j = q;
                }
            }
            count[j]++;
            for (long long d = 0; d < 2; d++) {
                c[j][d] += (pts[i][d] - c[j][d]) / count[j];
            }
        }
    }
    double worst = 0.0;
    for (const std::vector<double>& h : home) {
        double near_ = 1.0e9;
        for (const std::vector<double>& q : c) {
            near_ = std::min<double>(near_, std::hypot(h[0] - q[0], h[1] - q[1]));
        }
        worst = std::max<double>(worst, near_);
    }
    return worst;
}
```

```rust
fn mini_batch(n: i64, k: i64, rounds: i64, batch: i64, seed: i64) -> f64 {
    let mut pts: Vec<Vec<f64>> = vec![];
    let home: Vec<Vec<f64>> = vec![vec![1.5, 1.5], vec![5.0, 2.0], vec![3.0, 5.0]];
    let mut s = seed;
    for i in 0..n {
        s = s * 16807 % 2147483647;
        let x = home[(i % 3) as usize][0] + s as f64 / 2147483647.0 * 2.0 - 1.0;
        s = s * 16807 % 2147483647;
        pts.push(vec![x, home[(i % 3) as usize][1] + s as f64 / 2147483647.0 * 2.0 - 1.0]);
    }
    let mut c: Vec<Vec<f64>> = vec![vec![2.5, 2.6], vec![3.4, 2.4], vec![3.2, 3.4]];
    let mut count = vec![0; k as usize];
    for t in 1..=rounds {
        let mut pick: Vec<i64> = vec![];
        for b in 0..batch {
            s = s * 16807 % 2147483647;
            pick.push(s / 64 % n);
        }
        for &i in &pick {
            let mut j: i64 = 0;
            for q in 1..k {
                if (pts[i as usize][0] - c[q as usize][0]).hypot(pts[i as usize][1] - c[q as usize][1]) < (pts[i as usize][0] - c[j as usize][0]).hypot(pts[i as usize][1] - c[j as usize][1]) {
                    j = q;
                }
            }
            count[j as usize] += 1;
            for d in 0..2 {
                c[j as usize][d as usize] += (pts[i as usize][d as usize] - c[j as usize][d as usize]) / count[j as usize] as f64;
            }
        }
    }
    let mut worst: f64 = 0.0;
    for h in &home {
        let mut near: f64 = 1.0e9;
        for q in &c {
            near = near.min((h[0] - q[0]).hypot(h[1] - q[1]));
        }
        worst = worst.max(near);
    }
    worst
}
```

```csharp
static double MiniBatch(long n, long k, long rounds, long batch, long seed)
{
    var pts = new List<List<double>>();
    var home = new List<List<double>> { new List<double> { 1.5, 1.5 }, new List<double> { 5.0, 2.0 }, new List<double> { 3.0, 5.0 } };
    long s = seed;
    for (long i = 0; i < n; i++)
    {
        s = s * 16807 % 2147483647;
        double x = home[(int)(i % 3)][0] + s / 2147483647.0 * 2 - 1;
        s = s * 16807 % 2147483647;
        pts.Add(new List<double> { x, home[(int)(i % 3)][1] + s / 2147483647.0 * 2 - 1 });
    }
    var c = new List<List<double>> { new List<double> { 2.5, 2.6 }, new List<double> { 3.4, 2.4 }, new List<double> { 3.2, 3.4 } };
    List<long> count = Enumerable.Repeat((long)0, (int)k).ToList();
    for (long t = 1; t <= rounds; t++)
    {
        var pick = new List<long>();
        for (long b = 0; b < batch; b++)
        {
            s = s * 16807 % 2147483647;
            pick.Add(s / 64 % n);
        }
        foreach (long i in pick)
        {
            long j = 0;
            for (long q = 1; q < k; q++)
            {
                if (Math.Sqrt((pts[(int)i][0] - c[(int)q][0]) * (pts[(int)i][0] - c[(int)q][0]) + (pts[(int)i][1] - c[(int)q][1]) * (pts[(int)i][1] - c[(int)q][1])) < Math.Sqrt((pts[(int)i][0] - c[(int)j][0]) * (pts[(int)i][0] - c[(int)j][0]) + (pts[(int)i][1] - c[(int)j][1]) * (pts[(int)i][1] - c[(int)j][1])))
                {
                    j = q;
                }
            }
            count[(int)j]++;
            for (long d = 0; d < 2; d++)
            {
                c[(int)j][(int)d] += (pts[(int)i][(int)d] - c[(int)j][(int)d]) / count[(int)j];
            }
        }
    }
    double worst = 0.0;
    foreach (List<double> h in home)
    {
        double near = 1.0e9;
        foreach (List<double> q in c)
        {
            near = Math.Min(near, Math.Sqrt((h[0] - q[0]) * (h[0] - q[0]) + (h[1] - q[1]) * (h[1] - q[1])));
        }
        worst = Math.Max(worst, near);
    }
    return worst;
}
```
