---
name: 掃き出し法による逆行列
category: 数値計算
subcategory: 線形代数計算
complexity: O(n³)
summary: 行列の右に単位行列を並べ、左を単位行列に直すと、右が逆行列になる。
---

## 概要

行列で「割る」には逆行列がいる。左を単位行列に変える行の操作は、逆行列を掛けるのと同じこと。だから、同じ操作を単位行列にもしておけば、そのまま逆行列が残る。手で計算するときの、いちばん分かりやすい方法。

## 仕組み

1. 行列の右に、単位行列を並べる
2. 対角が 1、ほかの行が 0 になるように、行を割って引く
3. 左が単位行列になったら、右が逆行列

## 特性・トレードオフ

- **計算量**: O(n³)
- **実際には**: 連立方程式を解くだけなら、逆行列は作らない方が速く正確

## 実装例

`inverse([[2,1,1],[1,3,2],[1,0,2]])` の結果は `[[0.6667,-0.2222,-0.1111],[0,0.3333,-0.3333],[-0.3333,0.1111,0.5556]]`(図と同じ入力)。

```python
def inverse(a: list[list[int]]) -> list[list[float]]:
    n = len(a)
    m = [[0.0] * (2 * n) for _ in range(n)]
    for i in range(n):
        for j in range(n):
            m[i][j] = a[i][j] + 0.0
        m[i][n + i] = 1.0
    for k in range(n):
        p = k
        for i in range(k + 1, n):
            if abs(m[i][k]) > abs(m[p][k]):
                p = i
        if p != k:
            m[p], m[k] = m[k], m[p]
        d = m[k][k]
        for j in range(2 * n):
            m[k][j] /= d
        for i in range(n):
            if i == k:
                continue
            t = m[i][k]
            for j in range(2 * n):
                m[i][j] -= t * m[k][j]
    out: list[list[float]] = []
    for r in m:
        out.append(r[n:2 * n])
    return out
```

```typescript
function inverse(a: number[][]): number[][] {
  const n = a.length;
  const m: number[][] = Array.from({ length: n }, () => Array<number>(2 * n).fill(0.0));
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      m[i][j] = a[i][j] + 0.0;
    }
    m[i][n + i] = 1.0;
  }
  for (let k = 0; k < n; k++) {
    let p = k;
    for (let i = k + 1; i < n; i++) {
      if (Math.abs(m[i][k]) > Math.abs(m[p][k])) {
        p = i;
      }
    }
    if (p !== k) {
      [m[p], m[k]] = [m[k], m[p]];
    }
    const d = m[k][k];
    for (let j = 0; j < 2 * n; j++) {
      m[k][j] /= d;
    }
    for (let i = 0; i < n; i++) {
      if (i === k) {
        continue;
      }
      const t = m[i][k];
      for (let j = 0; j < 2 * n; j++) {
        m[i][j] -= t * m[k][j];
      }
    }
  }
  const out: number[][] = [];
  for (const r of m) {
    out.push(r.slice(n, 2 * n));
  }
  return out;
}
```

```cpp
#include <cmath>
#include <utility>
#include <vector>

std::vector<std::vector<double>> inverse(const std::vector<std::vector<int>>& a) {
    int n = (int)a.size();
    std::vector<std::vector<double>> m(n, std::vector<double>(2 * n, 0.0));
    for (int i = 0; i < n; i++) {
        for (int j = 0; j < n; j++) {
            m[i][j] = a[i][j] + 0.0;
        }
        m[i][n + i] = 1.0;
    }
    for (int k = 0; k < n; k++) {
        int p = k;
        for (int i = k + 1; i < n; i++) {
            if (std::abs(m[i][k]) > std::abs(m[p][k])) {
                p = i;
            }
        }
        if (p != k) {
            std::swap(m[p], m[k]);
        }
        double d = m[k][k];
        for (int j = 0; j < 2 * n; j++) {
            m[k][j] /= d;
        }
        for (int i = 0; i < n; i++) {
            if (i == k) {
                continue;
            }
            double t = m[i][k];
            for (int j = 0; j < 2 * n; j++) {
                m[i][j] -= t * m[k][j];
            }
        }
    }
    std::vector<std::vector<double>> out;
    for (const std::vector<double>& r : m) {
        out.push_back(std::vector<double>(r.begin() + n, r.begin() + 2 * n));
    }
    return out;
}
```

```rust
fn inverse(a: &[Vec<i32>]) -> Vec<Vec<f64>> {
    let n = a.len() as i32;
    let mut m = vec![vec![0.0_f64; (2 * n) as usize]; n as usize];
    for i in 0..n {
        for j in 0..n {
            m[i as usize][j as usize] = a[i as usize][j as usize] as f64 + 0.0;
        }
        m[i as usize][(n + i) as usize] = 1.0;
    }
    for k in 0..n {
        let mut p = k;
        for i in k + 1..n {
            if m[i as usize][k as usize].abs() > m[p as usize][k as usize].abs() {
                p = i;
            }
        }
        if p != k {
            m.swap(p as usize, k as usize);
        }
        let d = m[k as usize][k as usize];
        for j in 0..2 * n {
            m[k as usize][j as usize] /= d;
        }
        for i in 0..n {
            if i == k {
                continue;
            }
            let t = m[i as usize][k as usize];
            for j in 0..2 * n {
                m[i as usize][j as usize] -= t * m[k as usize][j as usize];
            }
        }
    }
    let mut out: Vec<Vec<f64>> = vec![];
    for r in &m {
        out.push(r[n as usize..(2 * n) as usize].to_vec());
    }
    out
}
```

```csharp
static List<List<double>> Inverse(List<List<int>> a)
{
    int n = a.Count;
    List<List<double>> m = Enumerable.Range(0, n).Select(_ => Enumerable.Repeat(0.0, 2 * n).ToList()).ToList();
    for (int i = 0; i < n; i++)
    {
        for (int j = 0; j < n; j++)
        {
            m[i][j] = a[i][j] + 0.0;
        }
        m[i][n + i] = 1.0;
    }
    for (int k = 0; k < n; k++)
    {
        int p = k;
        for (int i = k + 1; i < n; i++)
        {
            if (Math.Abs(m[i][k]) > Math.Abs(m[p][k]))
            {
                p = i;
            }
        }
        if (p != k)
        {
            (m[p], m[k]) = (m[k], m[p]);
        }
        double d = m[k][k];
        for (int j = 0; j < 2 * n; j++)
        {
            m[k][j] /= d;
        }
        for (int i = 0; i < n; i++)
        {
            if (i == k)
            {
                continue;
            }
            double t = m[i][k];
            for (int j = 0; j < 2 * n; j++)
            {
                m[i][j] -= t * m[k][j];
            }
        }
    }
    var @out = new List<List<double>>();
    foreach (List<double> r in m)
    {
        @out.Add(r.GetRange(n, 2 * n - n));
    }
    return @out;
}
```
