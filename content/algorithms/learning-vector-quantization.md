---
name: 学習ベクトル量子化(LVQ)
category: 機械学習
subcategory: 教師あり学習
complexity: "1 件が O(見本の数)"
summary: それぞれの種類の「見本」を何個か置き、正しければ近づけ、間違えれば遠ざけて、見本だけで見分ける。
---

## 概要

k 近傍法は、全部のデータを覚えておくので重い。1980 年代、コホネンは、自分の自己組織化マップをもとに、少しの見本だけを動かして覚える方法を考えた。残った見本をそのまま眺められるので、なぜその答えになったかを人が確かめやすい。

## 仕組み

1. いちばん近い見本を探す
2. 同じ種類なら点の方へ、違う種類なら反対へ動かす
3. 動かす量を、だんだん小さくする

## 特性・トレードオフ

- **長所**: 覚えるのは見本だけ。答えの理由も分かりやすい
- **弱点**: 初めの見本の置き方で、結果が変わる

## 実装例

`lvq(20,4,7)` の結果は `20`(図と同じ入力)。

```python
import math

def lvq(n: int, rounds: int, seed: int) -> int:
    pts: list[list[float]] = []
    mark = [[2.6, 2.4], [3.4, 2.6], [2.8, 3.6], [3.6, 3.8]]
    kind = [0, 1, 0, 1]
    home = [[1.0, 1.2], [5.0, 1.4], [1.2, 5.0], [4.8, 5.0]]
    s = seed
    right = 0
    for i in range(n):
        s = s * 16807 % 2147483647
        x = home[i % 4][0] + s / 2147483647 * 1.6 - 0.8
        s = s * 16807 % 2147483647
        pts.append([x, home[i % 4][1] + s / 2147483647 * 1.6 - 0.8])
    for t in range(rounds * n):
        i = t % n
        rate = 0.35 * (1 - t / (rounds * n))
        k = 0
        for j in range(1, 4):
            if math.hypot(pts[i][0] - mark[j][0], pts[i][1] - mark[j][1]) < math.hypot(pts[i][0] - mark[k][0], pts[i][1] - mark[k][1]):
                k = j
        go = rate if kind[k] == kind[i % 4] else -rate
        for d in range(2):
            mark[k][d] += go * (pts[i][d] - mark[k][d])
    for i in range(n):
        k = 0
        for j in range(1, 4):
            if math.hypot(pts[i][0] - mark[j][0], pts[i][1] - mark[j][1]) < math.hypot(pts[i][0] - mark[k][0], pts[i][1] - mark[k][1]):
                k = j
        if kind[k] == kind[i % 4]:
            right += 1
    return right
```

```typescript
function lvq(n: number, rounds: number, seed: number): number {
  const pts: number[][] = [];
  const mark = [[2.6, 2.4], [3.4, 2.6], [2.8, 3.6], [3.6, 3.8]];
  const kind = [0, 1, 0, 1];
  const home = [[1.0, 1.2], [5.0, 1.4], [1.2, 5.0], [4.8, 5.0]];
  let s = seed;
  let right = 0;
  for (let i = 0; i < n; i++) {
    s = (s * 16807) % 2147483647;
    const x = home[i % 4][0] + s / 2147483647 * 1.6 - 0.8;
    s = (s * 16807) % 2147483647;
    pts.push([x, home[i % 4][1] + s / 2147483647 * 1.6 - 0.8]);
  }
  for (let t = 0; t < rounds * n; t++) {
    const i = t % n;
    const rate = 0.35 * (1 - t / (rounds * n));
    let k = 0;
    for (let j = 1; j < 4; j++) {
      if (Math.hypot(pts[i][0] - mark[j][0], pts[i][1] - mark[j][1]) < Math.hypot(pts[i][0] - mark[k][0], pts[i][1] - mark[k][1])) {
        k = j;
      }
    }
    const go = kind[k] === kind[i % 4] ? rate : -rate;
    for (let d = 0; d < 2; d++) {
      mark[k][d] += go * (pts[i][d] - mark[k][d]);
    }
  }
  for (let i = 0; i < n; i++) {
    let k = 0;
    for (let j = 1; j < 4; j++) {
      if (Math.hypot(pts[i][0] - mark[j][0], pts[i][1] - mark[j][1]) < Math.hypot(pts[i][0] - mark[k][0], pts[i][1] - mark[k][1])) {
        k = j;
      }
    }
    if (kind[k] === kind[i % 4]) {
      right++;
    }
  }
  return right;
}
```

