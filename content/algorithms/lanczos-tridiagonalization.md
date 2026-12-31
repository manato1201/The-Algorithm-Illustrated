---
name: ランチョス法(三重対角化)
category: 数値計算
subcategory: 線形代数計算
complexity: "1 回が行列とベクトルの掛け算 1 つ"
summary: 行列を掛けては前の 2 本と直角に直し、大きな対称行列を、対角とその両どなりだけの小さな行列に縮める。
---

## 概要

1950 年、ランチョスは、大きな行列の固有値を、行列を掛けることだけで求める方法を考えた。対称な行列なら、直角にする相手は直前の 2 本だけでよい。行列の中身を書きかえないので、0 の多い巨大な行列に向き、量子力学の計算や、文書の意味の分析で活躍してきた。

## 仕組み

1. 長さ 1 のベクトル q から始める
2. 行列を掛け、q の成分(α)と、1 つ前の成分(β)を引く
3. 残りの長さが次の β。長さ 1 にして次の q にする
4. α と β を並べると、三重対角行列になる

## 特性・トレードオフ

- **分かること**: 大きい固有値と小さい固有値から先に、正確に出る
- **弱点**: 丸め誤差で直角がくずれる。直し直す工夫が要る

## 実装例

`lanczos([[4,1,0,2,1],[1,3,1,0,0],[0,1,5,1,2],[2,0,1,2,0],[1,0,2,0,6]],5)` の結果は `[[7.2,1.833,0,0,0],[1.833,3.0857,2.4571,0,0],[0,2.4571,2.9129,0.7434,0],[0,0,0.7434,3.2426,0.7328],[0,0,0,0.7328,3.5588]]`(図と同じ入力)。

```python
import math

def lanczos(a: list[list[float]], m: int) -> list[list[float]]:
    n = len(a)
    t = [[0.0] * m for _ in range(m)]
    q = [1 / math.sqrt(n)] * n
    old = [0.0] * n
    beta = 0.0
    for k in range(m):
        w: list[float] = []
        alpha = 0.0
        for i in range(n):
            v = 0.0
            for j in range(n):
                v += a[i][j] * q[j]
            w.append(v)
            alpha += v * q[i]
        t[k][k] = alpha
        size = 0.0
        for i in range(n):
            w[i] -= alpha * q[i] + beta * old[i]
            size += w[i] * w[i]
        beta = math.sqrt(size)
        if k + 1 == m or beta < 1e-9:
            break
        t[k][k + 1] = beta
        t[k + 1][k] = beta
        old = q
        next_: list[float] = []
        for v in w:
            next_.append(v / beta)
        q = next_
    return t
```

```typescript
function lanczos(a: number[][], m: number): number[][] {
  const n = a.length;
  const t = Array.from({ length: m }, () => Array<number>(m).fill(0.0));
  let q = Array<number>(n).fill(1 / Math.sqrt(n));
  let old = Array<number>(n).fill(0.0);
  let beta = 0.0;
  for (let k = 0; k < m; k++) {
    const w: number[] = [];
    let alpha = 0.0;
    for (let i = 0; i < n; i++) {
      let v = 0.0;
      for (let j = 0; j < n; j++) {
        v += a[i][j] * q[j];
      }
      w.push(v);
      alpha += v * q[i];
    }
    t[k][k] = alpha;
    let size = 0.0;
    for (let i = 0; i < n; i++) {
      w[i] -= alpha * q[i] + beta * old[i];
      size += w[i] * w[i];
    }
    beta = Math.sqrt(size);
    if (k + 1 === m || beta < 1e-9) {
      break;
    }
    t[k][k + 1] = beta;
    t[k + 1][k] = beta;
    old = q;
    const next: number[] = [];
    for (const v of w) {
      next.push(v / beta);
    }
    q = next;
  }
  return t;
}
```

