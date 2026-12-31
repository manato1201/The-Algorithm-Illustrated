---
name: ギブンス回転
category: 数値計算
subcategory: 線形代数計算
complexity: "1 回が O(n)"
summary: "2 つの行だけを回転させて、狙ったマスを 1 つずつ 0 にする。"
---

## 概要

ハウスホルダー変換は列を丸ごと 0 にするが、もう 0 が多い行列では無駄になる。2 つの行だけを回転させれば、狙った 1 マスだけを 0 にでき、ほかの行には触らない。0 の多い行列や、データが 1 行ずつ増えるときに向く。

## 仕組み

1. 消したいマスと、対角のマスの 2 つを見る
2. 2 つの長さから、回転の角度を決める
3. 2 つの行全体に、その回転を掛ける

## 特性・トレードオフ

- **計算量**: 1 マスを消すのに O(n)
- **並列**: 離れた行どうしは同時に回せる

## 実装例

`givens([[6,5,0],[5,1,4],[0,4,3]])` の結果は `[[7.8102,4.4813,2.5607],[0,4.6817,0.9664],[0,0,-4.1843]]`(図と同じ入力)。

```python
import math

def givens(a: list[list[int]]) -> list[list[float]]:
    n = len(a)
    m = [[0.0] * n for _ in range(n)]
    for i in range(n):
        for j in range(n):
            m[i][j] = a[i][j] + 0.0
    for k in range(n):
        for i in range(k + 1, n):
            if abs(m[i][k]) < 1e-12:
                continue
            r = math.sqrt(m[k][k] * m[k][k] + m[i][k] * m[i][k])
            c = m[k][k] / r
            s = m[i][k] / r
            for j in range(n):
                u = m[k][j]
                v = m[i][j]
                m[k][j] = c * u + s * v
                m[i][j] = c * v - s * u
    return m
```

```typescript
function givens(a: number[][]): number[][] {
  const n = a.length;
  const m: number[][] = Array.from({ length: n }, () => Array<number>(n).fill(0.0));
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      m[i][j] = a[i][j] + 0.0;
    }
  }
  for (let k = 0; k < n; k++) {
    for (let i = k + 1; i < n; i++) {
      if (Math.abs(m[i][k]) < 1e-12) {
        continue;
      }
      const r = Math.sqrt(m[k][k] * m[k][k] + m[i][k] * m[i][k]);
      const c = m[k][k] / r;
      const s = m[i][k] / r;
      for (let j = 0; j < n; j++) {
        const u = m[k][j];
        const v = m[i][j];
        m[k][j] = c * u + s * v;
        m[i][j] = c * v - s * u;
      }
    }
  }
  return m;
}
```

```cpp
#include <cmath>
#include <vector>

std::vector<std::vector<double>> givens(const std::vector<std::vector<int>>& a) {
    int n = (int)a.size();
    std::vector<std::vector<double>> m(n, std::vector<double>(n, 0.0));
    for (int i = 0; i < n; i++) {
        for (int j = 0; j < n; j++) {
            m[i][j] = a[i][j] + 0.0;
        }
    }
    for (int k = 0; k < n; k++) {
        for (int i = k + 1; i < n; i++) {
            if (std::abs(m[i][k]) < 1e-12) {
                continue;
            }
            double r = std::sqrt(m[k][k] * m[k][k] + m[i][k] * m[i][k]);
            double c = m[k][k] / r;
            double s = m[i][k] / r;
            for (int j = 0; j < n; j++) {
                double u = m[k][j];
                double v = m[i][j];
                m[k][j] = c * u + s * v;
                m[i][j] = c * v - s * u;
            }
        }
    }
    return m;
}
```

```rust
fn givens(a: &[Vec<i32>]) -> Vec<Vec<f64>> {
    let n = a.len() as i32;
    let mut m = vec![vec![0.0_f64; n as usize]; n as usize];
    for i in 0..n {
        for j in 0..n {
            m[i as usize][j as usize] = a[i as usize][j as usize] as f64 + 0.0;
        }
    }
    for k in 0..n {
        for i in k + 1..n {
            if m[i as usize][k as usize].abs() < 1e-12 {
                continue;
            }
            let r = (m[k as usize][k as usize] * m[k as usize][k as usize] + m[i as usize][k as usize] * m[i as usize][k as usize]).sqrt();
            let c = m[k as usize][k as usize] / r;
            let s = m[i as usize][k as usize] / r;
            for j in 0..n {
                let u = m[k as usize][j as usize];
                let v = m[i as usize][j as usize];
                m[k as usize][j as usize] = c * u + s * v;
                m[i as usize][j as usize] = c * v - s * u;
            }
        }
    }
    m
}
```

```csharp
static List<List<double>> Givens(List<List<int>> a)
{
    int n = a.Count;
    List<List<double>> m = Enumerable.Range(0, n).Select(_ => Enumerable.Repeat(0.0, n).ToList()).ToList();
    for (int i = 0; i < n; i++)
    {
        for (int j = 0; j < n; j++)
        {
            m[i][j] = a[i][j] + 0.0;
        }
    }
    for (int k = 0; k < n; k++)
    {
        for (int i = k + 1; i < n; i++)
        {
            if (Math.Abs(m[i][k]) < 1e-12)
            {
                continue;
            }
            double r = Math.Sqrt(m[k][k] * m[k][k] + m[i][k] * m[i][k]);
            double c = m[k][k] / r;
            double s = m[i][k] / r;
            for (int j = 0; j < n; j++)
            {
                double u = m[k][j];
                double v = m[i][j];
                m[k][j] = c * u + s * v;
                m[i][j] = c * v - s * u;
            }
        }
    }
    return m;
}
```
