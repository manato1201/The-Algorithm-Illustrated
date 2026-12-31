---
name: ヤコビ法(固有値)
category: 数値計算
subcategory: 線形代数計算
complexity: "1 周が O(n³)"
summary: 対称な行列のいちばん大きいはみ出しを回転で消し続け、対角だけにする。
---

## 概要

1846 年、ヤコビは惑星の軌道の計算のために、対称な行列の固有値を求める方法を考えた。対角の外で最も大きい値を、ちょうどよい回転で 0 にする。ほかの所は少し戻るが、全体のはみ出しは必ず減り、最後は対角に固有値が並ぶ。

## 仕組み

1. 対角の外で、絶対値が最も大きいマスを選ぶ
2. そのマスが 0 になる角度で、行と列を回す
3. はみ出しがなくなるまでくり返す

## 特性・トレードオフ

- **計算量**: 1 回が O(n)。数周で終わる
- **長所**: とても正確。並列にもしやすい

## 実装例

`jacobiEigen([[4,2,1],[2,5,3],[1,3,6]])` の結果は `[9.3485,3.7302,1.9213]`(図と同じ入力)。

```python
import math

def jacobi_eigen(a: list[list[int]]) -> list[float]:
    n = len(a)
    m = [[0.0] * n for _ in range(n)]
    for i in range(n):
        for j in range(n):
            m[i][j] = a[i][j] + 0.0
    for t in range(30):
        p = 0
        q = 1
        for i in range(n):
            for j in range(i + 1, n):
                if abs(m[i][j]) > abs(m[p][q]):
                    p = i
                    q = j
        if abs(m[p][q]) < 1e-9:
            break
        w = math.atan2(2 * m[p][q], m[p][p] - m[q][q]) / 2
        c = math.cos(w)
        s = math.sin(w)
        for k in range(n):
            u = m[k][p]
            v = m[k][q]
            m[k][p] = c * u + s * v
            m[k][q] = c * v - s * u
        for k in range(n):
            u = m[p][k]
            v = m[q][k]
            m[p][k] = c * u + s * v
            m[q][k] = c * v - s * u
    out: list[float] = []
    for i in range(n):
        out.append(m[i][i])
    return out
```

```typescript
function jacobiEigen(a: number[][]): number[] {
  const n = a.length;
  const m: number[][] = Array.from({ length: n }, () => Array<number>(n).fill(0.0));
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      m[i][j] = a[i][j] + 0.0;
    }
  }
  for (let t = 0; t < 30; t++) {
    let p = 0;
    let q = 1;
    for (let i = 0; i < n; i++) {
      for (let j = i + 1; j < n; j++) {
        if (Math.abs(m[i][j]) > Math.abs(m[p][q])) {
          p = i;
          q = j;
        }
      }
    }
    if (Math.abs(m[p][q]) < 1e-9) {
      break;
    }
    const w = Math.atan2(2 * m[p][q], m[p][p] - m[q][q]) / 2;
    const c = Math.cos(w);
    const s = Math.sin(w);
    for (let k = 0; k < n; k++) {
      const u = m[k][p];
      const v = m[k][q];
      m[k][p] = c * u + s * v;
      m[k][q] = c * v - s * u;
    }
    for (let k = 0; k < n; k++) {
      const u = m[p][k];
      const v = m[q][k];
      m[p][k] = c * u + s * v;
      m[q][k] = c * v - s * u;
    }
  }
  const out: number[] = [];
  for (let i = 0; i < n; i++) {
    out.push(m[i][i]);
  }
  return out;
}
```

