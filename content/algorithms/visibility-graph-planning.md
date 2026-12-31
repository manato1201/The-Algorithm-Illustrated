---
name: 可視グラフ法
category: 制御・ロボティクス
subcategory: 経路計画
complexity: O(n³)(単純な形)
summary: 障害物の角どうしを「見える」線で結び、その中の最短路を求めると、本当の最短の道になる。
---

## 概要

障害物をよける最短の道は、角でだけ曲がる。ぴんと張った糸を思えば分かる。1979 年、ロザノ゠ペレスとウェズリーは、出発点・目標・すべての角を結ぶグラフを作り、最短路の計算にすることを示した。マス目と違い、斜めも正確に測れる。

## 仕組み

1. 出発点と目標と、障害物の角を点にする
2. 途中で障害物を横切らない組だけを線で結ぶ
3. ダイクストラ法で最短の道を求める

## 特性・トレードオフ

- **長所**: 正確な最短の道が求まる
- **弱点**: 壁すれすれを通るので、大きさの分だけ障害物を太らせておく

## 実装例

`visibility([[0,2],[2,0],[4,0],[4,3],[2,3],[5,2],[7,2],[7,5],[5,5],[9,3]])` の結果は `9.8863`(図と同じ入力)。

```python
import math

def visibility(p: list[list[int]]) -> float:
    # 0 番が出発点、最後が目標。1〜4 と 5〜8 が、四角い障害物の角
    n = len(p)
    d = [[1.0e18] * n for _ in range(n)]
    for i in range(n):
        for j in range(i + 1, n):
            clear = True
            # 線の途中の点が、障害物の中に入るかを細かく調べる
            for k in range(1, 40):
                x = p[i][0] + (p[j][0] - p[i][0]) * k / 40
                y = p[i][1] + (p[j][1] - p[i][1]) * k / 40
                for b in [1, 5]:
                    if x > p[b][0] + 0.001 and x < p[b + 2][0] - 0.001 and y > p[b][1] + 0.001 and y < p[b + 2][1] - 0.001:
                        clear = False
            if clear:
                d[i][j] = math.hypot(p[i][0] - p[j][0], p[i][1] - p[j][1])
                d[j][i] = d[i][j]
    dist = [1.0e18] * n
    used = [False] * n
    dist[0] = 0.0
    for t in range(n):
        u = -1
        for i in range(n):
            if not used[i] and (u < 0 or dist[i] < dist[u]):
                u = i
        used[u] = True
        for v in range(n):
            if dist[u] + d[u][v] < dist[v]:
                dist[v] = dist[u] + d[u][v]
    return dist[n - 1]
```

```typescript
function visibility(p: number[][]): number {
  // 0 番が出発点、最後が目標。1〜4 と 5〜8 が、四角い障害物の角
  const n = p.length;
  const d = Array.from({ length: n }, () => Array<number>(n).fill(1.0e18));
  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      let clear = true;
      // 線の途中の点が、障害物の中に入るかを細かく調べる
      for (let k = 1; k < 40; k++) {
        const x = p[i][0] + (p[j][0] - p[i][0]) * k / 40;
        const y = p[i][1] + (p[j][1] - p[i][1]) * k / 40;
        for (const b of [1, 5]) {
          if (x > p[b][0] + 0.001 && x < p[b + 2][0] - 0.001 && y > p[b][1] + 0.001 && y < p[b + 2][1] - 0.001) {
            clear = false;
          }
        }
      }
      if (clear) {
        d[i][j] = Math.hypot(p[i][0] - p[j][0], p[i][1] - p[j][1]);
        d[j][i] = d[i][j];
      }
    }
  }
  const dist = Array<number>(n).fill(1.0e18);
  const used = Array<boolean>(n).fill(false);
  dist[0] = 0.0;
  for (let t = 0; t < n; t++) {
    let u = -1;
    for (let i = 0; i < n; i++) {
      if (!used[i] && (u < 0 || dist[i] < dist[u])) {
        u = i;
      }
    }
    used[u] = true;
    for (let v = 0; v < n; v++) {
      if (dist[u] + d[u][v] < dist[v]) {
        dist[v] = dist[u] + d[u][v];
      }
    }
  }
  return dist[n - 1];
}
```

