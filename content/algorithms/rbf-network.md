---
name: 放射基底関数ネットワーク
category: 機械学習
subcategory: 教師あり学習
complexity: O(データ × 山の数²)
summary: 入力の近くの山ほど強く反応する部品を並べ、その重み付きの和で関数を表す。重みは連立方程式で一度に決まる。
---

## 概要

1988 年、ブルームヘッドとロウは、離れた点の間を山形の関数で埋める補間の方法を、3 層の神経回路とみなせることを示した。山の場所を決めてしまえば、重みは最小二乗法で一度に解け、少しずつ学ぶ必要がない。どの山が効いているかが分かりやすいのも長所。

## 仕組み

1. 入力の上に、山(中心と幅)を並べる
2. データごとに、それぞれの山の反応を計算する
3. ずれの 2 乗が最小になる重みを、連立方程式で解く
4. 重みを掛けた山を足すと、予想の曲線になる

## 特性・トレードオフ

- **幅**: 狭いとデータの間がへこみ、広いと細かい形が出ない

## 実装例

`rbfFit([0,0.8,1.6,2.4,3.2,4,4.8,5.6,6.4],[0.1,0.8,1,0.6,0,-0.7,-1,-0.6,0.1],[0,1.6,3.2,4.8,6.4],1.2)` の結果は `[-0.2922,1.1544,-0.0126,-1.2317,0.5562]`(図と同じ入力)。

```python
import math

def rbf_fit(xs: list[float], ys: list[float], mid: list[float], wide: float) -> list[float]:
    m = len(mid)
    a = [[0.0] * (m + 1) for _ in range(m)]
    for k in range(len(xs)):
        h: list[float] = []
        for c in mid:
            h.append(math.exp(-((xs[k] - c) * (xs[k] - c)) / (2 * wide * wide)))
        for i in range(m):
            for j in range(m):
                a[i][j] += h[i] * h[j]
            a[i][m] += h[i] * ys[k]
    for i in range(m):
        a[i][i] += 1e-6
    for c in range(m):
        for r in range(m):
            if r == c:
                continue
            q = a[r][c] / a[c][c]
            for k in range(c, m + 1):
                a[r][k] -= q * a[c][k]
    w: list[float] = []
    for i in range(m):
        w.append(a[i][m] / a[i][i])
    return w
```

```typescript
function rbfFit(xs: number[], ys: number[], mid: number[], wide: number): number[] {
  const m = mid.length;
  const a = Array.from({ length: m }, () => Array<number>(m + 1).fill(0.0));
  for (let k = 0; k < xs.length; k++) {
    const h: number[] = [];
    for (const c of mid) {
      h.push(Math.exp(-((xs[k] - c) * (xs[k] - c)) / (2 * wide * wide)));
    }
    for (let i = 0; i < m; i++) {
      for (let j = 0; j < m; j++) {
        a[i][j] += h[i] * h[j];
      }
      a[i][m] += h[i] * ys[k];
    }
  }
  for (let i = 0; i < m; i++) {
    a[i][i] += 1e-6;
  }
  for (let c = 0; c < m; c++) {
    for (let r = 0; r < m; r++) {
      if (r === c) {
        continue;
      }
      const q = a[r][c] / a[c][c];
      for (let k = c; k <= m; k++) {
        a[r][k] -= q * a[c][k];
      }
    }
  }
  const w: number[] = [];
  for (let i = 0; i < m; i++) {
    w.push(a[i][m] / a[i][i]);
  }
  return w;
}
```

```cpp
#include <cmath>
#include <vector>

std::vector<double> rbfFit(const std::vector<double>& xs, const std::vector<double>& ys, const std::vector<double>& mid, double wide) {
    int m = (int)mid.size();
    std::vector<std::vector<double>> a(m, std::vector<double>(m + 1, 0.0));
    for (int k = 0; k < (int)xs.size(); k++) {
        std::vector<double> h;
        for (double c : mid) {
            h.push_back(std::exp(-((xs[k] - c) * (xs[k] - c)) / (2 * wide * wide)));
        }
        for (int i = 0; i < m; i++) {
            for (int j = 0; j < m; j++) {
                a[i][j] += h[i] * h[j];
            }
            a[i][m] += h[i] * ys[k];
        }
    }
    for (int i = 0; i < m; i++) {
        a[i][i] += 1e-6;
    }
    for (int c = 0; c < m; c++) {
        for (int r = 0; r < m; r++) {
            if (r == c) {
                continue;
            }
            double q = a[r][c] / a[c][c];
            for (int k = c; k <= m; k++) {
                a[r][k] -= q * a[c][k];
            }
        }
    }
    std::vector<double> w;
    for (int i = 0; i < m; i++) {
        w.push_back(a[i][m] / a[i][i]);
    }
    return w;
}
```

```rust
fn rbf_fit(xs: &[f64], ys: &[f64], mid: &[f64], wide: f64) -> Vec<f64> {
    let m = mid.len() as i32;
    let mut a = vec![vec![0.0_f64; (m + 1) as usize]; m as usize];
    for k in 0..xs.len() as i32 {
        let mut h: Vec<f64> = vec![];
        for &c in mid {
            h.push((-((xs[k as usize] - c) * (xs[k as usize] - c)) / (2.0 * wide * wide)).exp());
        }
        for i in 0..m {
            for j in 0..m {
                a[i as usize][j as usize] += h[i as usize] * h[j as usize];
            }
            a[i as usize][m as usize] += h[i as usize] * ys[k as usize];
        }
    }
    for i in 0..m {
        a[i as usize][i as usize] += 1e-6;
    }
    for c in 0..m {
        for r in 0..m {
            if r == c {
                continue;
            }
            let q = a[r as usize][c as usize] / a[c as usize][c as usize];
            for k in c..=m {
                a[r as usize][k as usize] -= q * a[c as usize][k as usize];
            }
        }
    }
    let mut w: Vec<f64> = vec![];
    for i in 0..m {
        w.push(a[i as usize][m as usize] / a[i as usize][i as usize]);
    }
    w
}
```

```csharp
static List<double> RbfFit(List<double> xs, List<double> ys, List<double> mid, double wide)
{
    int m = mid.Count;
    List<List<double>> a = Enumerable.Range(0, m).Select(_ => Enumerable.Repeat(0.0, m + 1).ToList()).ToList();
    for (int k = 0; k < xs.Count; k++)
    {
        var h = new List<double>();
        foreach (double c in mid)
        {
            h.Add(Math.Exp(-((xs[k] - c) * (xs[k] - c)) / (2 * wide * wide)));
        }
        for (int i = 0; i < m; i++)
        {
            for (int j = 0; j < m; j++)
            {
                a[i][j] += h[i] * h[j];
            }
            a[i][m] += h[i] * ys[k];
        }
    }
    for (int i = 0; i < m; i++)
    {
        a[i][i] += 1e-6;
    }
    for (int c = 0; c < m; c++)
    {
        for (int r = 0; r < m; r++)
        {
            if (r == c)
            {
                continue;
            }
            double q = a[r][c] / a[c][c];
            for (int k = c; k <= m; k++)
            {
                a[r][k] -= q * a[c][k];
            }
        }
    }
    var w = new List<double>();
    for (int i = 0; i < m; i++)
    {
        w.Add(a[i][m] / a[i][i]);
    }
    return w;
}
```