```cpp
#include <cmath>
#include <vector>

std::vector<double> jacobiEigen(const std::vector<std::vector<int>>& a) {
    int n = (int)a.size();
    std::vector<std::vector<double>> m(n, std::vector<double>(n, 0.0));
    for (int i = 0; i < n; i++) {
        for (int j = 0; j < n; j++) {
            m[i][j] = a[i][j] + 0.0;
        }
    }
    for (int t = 0; t < 30; t++) {
        int p = 0;
        int q = 1;
        for (int i = 0; i < n; i++) {
            for (int j = i + 1; j < n; j++) {
                if (std::abs(m[i][j]) > std::abs(m[p][q])) {
                    p = i;
                    q = j;
                }
            }
        }
        if (std::abs(m[p][q]) < 1e-9) {
            break;
        }
        double w = std::atan2(2 * m[p][q], m[p][p] - m[q][q]) / 2;
        double c = std::cos(w);
        double s = std::sin(w);
        for (int k = 0; k < n; k++) {
            double u = m[k][p];
            double v = m[k][q];
            m[k][p] = c * u + s * v;
            m[k][q] = c * v - s * u;
        }
        for (int k = 0; k < n; k++) {
            double u = m[p][k];
            double v = m[q][k];
            m[p][k] = c * u + s * v;
            m[q][k] = c * v - s * u;
        }
    }
    std::vector<double> out;
    for (int i = 0; i < n; i++) {
        out.push_back(m[i][i]);
    }
    return out;
}
```

```rust
fn jacobi_eigen(a: &[Vec<i32>]) -> Vec<f64> {
    let n = a.len() as i32;
    let mut m = vec![vec![0.0_f64; n as usize]; n as usize];
    for i in 0..n {
        for j in 0..n {
            m[i as usize][j as usize] = a[i as usize][j as usize] as f64 + 0.0;
        }
    }
    for t in 0..30 {
        let mut p: i32 = 0;
        let mut q: i32 = 1;
        for i in 0..n {
            for j in i + 1..n {
                if m[i as usize][j as usize].abs() > m[p as usize][q as usize].abs() {
                    p = i;
                    q = j;
                }
            }
        }
        if m[p as usize][q as usize].abs() < 1e-9 {
            break;
        }
        let w = (2.0 * m[p as usize][q as usize]).atan2(m[p as usize][p as usize] - m[q as usize][q as usize]) / 2.0;
        let c = w.cos();
        let s = w.sin();
        for k in 0..n {
            let u = m[k as usize][p as usize];
            let v = m[k as usize][q as usize];
            m[k as usize][p as usize] = c * u + s * v;
            m[k as usize][q as usize] = c * v - s * u;
        }
        for k in 0..n {
            let u = m[p as usize][k as usize];
            let v = m[q as usize][k as usize];
            m[p as usize][k as usize] = c * u + s * v;
            m[q as usize][k as usize] = c * v - s * u;
        }
    }
    let mut out: Vec<f64> = vec![];
    for i in 0..n {
        out.push(m[i as usize][i as usize]);
    }
    out
}
```

```csharp
static List<double> JacobiEigen(List<List<int>> a)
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
    for (int t = 0; t < 30; t++)
    {
        int p = 0;
        int q = 1;
        for (int i = 0; i < n; i++)
        {
            for (int j = i + 1; j < n; j++)
            {
                if (Math.Abs(m[i][j]) > Math.Abs(m[p][q]))
                {
                    p = i;
                    q = j;
                }
            }
        }
        if (Math.Abs(m[p][q]) < 1e-9)
        {
            break;
        }
        double w = Math.Atan2(2 * m[p][q], m[p][p] - m[q][q]) / 2;
        double c = Math.Cos(w);
        double s = Math.Sin(w);
        for (int k = 0; k < n; k++)
        {
            double u = m[k][p];
            double v = m[k][q];
            m[k][p] = c * u + s * v;
            m[k][q] = c * v - s * u;
        }
        for (int k = 0; k < n; k++)
        {
            double u = m[p][k];
            double v = m[q][k];
            m[p][k] = c * u + s * v;
            m[q][k] = c * v - s * u;
        }
    }
    var @out = new List<double>();
    for (int i = 0; i < n; i++)
    {
        @out.Add(m[i][i]);
    }
    return @out;
}
```