```cpp
#include <cmath>
#include <vector>

double visibility(const std::vector<std::vector<int>>& p) {
    // 0 番が出発点、最後が目標。1〜4 と 5〜8 が、四角い障害物の角
    int n = (int)p.size();
    std::vector<std::vector<double>> d(n, std::vector<double>(n, 1.0e18));
    for (int i = 0; i < n; i++) {
        for (int j = i + 1; j < n; j++) {
            bool clear = true;
            // 線の途中の点が、障害物の中に入るかを細かく調べる
            for (int k = 1; k < 40; k++) {
                double x = p[i][0] + (p[j][0] - p[i][0]) * k / 40.0;
                double y = p[i][1] + (p[j][1] - p[i][1]) * k / 40.0;
                for (int b : std::vector<int>{1, 5}) {
                    if (x > p[b][0] + 0.001 && x < p[b + 2][0] - 0.001 && y > p[b][1] + 0.001 && y < p[b + 2][1] - 0.001) {
                        clear = false;
                    }
                }
            }
            if (clear) {
                d[i][j] = std::hypot(p[i][0] - p[j][0], p[i][1] - p[j][1]);
                d[j][i] = d[i][j];
            }
        }
    }
    std::vector<double> dist(n, 1.0e18);
    std::vector<bool> used(n, false);
    dist[0] = 0.0;
    for (int t = 0; t < n; t++) {
        int u = -1;
        for (int i = 0; i < n; i++) {
            if (!used[i] && (u < 0 || dist[i] < dist[u])) {
                u = i;
            }
        }
        used[u] = true;
        for (int v = 0; v < n; v++) {
            if (dist[u] + d[u][v] < dist[v]) {
                dist[v] = dist[u] + d[u][v];
            }
        }
    }
    return dist[n - 1];
}
```

```rust
fn visibility(p: &[Vec<i32>]) -> f64 {
    // 0 番が出発点、最後が目標。1〜4 と 5〜8 が、四角い障害物の角
    let n = p.len() as i32;
    let mut d = vec![vec![1.0e18; n as usize]; n as usize];
    for i in 0..n {
        for j in i + 1..n {
            let mut clear = true;
            // 線の途中の点が、障害物の中に入るかを細かく調べる
            for k in 1..40 {
                let x = p[i as usize][0] as f64 + ((p[j as usize][0] - p[i as usize][0]) * k) as f64 / 40.0;
                let y = p[i as usize][1] as f64 + ((p[j as usize][1] - p[i as usize][1]) * k) as f64 / 40.0;
                for b in vec![1, 5] {
                    if x > p[b as usize][0] as f64 + 0.001 && x < p[(b + 2) as usize][0] as f64 - 0.001 && y > p[b as usize][1] as f64 + 0.001 && y < p[(b + 2) as usize][1] as f64 - 0.001 {
                        clear = false;
                    }
                }
            }
            if clear {
                d[i as usize][j as usize] = ((p[i as usize][0] - p[j as usize][0]) as f64).hypot((p[i as usize][1] - p[j as usize][1]) as f64);
                d[j as usize][i as usize] = d[i as usize][j as usize];
            }
        }
    }
    let mut dist = vec![1.0e18; n as usize];
    let mut used = vec![false; n as usize];
    dist[0] = 0.0;
    for t in 0..n {
        let mut u: i32 = -1;
        for i in 0..n {
            if !used[i as usize] && (u < 0 || dist[i as usize] < dist[u as usize]) {
                u = i;
            }
        }
        used[u as usize] = true;
        for v in 0..n {
            if dist[u as usize] + d[u as usize][v as usize] < dist[v as usize] {
                dist[v as usize] = dist[u as usize] + d[u as usize][v as usize];
            }
        }
    }
    dist[(n - 1) as usize]
}
```

```csharp
static double Visibility(List<List<int>> p)
{
    // 0 番が出発点、最後が目標。1〜4 と 5〜8 が、四角い障害物の角
    int n = p.Count;
    List<List<double>> d = Enumerable.Range(0, n).Select(_ => Enumerable.Repeat(1.0e18, n).ToList()).ToList();
    for (int i = 0; i < n; i++)
    {
        for (int j = i + 1; j < n; j++)
        {
            bool clear = true;
            // 線の途中の点が、障害物の中に入るかを細かく調べる
            for (int k = 1; k < 40; k++)
            {
                double x = p[i][0] + (p[j][0] - p[i][0]) * k / 40.0;
                double y = p[i][1] + (p[j][1] - p[i][1]) * k / 40.0;
                foreach (int b in new List<int> { 1, 5 }) {
                    if (x > p[b][0] + 0.001 && x < p[b + 2][0] - 0.001 && y > p[b][1] + 0.001 && y < p[b + 2][1] - 0.001)
                    {
                        clear = false;
                    }
                }
            }
            if (clear)
            {
                d[i][j] = Math.Sqrt((p[i][0] - p[j][0]) * (p[i][0] - p[j][0]) + (p[i][1] - p[j][1]) * (p[i][1] - p[j][1]));
                d[j][i] = d[i][j];
            }
        }
    }
    List<double> dist = Enumerable.Repeat(1.0e18, n).ToList();
    List<bool> used = Enumerable.Repeat(false, n).ToList();
    dist[0] = 0.0;
    for (int t = 0; t < n; t++)
    {
        int u = -1;
        for (int i = 0; i < n; i++)
        {
            if (!used[i] && (u < 0 || dist[i] < dist[u]))
            {
                u = i;
            }
        }
        used[u] = true;
        for (int v = 0; v < n; v++)
        {
            if (dist[u] + d[u][v] < dist[v])
            {
                dist[v] = dist[u] + d[u][v];
            }
        }
    }
    return dist[n - 1];
}
```
