---
name: 山なりの巡回路
category: 動的計画法
subcategory: ナップサック・組合せ最適化
complexity: O(点²)
summary: 左端から右へ進み、右端で折り返して左へ戻る形だけに限って、全部の点を回る最短の道を正確に求める。
---

## 概要

巡回セールスマン問題は、点が増えるととても正確には解けない。1990 年ごろの教科書でベントリーが紹介したこの形は、「右へ行く道と左へ戻る道」に限ることで、2 乗の手間で正確に解ける。加工機の針の動きなど、限られた形でもよい場面では十分に役立つ。

## 仕組み

1. 点を左から順に並べる
2. 行きの道と帰りの道を、2 人が同時に右へ進むと考える
3. 表[i][j] = 2 人が i と j にいて、そこまでの点を全部通った最短
4. 次の点は、どちらか 1 人が必ず通る

## 特性・トレードオフ

- **本当の最短との差**: 点の散らばり方によっては、少し長くなる

## 実装例

`bitonicTour([[0,2],[1,5],[2,1],[4,4],[5,0],[6,3],[8,5],[9,1]])` の結果は `25.0336`(図と同じ入力)。

```python
import math

def bitonic_tour(p: list[list[float]]) -> float:
    n = len(p)
    best = [[1.0e9] * n for _ in range(n)]
    from_ = [[0] * n for _ in range(n)]
    best[0][1] = math.hypot(p[0][0] - p[1][0], p[0][1] - p[1][1])
    for j in range(2, n):
        for i in range(j - 1):
            best[i][j] = best[i][j - 1] + math.hypot(p[j][0] - p[j - 1][0], p[j][1] - p[j - 1][1])
        for k in range(j - 1):
            c = best[k][j - 1] + math.hypot(p[j][0] - p[k][0], p[j][1] - p[k][1])
            if c < best[j - 1][j]:
                best[j - 1][j] = c
                from_[j - 1][j] = k
    all = best[n - 2][n - 1] + math.hypot(p[n - 1][0] - p[n - 2][0], p[n - 1][1] - p[n - 2][1])
    return all
```

```typescript
function bitonicTour(p: number[][]): number {
  const n = p.length;
  const best = Array.from({ length: n }, () => Array<number>(n).fill(1.0e9));
  const from = Array.from({ length: n }, () => Array<number>(n).fill(0));
  best[0][1] = Math.hypot(p[0][0] - p[1][0], p[0][1] - p[1][1]);
  for (let j = 2; j < n; j++) {
    for (let i = 0; i < j - 1; i++) {
      best[i][j] = best[i][j - 1] + Math.hypot(p[j][0] - p[j - 1][0], p[j][1] - p[j - 1][1]);
    }
    for (let k = 0; k < j - 1; k++) {
      const c = best[k][j - 1] + Math.hypot(p[j][0] - p[k][0], p[j][1] - p[k][1]);
      if (c < best[j - 1][j]) {
        best[j - 1][j] = c;
        from[j - 1][j] = k;
      }
    }
  }
  const all = best[n - 2][n - 1] + Math.hypot(p[n - 1][0] - p[n - 2][0], p[n - 1][1] - p[n - 2][1]);
  return all;
}
```

```cpp
#include <cmath>
#include <vector>

double bitonicTour(const std::vector<std::vector<double>>& p) {
    int n = (int)p.size();
    std::vector<std::vector<double>> best(n, std::vector<double>(n, 1.0e9));
    std::vector<std::vector<int>> from(n, std::vector<int>(n, 0));
    best[0][1] = std::hypot(p[0][0] - p[1][0], p[0][1] - p[1][1]);
    for (int j = 2; j < n; j++) {
        for (int i = 0; i < j - 1; i++) {
            best[i][j] = best[i][j - 1] + std::hypot(p[j][0] - p[j - 1][0], p[j][1] - p[j - 1][1]);
        }
        for (int k = 0; k < j - 1; k++) {
            double c = best[k][j - 1] + std::hypot(p[j][0] - p[k][0], p[j][1] - p[k][1]);
            if (c < best[j - 1][j]) {
                best[j - 1][j] = c;
                from[j - 1][j] = k;
            }
        }
    }
    double all = best[n - 2][n - 1] + std::hypot(p[n - 1][0] - p[n - 2][0], p[n - 1][1] - p[n - 2][1]);
    return all;
}
```

```rust
fn bitonic_tour(p: &[Vec<f64>]) -> f64 {
    let n = p.len() as i32;
    let mut best = vec![vec![1.0e9; n as usize]; n as usize];
    let mut from = vec![vec![0; n as usize]; n as usize];
    best[0][1] = (p[0][0] - p[1][0]).hypot(p[0][1] - p[1][1]);
    for j in 2..n {
        for i in 0..j - 1 {
            best[i as usize][j as usize] = best[i as usize][(j - 1) as usize] + (p[j as usize][0] - p[(j - 1) as usize][0]).hypot(p[j as usize][1] - p[(j - 1) as usize][1]);
        }
        for k in 0..j - 1 {
            let c = best[k as usize][(j - 1) as usize] + (p[j as usize][0] - p[k as usize][0]).hypot(p[j as usize][1] - p[k as usize][1]);
            if c < best[(j - 1) as usize][j as usize] {
                best[(j - 1) as usize][j as usize] = c;
                from[(j - 1) as usize][j as usize] = k;
            }
        }
    }
    let all = best[(n - 2) as usize][(n - 1) as usize] + (p[(n - 1) as usize][0] - p[(n - 2) as usize][0]).hypot(p[(n - 1) as usize][1] - p[(n - 2) as usize][1]);
    all
}
```

```csharp
static double BitonicTour(List<List<double>> p)
{
    int n = p.Count;
    List<List<double>> best = Enumerable.Range(0, n).Select(_ => Enumerable.Repeat(1.0e9, n).ToList()).ToList();
    List<List<int>> from = Enumerable.Range(0, n).Select(_ => Enumerable.Repeat(0, n).ToList()).ToList();
    best[0][1] = Math.Sqrt((p[0][0] - p[1][0]) * (p[0][0] - p[1][0]) + (p[0][1] - p[1][1]) * (p[0][1] - p[1][1]));
    for (int j = 2; j < n; j++)
    {
        for (int i = 0; i < j - 1; i++)
        {
            best[i][j] = best[i][j - 1] + Math.Sqrt((p[j][0] - p[j - 1][0]) * (p[j][0] - p[j - 1][0]) + (p[j][1] - p[j - 1][1]) * (p[j][1] - p[j - 1][1]));
        }
        for (int k = 0; k < j - 1; k++)
        {
            double c = best[k][j - 1] + Math.Sqrt((p[j][0] - p[k][0]) * (p[j][0] - p[k][0]) + (p[j][1] - p[k][1]) * (p[j][1] - p[k][1]));
            if (c < best[j - 1][j])
            {
                best[j - 1][j] = c;
                from[j - 1][j] = k;
            }
        }
    }
    double all = best[n - 2][n - 1] + Math.Sqrt((p[n - 1][0] - p[n - 2][0]) * (p[n - 1][0] - p[n - 2][0]) + (p[n - 1][1] - p[n - 2][1]) * (p[n - 1][1] - p[n - 2][1]));
    return all;
}
```