```cpp
#include <cmath>
#include <vector>

long long lvq(long long n, long long rounds, long long seed) {
    std::vector<std::vector<double>> pts;
    std::vector<std::vector<double>> mark = {std::vector<double>{2.6, 2.4}, std::vector<double>{3.4, 2.6}, std::vector<double>{2.8, 3.6}, std::vector<double>{3.6, 3.8}};
    std::vector<long long> kind = {0, 1, 0, 1};
    std::vector<std::vector<double>> home = {std::vector<double>{1.0, 1.2}, std::vector<double>{5.0, 1.4}, std::vector<double>{1.2, 5.0}, std::vector<double>{4.8, 5.0}};
    long long s = seed;
    long long right = 0;
    for (long long i = 0; i < n; i++) {
        s = s * 16807 % 2147483647;
        double x = home[i % 4][0] + s / 2147483647.0 * 1.6 - 0.8;
        s = s * 16807 % 2147483647;
        pts.push_back(std::vector<double>{x, home[i % 4][1] + s / 2147483647.0 * 1.6 - 0.8});
    }
    for (long long t = 0; t < rounds * n; t++) {
        long long i = t % n;
        double rate = 0.35 * (1 - (double)t / (rounds * n));
        long long k = 0;
        for (long long j = 1; j < 4; j++) {
            if (std::hypot(pts[i][0] - mark[j][0], pts[i][1] - mark[j][1]) < std::hypot(pts[i][0] - mark[k][0], pts[i][1] - mark[k][1])) {
                k = j;
            }
        }
        double go = kind[k] == kind[i % 4] ? rate : -rate;
        for (long long d = 0; d < 2; d++) {
            mark[k][d] += go * (pts[i][d] - mark[k][d]);
        }
    }
    for (long long i = 0; i < n; i++) {
        long long k = 0;
        for (long long j = 1; j < 4; j++) {
            if (std::hypot(pts[i][0] - mark[j][0], pts[i][1] - mark[j][1]) < std::hypot(pts[i][0] - mark[k][0], pts[i][1] - mark[k][1])) {
                k = j;
            }
        }
        if (kind[k] == kind[i % 4]) {
            right++;
        }
    }
    return right;
}
```

```rust
fn lvq(n: i64, rounds: i64, seed: i64) -> i64 {
    let mut pts: Vec<Vec<f64>> = vec![];
    let mut mark: Vec<Vec<f64>> = vec![vec![2.6, 2.4], vec![3.4, 2.6], vec![2.8, 3.6], vec![3.6, 3.8]];
    let kind = vec![0, 1, 0, 1];
    let home: Vec<Vec<f64>> = vec![vec![1.0, 1.2], vec![5.0, 1.4], vec![1.2, 5.0], vec![4.8, 5.0]];
    let mut s = seed;
    let mut right: i64 = 0;
    for i in 0..n {
        s = s * 16807 % 2147483647;
        let x = home[(i % 4) as usize][0] + s as f64 / 2147483647.0 * 1.6 - 0.8;
        s = s * 16807 % 2147483647;
        pts.push(vec![x, home[(i % 4) as usize][1] + s as f64 / 2147483647.0 * 1.6 - 0.8]);
    }
    for t in 0..rounds * n {
        let mut i = t % n;
        let rate = 0.35 * (1.0 - t as f64 / (rounds * n) as f64);
        let mut k: i64 = 0;
        for j in 1..4 {
            if (pts[i as usize][0] - mark[j as usize][0]).hypot(pts[i as usize][1] - mark[j as usize][1]) < (pts[i as usize][0] - mark[k as usize][0]).hypot(pts[i as usize][1] - mark[k as usize][1]) {
                k = j;
            }
        }
        let go = if kind[k as usize] == kind[(i % 4) as usize] { rate } else { -rate };
        for d in 0..2 {
            mark[k as usize][d as usize] += go * (pts[i as usize][d as usize] - mark[k as usize][d as usize]);
        }
    }
    for i in 0..n {
        let mut k: i64 = 0;
        for j in 1..4 {
            if (pts[i as usize][0] - mark[j as usize][0]).hypot(pts[i as usize][1] - mark[j as usize][1]) < (pts[i as usize][0] - mark[k as usize][0]).hypot(pts[i as usize][1] - mark[k as usize][1]) {
                k = j;
            }
        }
        if kind[k as usize] == kind[(i % 4) as usize] {
            right += 1;
        }
    }
    right
}
```

