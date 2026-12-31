---
name: GMRES(一般化最小残差法)
category: 数値計算
subcategory: 線形代数計算
complexity: k 回で O(k × 行列の掛け算 + k²n)
summary: 行列を掛け続けてできる向きの中から、残りの大きさが最小になる組み合わせを選んで、連立方程式の答えに近づける。
---

## 概要

共役勾配法はとても速いが、対称な行列にしか使えない。1986 年、サードとシュルツは、どんな行列でも使えて、残りの大きさが決して増えない方法を発表した。流れの計算のような、対称でない大きな方程式を解く標準の道具になっている。

## 仕組み

1. 残りのベクトル r を、長さ 1 にして 1 本目の向きにする
2. 行列を掛け、前の向きと直角になるように直して、次の向きにする
3. その向きの中で、残りが最小になる混ぜ方を求める
4. 残りが十分に小さくなるまで向きを増やす

## 特性・トレードオフ

- **代わりの手間**: 向きを全部覚える。多くなったら、いったん作り直す

## 実装例

`gmres([[4,1,0,0,1],[0,5,1,0,0],[2,0,6,1,0],[0,1,0,3,1],[1,0,0,1,4]],[6,7,15,10,9])` の結果は `[0.8898,1.0433,1.7835,2.5197,1.3976]`(図と同じ入力)。

```python
import math

def gmres(a: list[list[float]], b: list[float]) -> list[float]:
    n = len(b)
    q: list[list[float]] = []
    w: list[list[float]] = []
    norm = 0.0
    for v in b:
        norm += v * v
    norm = math.sqrt(norm)
    x = [0.0] * n
    left = b[:]
    dir: list[float] = []
    for v in b:
        dir.append(v / norm)
    next_ = dir
    for k in range(n):
        # 前の向き(行列を掛けた後)と直角にそろえる
        p = next_[:]
        ap: list[float] = []
        for i in range(n):
            s = 0.0
            for j in range(n):
                s += a[i][j] * p[j]
            ap.append(s)
        for m in range(len(w)):
            s = 0.0
            for i in range(n):
                s += ap[i] * w[m][i]
            for i in range(n):
                ap[i] -= s * w[m][i]
                p[i] -= s * q[m][i]
        len_ = 0.0
        for v in ap:
            len_ += v * v
        len_ = math.sqrt(len_)
        if len_ < 1e-12:
            break
        for i in range(n):
            ap[i] /= len_
            p[i] /= len_
        q.append(p)
        w.append(ap)
        s = 0.0
        rest = 0.0
        for i in range(n):
            s += left[i] * ap[i]
        for i in range(n):
            x[i] += s * p[i]
            left[i] -= s * ap[i]
            rest += left[i] * left[i]
        next_ = ap[:]
    return x
```

```typescript
function gmres(a: number[][], b: number[]): number[] {
  const n = b.length;
  const q: number[][] = [];
  const w: number[][] = [];
  let norm = 0.0;
  for (const v of b) {
    norm += v * v;
  }
  norm = Math.sqrt(norm);
  const x = Array<number>(n).fill(0.0);
  const left = [...b];
  const dir: number[] = [];
  for (const v of b) {
    dir.push(v / norm);
  }
  let next = dir;
  for (let k = 0; k < n; k++) {
    // 前の向き(行列を掛けた後)と直角にそろえる
    const p = [...next];
    const ap: number[] = [];
    for (let i = 0; i < n; i++) {
      let s = 0.0;
      for (let j = 0; j < n; j++) {
        s += a[i][j] * p[j];
      }
      ap.push(s);
    }
    for (let m = 0; m < w.length; m++) {
      let s = 0.0;
      for (let i = 0; i < n; i++) {
        s += ap[i] * w[m][i];
      }
      for (let i = 0; i < n; i++) {
        ap[i] -= s * w[m][i];
        p[i] -= s * q[m][i];
      }
    }
    let len = 0.0;
    for (const v of ap) {
      len += v * v;
    }
    len = Math.sqrt(len);
    if (len < 1e-12) {
      break;
    }
    for (let i = 0; i < n; i++) {
      ap[i] /= len;
      p[i] /= len;
    }
    q.push(p);
    w.push(ap);
    let s = 0.0;
    let rest = 0.0;
    for (let i = 0; i < n; i++) {
      s += left[i] * ap[i];
    }
    for (let i = 0; i < n; i++) {
      x[i] += s * p[i];
      left[i] -= s * ap[i];
      rest += left[i] * left[i];
    }
    next = [...ap];
  }
  return x;
}
```

