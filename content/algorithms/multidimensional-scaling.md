---
name: 多次元尺度構成法(MDS)
category: 機械学習
subcategory: 教師なし学習
complexity: "1 回が O(点の数²)"
summary: 「互いの距離」だけが分かっている物を、その距離をできるだけ守るように、平らな地図に並べる。
---

## 概要

都市の間の距離の表だけから、地図を描けるだろうか。1952 年のトーガソン、1964 年のクラスカルたちは、似ている度合いの表から点の配置を作る方法をまとめた。味やブランドの「似ている・似ていない」を地図にして眺めるなど、心理学や市場の調査で広く使われる。

## 仕組み

1. 点をでたらめに置く
2. いまの距離と、本当の距離のずれを見る
3. 遠すぎれば引き寄せ、近すぎれば押し離す
4. ずれが減らなくなるまでくり返す

## 特性・トレードオフ

- **分からないこと**: 地図の向きと、裏表
- **注意**: 本当の次元が高いと、平らには収めきれない

## 実装例

`mds([[0,3,5,4],[3,0,4,5],[5,4,0,3],[4,5,3,0]],40,3)` の結果は `0`(図と同じ入力)。

```python
import math

def mds(want: list[list[float]], steps: int, seed: int) -> float:
    n = len(want)
    p: list[list[float]] = []
    s = seed
    stress = 0.0
    for i in range(n):
        s = s * 16807 % 2147483647
        x = s / 2147483647 * 2 - 1
        s = s * 16807 % 2147483647
        p.append([x, s / 2147483647 * 2 - 1])
    for t in range(1, steps + 1):
        move = [[0.0] * 2 for _ in range(n)]
        stress = 0
        for i in range(n):
            for j in range(n):
                if i == j:
                    continue
                d = math.hypot(p[i][0] - p[j][0], p[i][1] - p[j][1]) + 1e-9
                gap = want[i][j] - d
                stress += gap * gap / 2
                for k in range(2):
                    move[i][k] += 0.1 * gap * (p[i][k] - p[j][k]) / d
        for i in range(n):
            for k in range(2):
                p[i][k] += move[i][k]
    return stress
```

```typescript
function mds(want: number[][], steps: number, seed: number): number {
  const n = want.length;
  const p: number[][] = [];
  let s = seed;
  let stress = 0.0;
  for (let i = 0; i < n; i++) {
    s = (s * 16807) % 2147483647;
    const x = s / 2147483647 * 2 - 1;
    s = (s * 16807) % 2147483647;
    p.push([x, s / 2147483647 * 2 - 1]);
  }
  for (let t = 1; t <= steps; t++) {
    const move = Array.from({ length: n }, () => Array<number>(2).fill(0.0));
    stress = 0;
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        if (i === j) {
          continue;
        }
        const d = Math.hypot(p[i][0] - p[j][0], p[i][1] - p[j][1]) + 1e-9;
        const gap = want[i][j] - d;
        stress += gap * gap / 2;
        for (let k = 0; k < 2; k++) {
          move[i][k] += 0.1 * gap * (p[i][k] - p[j][k]) / d;
        }
      }
    }
    for (let i = 0; i < n; i++) {
      for (let k = 0; k < 2; k++) {
        p[i][k] += move[i][k];
      }
    }
  }
  return stress;
}
```

```cpp
#include <cmath>
#include <vector>

double mds(const std::vector<std::vector<double>>& want, long long steps, long long seed) {
    long long n = (long long)want.size();
    std::vector<std::vector<double>> p;
    long long s = seed;
    double stress = 0.0;
    for (long long i = 0; i < n; i++) {
        s = s * 16807 % 2147483647;
        double x = s / 2147483647.0 * 2 - 1;
        s = s * 16807 % 2147483647;
        p.push_back(std::vector<double>{x, s / 2147483647.0 * 2 - 1});
    }
    for (long long t = 1; t <= steps; t++) {
        std::vector<std::vector<double>> move(n, std::vector<double>(2, 0.0));
        stress = 0.0;
        for (long long i = 0; i < n; i++) {
            for (long long j = 0; j < n; j++) {
                if (i == j) {
                    continue;
                }
                double d = std::hypot(p[i][0] - p[j][0], p[i][1] - p[j][1]) + 1e-9;
                double gap = want[i][j] - d;
                stress += gap * gap / 2;
                for (long long k = 0; k < 2; k++) {
                    move[i][k] += 0.1 * gap * (p[i][k] - p[j][k]) / d;
                }
            }
        }
        for (long long i = 0; i < n; i++) {
            for (long long k = 0; k < 2; k++) {
                p[i][k] += move[i][k];
            }
        }
    }
    return stress;
}
```

```rust
fn mds(want: &[Vec<f64>], steps: i64, seed: i64) -> f64 {
    let n = want.len() as i64;
    let mut p: Vec<Vec<f64>> = vec![];
    let mut s = seed;
    let mut stress: f64 = 0.0;
    for i in 0..n {
        s = s * 16807 % 2147483647;
        let x = s as f64 / 2147483647.0 * 2.0 - 1.0;
        s = s * 16807 % 2147483647;
        p.push(vec![x, s as f64 / 2147483647.0 * 2.0 - 1.0]);
    }
    for t in 1..=steps {
        let mut move_ = vec![vec![0.0_f64; 2]; n as usize];
        stress = 0.0;
        for i in 0..n {
            for j in 0..n {
                if i == j {
                    continue;
                }
                let d = (p[i as usize][0] - p[j as usize][0]).hypot(p[i as usize][1] - p[j as usize][1]) + 1e-9;
                let gap = want[i as usize][j as usize] - d;
                stress += gap * gap / 2.0;
                for k in 0..2 {
                    move_[i as usize][k as usize] += 0.1 * gap * (p[i as usize][k as usize] - p[j as usize][k as usize]) / d;
                }
            }
        }
        for i in 0..n {
            for k in 0..2 {
                p[i as usize][k as usize] += move_[i as usize][k as usize];
            }
        }
    }
    stress
}
```

```csharp
static double Mds(List<List<double>> want, long steps, long seed)
{
    long n = want.Count;
    var p = new List<List<double>>();
    long s = seed;
    double stress = 0.0;
    for (long i = 0; i < n; i++)
    {
        s = s * 16807 % 2147483647;
        double x = s / 2147483647.0 * 2 - 1;
        s = s * 16807 % 2147483647;
        p.Add(new List<double> { x, s / 2147483647.0 * 2 - 1 });
    }
    for (long t = 1; t <= steps; t++)
    {
        List<List<double>> move = Enumerable.Range(0, (int)n).Select(_ => Enumerable.Repeat(0.0, 2).ToList()).ToList();
        stress = 0.0;
        for (long i = 0; i < n; i++)
        {
            for (long j = 0; j < n; j++)
            {
                if (i == j)
                {
                    continue;
                }
                double d = Math.Sqrt((p[(int)i][0] - p[(int)j][0]) * (p[(int)i][0] - p[(int)j][0]) + (p[(int)i][1] - p[(int)j][1]) * (p[(int)i][1] - p[(int)j][1])) + 1e-9;
                double gap = want[(int)i][(int)j] - d;
                stress += gap * gap / 2;
                for (long k = 0; k < 2; k++)
                {
                    move[(int)i][(int)k] += 0.1 * gap * (p[(int)i][(int)k] - p[(int)j][(int)k]) / d;
                }
            }
        }
        for (long i = 0; i < n; i++)
        {
            for (long k = 0; k < 2; k++)
            {
                p[(int)i][(int)k] += move[(int)i][(int)k];
            }
        }
    }
    return stress;
}
```
