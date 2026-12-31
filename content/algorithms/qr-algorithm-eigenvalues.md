---
name: QR 法
category: 数値計算
subcategory: 線形代数計算
complexity: "1 回が O(n³)"
summary: 行列を QR に分けて逆の順に掛け直すだけで、すべての固有値が対角に並ぶ。
---

## 概要

1961 年にフランシスとクブラノフスカヤが、別々に見つけた。A = QR と分けて RQ と掛け直しても、固有値は変わらない。ふしぎなことに、これをくり返すだけで対角より下が 0 に近づいていく。20 世紀の最も大切な算法の 1 つに選ばれている。

## 仕組み

1. 行列を、直角な行列 Q と上三角の行列 R に分ける
2. 逆の順に R × Q を計算し、新しい行列にする
3. 対角より下が 0 に近づくまでくり返す

## 特性・トレードオフ

- **速くする**: 先にヘッセンベルク形に直し、ずらし(シフト)を入れる
- **べき乗法との関係**: 全部の向きを同時に行うべき乗法になっている

## 実装例

`qrAlgorithm([[4,1,2],[1,3,0],[2,0,5]],14)` の結果は `[6.6691,3.476,1.8549]`(図と同じ入力)。

```python
import math

def qr_algorithm(a: list[list[int]], rounds: int) -> list[float]:
    n = len(a)
    m = [[0.0] * n for _ in range(n)]
    for i in range(n):
        for j in range(n):
            m[i][j] = a[i][j] + 0.0
    for t in range(rounds):
        q = [[0.0] * n for _ in range(n)]
        r = [[0.0] * n for _ in range(n)]
        next_ = [[0.0] * n for _ in range(n)]
        for j in range(n):
            v: list[float] = []
            for i in range(n):
                v.append(m[i][j])
            for k in range(j):
                for i in range(n):
                    r[k][j] += q[i][k] * m[i][j]
                for i in range(n):
                    v[i] -= r[k][j] * q[i][k]
            len_ = 0.0
            for x in v:
                len_ += x * x
            r[j][j] = math.sqrt(len_)
            for i in range(n):
                q[i][j] = v[i] / r[j][j]
        for i in range(n):
            for j in range(n):
                for k in range(n):
                    next_[i][j] += r[i][k] * q[k][j]
        m = next_
    out: list[float] = []
    for i in range(n):
        out.append(m[i][i])
    return out
```

```typescript
function qrAlgorithm(a: number[][], rounds: number): number[] {
  const n = a.length;
  let m: number[][] = Array.from({ length: n }, () => Array<number>(n).fill(0.0));
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      m[i][j] = a[i][j] + 0.0;
    }
  }
  for (let t = 0; t < rounds; t++) {
    const q: number[][] = Array.from({ length: n }, () => Array<number>(n).fill(0.0));
    const r: number[][] = Array.from({ length: n }, () => Array<number>(n).fill(0.0));
    const next: number[][] = Array.from({ length: n }, () => Array<number>(n).fill(0.0));
    for (let j = 0; j < n; j++) {
      const v: number[] = [];
      for (let i = 0; i < n; i++) {
        v.push(m[i][j]);
      }
      for (let k = 0; k < j; k++) {
        for (let i = 0; i < n; i++) {
          r[k][j] += q[i][k] * m[i][j];
        }
        for (let i = 0; i < n; i++) {
          v[i] -= r[k][j] * q[i][k];
        }
      }
      let len = 0.0;
      for (const x of v) {
        len += x * x;
      }
      r[j][j] = Math.sqrt(len);
      for (let i = 0; i < n; i++) {
        q[i][j] = v[i] / r[j][j];
      }
    }
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        for (let k = 0; k < n; k++) {
          next[i][j] += r[i][k] * q[k][j];
        }
      }
    }
    m = next;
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

std::vector<double> qrAlgorithm(const std::vector<std::vector<int>>& a, int rounds) {
    int n = (int)a.size();
    std::vector<std::vector<double>> m(n, std::vector<double>(n, 0.0));
    for (int i = 0; i < n; i++) {
        for (int j = 0; j < n; j++) {
            m[i][j] = a[i][j] + 0.0;
        }
    }
    for (int t = 0; t < rounds; t++) {
        std::vector<std::vector<double>> q(n, std::vector<double>(n, 0.0));
        std::vector<std::vector<double>> r(n, std::vector<double>(n, 0.0));
        std::vector<std::vector<double>> next(n, std::vector<double>(n, 0.0));
        for (int j = 0; j < n; j++) {
            std::vector<double> v;
            for (int i = 0; i < n; i++) {
                v.push_back(m[i][j]);
            }
            for (int k = 0; k < j; k++) {
                for (int i = 0; i < n; i++) {
                    r[k][j] += q[i][k] * m[i][j];
                }
                for (int i = 0; i < n; i++) {
                    v[i] -= r[k][j] * q[i][k];
                }
            }
            double len = 0.0;
            for (double x : v) {
                len += x * x;
            }
            r[j][j] = std::sqrt(len);
            for (int i = 0; i < n; i++) {
                q[i][j] = v[i] / r[j][j];
            }
        }
        for (int i = 0; i < n; i++) {
            for (int j = 0; j < n; j++) {
                for (int k = 0; k < n; k++) {
                    next[i][j] += r[i][k] * q[k][j];
                }
            }
        }
        m = next;
    }
    std::vector<double> out;
    for (int i = 0; i < n; i++) {
        out.push_back(m[i][i]);
    }
    return out;
}
```

