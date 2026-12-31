---
name: アイソマップ(曲がった紙を広げる)
category: 機械学習
subcategory: 教師なし学習
complexity: O(点の数³)
summary: 近い点どうしだけをつなぎ、道をたどった距離で並べ直して、巻いた紙のように曲がったデータを平らに広げる。
---

## 概要

巻いた紙の上の 2 点は、まっすぐ測ると近くても、紙に沿って歩くと遠い。2000 年、テネンバウムたちは、近い点をつないだ網の上の最短の道を「本当の距離」とみなし、それを守る地図を作る方法を発表した。同じ号の別の論文とともに、曲がった形を学ぶ研究の始まりになった。

## 仕組み

1. それぞれの点を、近い k 個とつなぐ
2. 全部の組の最短の道を求める
3. その距離を守るように、点を並べ直す

## 特性・トレードオフ

- **長所**: まっすぐでは分けられない曲がりを、広げられる
- **弱点**: 近道の線が 1 本できるだけで、全体がくずれる

## 実装例

`isomap(18,2)` の結果は `[0,0.7573,1.4489,2.1905,2.9284,3.6637,4.397,5.1287,5.8593,6.5889,7.3177,8.0458,8.7733,9.5003,10.2268,10.953,11.6788,12.3968]`(図と同じ入力)。

```python
import math

def isomap(n: int, k: int) -> list[float]:
    # うずまきの上に、等しい間隔で並ぶ点
    p: list[list[float]] = []
    for i in range(n):
        a = 1.2 * math.sqrt(i * 2.0 + 4)
        p.append([a * math.cos(a) * 0.5, a * math.sin(a) * 0.5])
    d = [[1.0e9] * n for _ in range(n)]
    for i in range(n):
        d[i][i] = 0
        order = list(range(n))
        order.sort(key=lambda j: math.hypot(p[i][0] - p[j][0], p[i][1] - p[j][1]))
        for q in range(1, k + 1):
            j = order[q]
            v = math.hypot(p[i][0] - p[j][0], p[i][1] - p[j][1])
            d[i][j] = v
            d[j][i] = v
    for m in range(n):
        for i in range(n):
            for j in range(n):
                d[i][j] = min(d[i][j], d[i][m] + d[m][j])
    out: list[float] = []
    for j in range(n):
        out.append(d[0][j])
    return out
```

```typescript
function isomap(n: number, k: number): number[] {
  // うずまきの上に、等しい間隔で並ぶ点
  const p: number[][] = [];
  for (let i = 0; i < n; i++) {
    const a = 1.2 * Math.sqrt(i * 2.0 + 4);
    p.push([a * Math.cos(a) * 0.5, a * Math.sin(a) * 0.5]);
  }
  const d = Array.from({ length: n }, () => Array<number>(n).fill(1.0e9));
  for (let i = 0; i < n; i++) {
    d[i][i] = 0;
    const order = Array.from({ length: n }, (_, i) => i);
    order.sort((x, y) => Math.hypot(p[i][0] - p[x][0], p[i][1] - p[x][1]) - Math.hypot(p[i][0] - p[y][0], p[i][1] - p[y][1]));
    for (let q = 1; q <= k; q++) {
      const j = order[q];
      const v = Math.hypot(p[i][0] - p[j][0], p[i][1] - p[j][1]);
      d[i][j] = v;
      d[j][i] = v;
    }
  }
  for (let m = 0; m < n; m++) {
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        d[i][j] = Math.min(d[i][j], d[i][m] + d[m][j]);
      }
    }
  }
  const out: number[] = [];
  for (let j = 0; j < n; j++) {
    out.push(d[0][j]);
  }
  return out;
}
```

