---
name: 最小平均の輪(カープの方法)
category: グラフ
subcategory: 最短路
complexity: O(点 × 辺)
summary: "1 周の「重み ÷ 辺の数」がいちばん小さい輪を、ちょうど k 本の辺で着く最短の長さの表から、式 1 つで求める。"
---

## 概要

くり返す仕事で「1 回あたりの費用」を最も小さくしたい。輪は数え切れないほどあるので、全部は試せない。1978 年、カープは「ちょうど n 本で着く長さ」と「k 本で着く長さ」の差を割るだけで、答えが出ることを示した。電子回路の速さの限界の計算などに使われる。

## 仕組み

1. d[k][v] = ちょうど k 本の辺で v に着く最短の長さ
2. v ごとに (d[n][v] − d[k][v]) ÷ (n − k) の最大を取る
3. その最小が、いちばん小さい平均

## 特性・トレードオフ

- **求まらないとき**: 輪が無ければ、n 本の道も無い
- **応用**: 費用の少ない流れを速く直す方法でも使われる

## 実装例

`minMeanCycle(5,[[0,1,2],[1,2,3],[2,0,4],[2,3,1],[3,1,2],[3,4,5],[4,0,1]])` の結果は `2`(図と同じ入力)。

```python
def min_mean_cycle(n: int, edges: list[list[int]]) -> float:
    d = [[10**9] * n for _ in range(n + 1)]
    for v in range(n):
        d[0][v] = 0
    for k in range(1, n + 1):
        for a, b, w in edges:
            if d[k - 1][a] < 10**9:
                d[k][b] = min(d[k][b], d[k - 1][a] + w)
    best = 1.0e9
    for v in range(n):
        if d[n][v] >= 10**9:
            continue
        worst = -1.0e9
        for k in range(n):
            if d[k][v] < 10**9:
                worst = max(worst, (d[n][v] - d[k][v]) / (n - k))
        best = min(best, worst)
    return best
```

```typescript
function minMeanCycle(n: number, edges: number[][]): number {
  const d = Array.from({ length: n + 1 }, () => Array<number>(n).fill(1e9));
  for (let v = 0; v < n; v++) {
    d[0][v] = 0;
  }
  for (let k = 1; k <= n; k++) {
    for (const [a, b, w] of edges) {
      if (d[k - 1][a] < 1e9) {
        d[k][b] = Math.min(d[k][b], d[k - 1][a] + w);
      }
    }
  }
  let best = 1.0e9;
  for (let v = 0; v < n; v++) {
    if (d[n][v] >= 1e9) {
      continue;
    }
    let worst = -1.0e9;
    for (let k = 0; k < n; k++) {
      if (d[k][v] < 1e9) {
        worst = Math.max(worst, (d[n][v] - d[k][v]) / (n - k));
      }
    }
    best = Math.min(best, worst);
  }
  return best;
}
```

```cpp
#include <algorithm>
#include <vector>

double minMeanCycle(int n, const std::vector<std::vector<int>>& edges) {
    std::vector<std::vector<int>> d(n + 1, std::vector<int>(n, 1000000000));
    for (int v = 0; v < n; v++) {
        d[0][v] = 0;
    }
    for (int k = 1; k <= n; k++) {
        for (const auto& item : edges) {
            int a = item[0], b = item[1], w = item[2];
            if (d[k - 1][a] < 1000000000) {
                d[k][b] = std::min(d[k][b], d[k - 1][a] + w);
            }
        }
    }
    double best = 1.0e9;
    for (int v = 0; v < n; v++) {
        if (d[n][v] >= 1000000000) {
            continue;
        }
        double worst = -1.0e9;
        for (int k = 0; k < n; k++) {
            if (d[k][v] < 1000000000) {
                worst = std::max(worst, (double)(d[n][v] - d[k][v]) / (n - k));
            }
        }
        best = std::min(best, worst);
    }
    return best;
}
```

```rust
fn min_mean_cycle(n: i32, edges: &[Vec<i32>]) -> f64 {
    let mut d = vec![vec![1_000_000_000; n as usize]; (n + 1) as usize];
    for v in 0..n {
        d[0][v as usize] = 0;
    }
    for k in 1..=n {
        for item in edges {
            let (a, b, w) = (item[0], item[1], item[2]);
            if d[(k - 1) as usize][a as usize] < 1_000_000_000 {
                d[k as usize][b as usize] = d[k as usize][b as usize].min(d[(k - 1) as usize][a as usize] + w);
            }
        }
    }
    let mut best: f64 = 1.0e9;
    for v in 0..n {
        if d[n as usize][v as usize] >= 1_000_000_000 {
            continue;
        }
        let mut worst: f64 = -1.0e9;
        for k in 0..n {
            if d[k as usize][v as usize] < 1_000_000_000 {
                worst = worst.max((d[n as usize][v as usize] - d[k as usize][v as usize]) as f64 / (n - k) as f64);
            }
        }
        best = best.min(worst);
    }
    best
}
```

```csharp
static double MinMeanCycle(int n, List<List<int>> edges)
{
    List<List<int>> d = Enumerable.Range(0, n + 1).Select(_ => Enumerable.Repeat(1_000_000_000, n).ToList()).ToList();
    for (int v = 0; v < n; v++)
    {
        d[0][v] = 0;
    }
    for (int k = 1; k <= n; k++)
    {
        foreach (var item in edges)
        {
            int a = item[0], b = item[1], w = item[2];
            if (d[k - 1][a] < 1_000_000_000)
            {
                d[k][b] = Math.Min(d[k][b], d[k - 1][a] + w);
            }
        }
    }
    double best = 1.0e9;
    for (int v = 0; v < n; v++)
    {
        if (d[n][v] >= 1_000_000_000)
        {
            continue;
        }
        double worst = -1.0e9;
        for (int k = 0; k < n; k++)
        {
            if (d[k][v] < 1_000_000_000)
            {
                worst = Math.Max(worst, (double)(d[n][v] - d[k][v]) / (n - k));
            }
        }
        best = Math.Min(best, worst);
    }
    return best;
}
```