```cpp
#include <cmath>
#include <vector>

std::vector<double> gmres(const std::vector<std::vector<double>>& a, const std::vector<double>& b) {
    int n = (int)b.size();
    std::vector<std::vector<double>> q;
    std::vector<std::vector<double>> w;
    double norm = 0.0;
    for (double v : b) {
        norm += v * v;
    }
    norm = std::sqrt(norm);
    std::vector<double> x(n, 0.0);
    std::vector<double> left = b;
    std::vector<double> dir;
    for (double v : b) {
        dir.push_back(v / norm);
    }
    std::vector<double> next = dir;
    for (int k = 0; k < n; k++) {
        // 前の向き(行列を掛けた後)と直角にそろえる
        std::vector<double> p = next;
        std::vector<double> ap;
        for (int i = 0; i < n; i++) {
            double s = 0.0;
            for (int j = 0; j < n; j++) {
                s += a[i][j] * p[j];
            }
            ap.push_back(s);
        }
        for (int m = 0; m < (int)w.size(); m++) {
            double s = 0.0;
            for (int i = 0; i < n; i++) {
                s += ap[i] * w[m][i];
            }
            for (int i = 0; i < n; i++) {
                ap[i] -= s * w[m][i];
                p[i] -= s * q[m][i];
            }
        }
        double len = 0.0;
        for (double v : ap) {
            len += v * v;
        }
        len = std::sqrt(len);
        if (len < 1e-12) {
            break;
        }
        for (int i = 0; i < n; i++) {
            ap[i] /= len;
            p[i] /= len;
        }
        q.push_back(p);
        w.push_back(ap);
        double s = 0.0;
        double rest = 0.0;
        for (int i = 0; i < n; i++) {
            s += left[i] * ap[i];
        }
        for (int i = 0; i < n; i++) {
            x[i] += s * p[i];
            left[i] -= s * ap[i];
            rest += left[i] * left[i];
        }
        next = ap;
    }
    return x;
}
```

```rust
fn gmres(a: &[Vec<f64>], b: &[f64]) -> Vec<f64> {
    let n = b.len() as i32;
    let mut q: Vec<Vec<f64>> = vec![];
    let mut w: Vec<Vec<f64>> = vec![];
    let mut norm: f64 = 0.0;
    for &v in b {
        norm += v * v;
    }
    norm = norm.sqrt();
    let mut x = vec![0.0_f64; n as usize];
    let mut left = b.to_vec();
    let mut dir: Vec<f64> = vec![];
    for &v in b {
        dir.push(v / norm);
    }
    let mut next = dir.clone();
    for k in 0..n {
        // 前の向き(行列を掛けた後)と直角にそろえる
        let mut p = next.clone();
        let mut ap: Vec<f64> = vec![];
        for i in 0..n {
            let mut s: f64 = 0.0;
            for j in 0..n {
                s += a[i as usize][j as usize] * p[j as usize];
            }
            ap.push(s);
        }
        for m in 0..w.len() as i32 {
            let mut s: f64 = 0.0;
            for i in 0..n {
                s += ap[i as usize] * w[m as usize][i as usize];
            }
            for i in 0..n {
                ap[i as usize] -= s * w[m as usize][i as usize];
                p[i as usize] -= s * q[m as usize][i as usize];
            }
        }
        let mut len: f64 = 0.0;
        for &v in &ap {
            len += v * v;
        }
        len = len.sqrt();
        if len < 1e-12 {
            break;
        }
        for i in 0..n {
            ap[i as usize] /= len;
            p[i as usize] /= len;
        }
        q.push(p.clone());
        w.push(ap.clone());
        let mut s: f64 = 0.0;
        let mut rest: f64 = 0.0;
        for i in 0..n {
            s += left[i as usize] * ap[i as usize];
        }
        for i in 0..n {
            x[i as usize] += s * p[i as usize];
            left[i as usize] -= s * ap[i as usize];
            rest += left[i as usize] * left[i as usize];
        }
        next = ap.clone();
    }
    x
}
```

```csharp
static List<double> Gmres(List<List<double>> a, List<double> b)
{
    int n = b.Count;
    var q = new List<List<double>>();
    var w = new List<List<double>>();
    double norm = 0.0;
    foreach (double v in b)
    {
        norm += v * v;
    }
    norm = Math.Sqrt(norm);
    List<double> x = Enumerable.Repeat(0.0, n).ToList();
    var left = new List<double>(b);
    var dir = new List<double>();
    foreach (double v in b)
    {
        dir.Add(v / norm);
    }
    List<double> next = dir;
    for (int k = 0; k < n; k++)
    {
        // 前の向き(行列を掛けた後)と直角にそろえる
        var p = new List<double>(next);
        var ap = new List<double>();
        for (int i = 0; i < n; i++)
        {
            double s2 = 0.0;
            for (int j = 0; j < n; j++)
            {
                s2 += a[i][j] * p[j];
            }
            ap.Add(s2);
        }
        for (int m = 0; m < w.Count; m++)
        {
            double s2 = 0.0;
            for (int i = 0; i < n; i++)
            {
                s2 += ap[i] * w[m][i];
            }
            for (int i = 0; i < n; i++)
            {
                ap[i] -= s2 * w[m][i];
                p[i] -= s2 * q[m][i];
            }
        }
        double len = 0.0;
        foreach (double v in ap)
        {
            len += v * v;
        }
        len = Math.Sqrt(len);
        if (len < 1e-12)
        {
            break;
        }
        for (int i = 0; i < n; i++)
        {
            ap[i] /= len;
            p[i] /= len;
        }
        q.Add(p);
        w.Add(ap);
        double s = 0.0;
        double rest = 0.0;
        for (int i = 0; i < n; i++)
        {
            s += left[i] * ap[i];
        }
        for (int i = 0; i < n; i++)
        {
            x[i] += s * p[i];
            left[i] -= s * ap[i];
            rest += left[i] * left[i];
        }
        next = new List<double>(ap);
    }
    return x;
}
```