```rust
fn qr_algorithm(a: &[Vec<i32>], rounds: i32) -> Vec<f64> {
    let n = a.len() as i32;
    let mut m = vec![vec![0.0_f64; n as usize]; n as usize];
    for i in 0..n {
        for j in 0..n {
            m[i as usize][j as usize] = a[i as usize][j as usize] as f64 + 0.0;
        }
    }
    for t in 0..rounds {
        let mut q = vec![vec![0.0_f64; n as usize]; n as usize];
        let mut r = vec![vec![0.0_f64; n as usize]; n as usize];
        let mut next = vec![vec![0.0_f64; n as usize]; n as usize];
        for j in 0..n {
            let mut v: Vec<f64> = vec![];
            for i in 0..n {
                v.push(m[i as usize][j as usize]);
            }
            for k in 0..j {
                for i in 0..n {
                    r[k as usize][j as usize] += q[i as usize][k as usize] * m[i as usize][j as usize];
                }
                for i in 0..n {
                    v[i as usize] -= r[k as usize][j as usize] * q[i as usize][k as usize];
                }
            }
            let mut len: f64 = 0.0;
            for &x in &v {
                len += x * x;
            }
            r[j as usize][j as usize] = len.sqrt();
            for i in 0..n {
                q[i as usize][j as usize] = v[i as usize] / r[j as usize][j as usize];
            }
        }
        for i in 0..n {
            for j in 0..n {
                for k in 0..n {
                    next[i as usize][j as usize] += r[i as usize][k as usize] * q[k as usize][j as usize];
                }
            }
        }
        m = next.clone();
    }
    let mut out: Vec<f64> = vec![];
    for i in 0..n {
        out.push(m[i as usize][i as usize]);
    }
    out
}
```

```csharp
static List<double> QrAlgorithm(List<List<int>> a, int rounds)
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
    for (int t = 0; t < rounds; t++)
    {
        List<List<double>> q = Enumerable.Range(0, n).Select(_ => Enumerable.Repeat(0.0, n).ToList()).ToList();
        List<List<double>> r = Enumerable.Range(0, n).Select(_ => Enumerable.Repeat(0.0, n).ToList()).ToList();
        List<List<double>> next = Enumerable.Range(0, n).Select(_ => Enumerable.Repeat(0.0, n).ToList()).ToList();
        for (int j = 0; j < n; j++)
        {
            var v = new List<double>();
            for (int i = 0; i < n; i++)
            {
                v.Add(m[i][j]);
            }
            for (int k = 0; k < j; k++)
            {
                for (int i = 0; i < n; i++)
                {
                    r[k][j] += q[i][k] * m[i][j];
                }
                for (int i = 0; i < n; i++)
                {
                    v[i] -= r[k][j] * q[i][k];
                }
            }
            double len = 0.0;
            foreach (double x in v)
            {
                len += x * x;
            }
            r[j][j] = Math.Sqrt(len);
            for (int i = 0; i < n; i++)
            {
                q[i][j] = v[i] / r[j][j];
            }
        }
        for (int i = 0; i < n; i++)
        {
            for (int j = 0; j < n; j++)
            {
                for (int k = 0; k < n; k++)
                {
                    next[i][j] += r[i][k] * q[k][j];
                }
            }
        }
        m = next;
    }
    var @out = new List<double>();
    for (int i = 0; i < n; i++)
    {
        @out.Add(m[i][i]);
    }
    return @out;
}
```