```csharp
static long Lvq(long n, long rounds, long seed)
{
    var pts = new List<List<double>>();
    var mark = new List<List<double>> { new List<double> { 2.6, 2.4 }, new List<double> { 3.4, 2.6 }, new List<double> { 2.8, 3.6 }, new List<double> { 3.6, 3.8 } };
    var kind = new List<long> { 0, 1, 0, 1 };
    var home = new List<List<double>> { new List<double> { 1.0, 1.2 }, new List<double> { 5.0, 1.4 }, new List<double> { 1.2, 5.0 }, new List<double> { 4.8, 5.0 } };
    long s = seed;
    long right = 0;
    for (long i = 0; i < n; i++)
    {
        s = s * 16807 % 2147483647;
        double x = home[(int)(i % 4)][0] + s / 2147483647.0 * 1.6 - 0.8;
        s = s * 16807 % 2147483647;
        pts.Add(new List<double> { x, home[(int)(i % 4)][1] + s / 2147483647.0 * 1.6 - 0.8 });
    }
    for (long t = 0; t < rounds * n; t++)
    {
        long i = t % n;
        double rate = 0.35 * (1 - (double)t / (rounds * n));
        long k = 0;
        for (long j = 1; j < 4; j++)
        {
            if (Math.Sqrt((pts[(int)i][0] - mark[(int)j][0]) * (pts[(int)i][0] - mark[(int)j][0]) + (pts[(int)i][1] - mark[(int)j][1]) * (pts[(int)i][1] - mark[(int)j][1])) < Math.Sqrt((pts[(int)i][0] - mark[(int)k][0]) * (pts[(int)i][0] - mark[(int)k][0]) + (pts[(int)i][1] - mark[(int)k][1]) * (pts[(int)i][1] - mark[(int)k][1])))
            {
                k = j;
            }
        }
        double go = kind[(int)k] == kind[(int)(i % 4)] ? rate : -rate;
        for (long d = 0; d < 2; d++)
        {
            mark[(int)k][(int)d] += go * (pts[(int)i][(int)d] - mark[(int)k][(int)d]);
        }
    }
    for (long i = 0; i < n; i++)
    {
        long k = 0;
        for (long j = 1; j < 4; j++)
        {
            if (Math.Sqrt((pts[(int)i][0] - mark[(int)j][0]) * (pts[(int)i][0] - mark[(int)j][0]) + (pts[(int)i][1] - mark[(int)j][1]) * (pts[(int)i][1] - mark[(int)j][1])) < Math.Sqrt((pts[(int)i][0] - mark[(int)k][0]) * (pts[(int)i][0] - mark[(int)k][0]) + (pts[(int)i][1] - mark[(int)k][1]) * (pts[(int)i][1] - mark[(int)k][1])))
            {
                k = j;
            }
        }
        if (kind[(int)k] == kind[(int)(i % 4)])
        {
            right++;
        }
    }
    return right;
}
```