```cpp
#include <cmath>
#include <vector>

std::vector<std::vector<double>> lanczos(const std::vector<std::vector<double>>& a, int m) {
    int n = (int)a.size();
    std::vector<std::vector<double>> t(m, std::vector<double>(m, 0.0));
    std::vector<double> q(n, 1 / std::sqrt(n));
    std::vector<double> old(n, 0.0);
    double beta = 0.0;
    for (int k = 0; k < m; k++) {
        std::vector<double> w;
        double alpha = 0.0;
        for (int i = 0; i < n; i++) {
            double v = 0.0;
            for (int j = 0; j < n; j++) {
                v += a[i][j] * q[j];
            }
            w.push_back(v);
            alpha += v * q[i];
        }
        t[k][k] = alpha;
        double size = 0.0;
        for (int i = 0; i < n; i++) {
            w[i] -= alpha * q[i] + beta * old[i];
            size += w[i] * w[i];
        }
        beta = std::sqrt(size);
        if (k + 1 == m || beta < 1e-9) {
            break;
        }
        t[k][k + 1] = beta;
        t[k + 1][k] = beta;
        old = q;
        std::vector<double> next;
        for (double v : w) {
            next.push_back(v / beta);
        }
        q = next;
    }
    return t;
}
```

```rust
fn lanczos(a: &[Vec<f64>], m: i32) -> Vec<Vec<f64>> {
    let n = a.len() as i32;
    let mut t = vec![vec![0.0_f64; m as usize]; m as usize];
    let mut q = vec![1.0 / (n as f64).sqrt(); n as usize];
    let mut old = vec![0.0_f64; n as usize];
    let mut beta: f64 = 0.0;
    for k in 0..m {
        let mut w: Vec<f64> = vec![];
        let mut alpha: f64 = 0.0;
        for i in 0..n {
            let mut v: f64 = 0.0;
            for j in 0..n {
                v += a[i as usize][j as usize] * q[j as usize];
            }
            w.push(v);
            alpha += v * q[i as usize];
        }
        t[k as usize][k as usize] = alpha;
        let mut size: f64 = 0.0;
        for i in 0..n {
            w[i as usize] -= alpha * q[i as usize] + beta * old[i as usize];
            size += w[i as usize] * w[i as usize];
        }
        beta = size.sqrt();
        if k + 1 == m || beta < 1e-9 {
            break;
        }
        t[k as usize][(k + 1) as usize] = beta;
        t[(k + 1) as usize][k as usize] = beta;
        old = q.clone();
        let mut next: Vec<f64> = vec![];
        for &v in &w {
            next.push(v / beta);
        }
        q = next.clone();
    }
    t
}
```

```csharp
static List<List<double>> Lanczos(List<List<double>> a, int m)
{
    int n = a.Count;
    List<List<double>> t = Enumerable.Range(0, m).Select(_ => Enumerable.Repeat(0.0, m).ToList()).ToList();
    List<double> q = Enumerable.Repeat(1 / Math.Sqrt(n), n).ToList();
    List<double> old = Enumerable.Repeat(0.0, n).ToList();
    double beta = 0.0;
    for (int k = 0; k < m; k++)
    {
        var w = new List<double>();
        double alpha = 0.0;
        for (int i = 0; i < n; i++)
        {
            double v = 0.0;
            for (int j = 0; j < n; j++)
            {
                v += a[i][j] * q[j];
            }
            w.Add(v);
            alpha += v * q[i];
        }
        t[k][k] = alpha;
        double size = 0.0;
        for (int i = 0; i < n; i++)
        {
            w[i] -= alpha * q[i] + beta * old[i];
            size += w[i] * w[i];
        }
        beta = Math.Sqrt(size);
        if (k + 1 == m || beta < 1e-9)
        {
            break;
        }
        t[k][k + 1] = beta;
        t[k + 1][k] = beta;
        old = q;
        var next = new List<double>();
        foreach (double v in w)
        {
            next.Add(v / beta);
        }
        q = next;
    }
    return t;
}
```