```cpp
#include <algorithm>
#include <cmath>
#include <numeric>
#include <vector>

// 0, 1, …, n-1
std::vector<int> range(int n) {
    std::vector<int> v(n);
    std::iota(v.begin(), v.end(), 0);
    return v;
}

std::vector<double> isomap(int n, int k) {
    // うずまきの上に、等しい間隔で並ぶ点
    std::vector<std::vector<double>> p;
    for (int i = 0; i < n; i++) {
        double a = 1.2 * std::sqrt(i * 2.0 + 4);
        p.push_back(std::vector<double>{a * std::cos(a) * 0.5, a * std::sin(a) * 0.5});
    }
    std::vector<std::vector<double>> d(n, std::vector<double>(n, 1.0e9));
    for (int i = 0; i < n; i++) {
        d[i][i] = 0.0;
        std::vector<int> order = range(n);
        std::stable_sort(order.begin(), order.end(), [&](const auto& x, const auto& y) { return std::hypot(p[i][0] - p[x][0], p[i][1] - p[x][1]) < std::hypot(p[i][0] - p[y][0], p[i][1] - p[y][1]); });
        for (int q = 1; q <= k; q++) {
            int j = order[q];
            double v = std::hypot(p[i][0] - p[j][0], p[i][1] - p[j][1]);
            d[i][j] = v;
            d[j][i] = v;
        }
    }
    for (int m = 0; m < n; m++) {
        for (int i = 0; i < n; i++) {
            for (int j = 0; j < n; j++) {
                d[i][j] = std::min(d[i][j], d[i][m] + d[m][j]);
            }
        }
    }
    std::vector<double> out;
    for (int j = 0; j < n; j++) {
        out.push_back(d[0][j]);
    }
    return out;
}
```

```rust
fn isomap(n: i32, k: i32) -> Vec<f64> {
    // うずまきの上に、等しい間隔で並ぶ点
    let mut p: Vec<Vec<f64>> = vec![];
    for i in 0..n {
        let a = 1.2 * (i as f64 * 2.0 + 4.0).sqrt();
        p.push(vec![a * a.cos() * 0.5, a * a.sin() * 0.5]);
    }
    let mut d = vec![vec![1.0e9; n as usize]; n as usize];
    for i in 0..n {
        d[i as usize][i as usize] = 0.0;
        let mut order = (0..n).collect::<Vec<i32>>();
        order.sort_by(|&x, &y| (p[i as usize][0] - p[x as usize][0]).hypot(p[i as usize][1] - p[x as usize][1]).partial_cmp(&(p[i as usize][0] - p[y as usize][0]).hypot(p[i as usize][1] - p[y as usize][1])).unwrap());
        for q in 1..=k {
            let mut j = order[q as usize];
            let v = (p[i as usize][0] - p[j as usize][0]).hypot(p[i as usize][1] - p[j as usize][1]);
            d[i as usize][j as usize] = v;
            d[j as usize][i as usize] = v;
        }
    }
    for m in 0..n {
        for i in 0..n {
            for j in 0..n {
                d[i as usize][j as usize] = d[i as usize][j as usize].min(d[i as usize][m as usize] + d[m as usize][j as usize]);
            }
        }
    }
    let mut out: Vec<f64> = vec![];
    for j in 0..n {
        out.push(d[0][j as usize]);
    }
    out
}
```

```csharp
static List<double> Isomap(int n, int k)
{
    // うずまきの上に、等しい間隔で並ぶ点
    var p = new List<List<double>>();
    for (int i = 0; i < n; i++)
    {
        double a = 1.2 * Math.Sqrt(i * 2.0 + 4);
        p.Add(new List<double> { a * Math.Cos(a) * 0.5, a * Math.Sin(a) * 0.5 });
    }
    List<List<double>> d = Enumerable.Range(0, n).Select(_ => Enumerable.Repeat(1.0e9, n).ToList()).ToList();
    for (int i = 0; i < n; i++)
    {
        d[i][i] = 0.0;
        List<int> order = Enumerable.Range(0, n).ToList();
        order = order.OrderBy(j => Math.Sqrt((p[i][0] - p[j][0]) * (p[i][0] - p[j][0]) + (p[i][1] - p[j][1]) * (p[i][1] - p[j][1]))).ToList();
        for (int q = 1; q <= k; q++)
        {
            int j = order[q];
            double v = Math.Sqrt((p[i][0] - p[j][0]) * (p[i][0] - p[j][0]) + (p[i][1] - p[j][1]) * (p[i][1] - p[j][1]));
            d[i][j] = v;
            d[j][i] = v;
        }
    }
    for (int m = 0; m < n; m++)
    {
        for (int i = 0; i < n; i++)
        {
            for (int j = 0; j < n; j++)
            {
                d[i][j] = Math.Min(d[i][j], d[i][m] + d[m][j]);
            }
        }
    }
    var @out = new List<double>();
    for (int j = 0; j < n; j++)
    {
        @out.Add(d[0][j]);
    }
    return @out;
}
```
