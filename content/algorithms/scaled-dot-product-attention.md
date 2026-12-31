---
name: 注意機構(スケール付き内積注意)
category: 機械学習
subcategory: 最適化基礎
complexity: O(語の数² × 次元)
summary: 語ごとに「ほかのどの語を見るべきか」を内積で点数にし、割合に直して、見る語の中身を混ぜ合わせる。
---

## 概要

文を前から順に読む仕組みでは、離れた語のつながりが薄れ、手分けもできない。2017 年、ヴァスワニたちは、順に読むのをやめて「全部の語が全部の語を直接見る」注意だけで組み立てたトランスフォーマーを発表した。いまの大きな言語モデルは、どれもこの計算をくり返している。

## 仕組み

1. 語ごとに、質問 Q・見出し K・中身 V を作る
2. Q と K の内積を、√次元 で割って点数にする
3. 行ごとにソフトマックスで割合に直す
4. 割合で V を混ぜる

## 特性・トレードオフ

- **√次元で割る理由**: 次元が大きいと内積も大きくなり、1 語だけに片寄るため
- **弱点**: 語の数の 2 乗の手間がかかる

## 実装例

`attention([[2,0],[0,2],[1,1],[2,0.5]],[[2,0],[0,2],[1,1],[1.5,0]],[[1,0],[0,1],[0.5,0.5],[0.8,0.1]])` の結果は `[[0.8444,0.1281],[0.1674,0.8282],[0.5569,0.4241],[0.8001,0.1747]]`(図と同じ入力)。

```python
import math

def attention(q: list[list[float]], k: list[list[float]], v: list[list[float]]) -> list[list[float]]:
    n = len(q)
    d = len(q[0])
    m = len(v[0])
    w = [[0.0] * n for _ in range(n)]
    out = [[0.0] * m for _ in range(n)]
    for i in range(n):
        total = 0.0
        for j in range(n):
            s = 0.0
            for c in range(d):
                s += q[i][c] * k[j][c]
            s /= math.sqrt(d)
            w[i][j] = math.exp(s)
            total += w[i][j]
        for j in range(n):
            w[i][j] /= total
            for c in range(m):
                out[i][c] += w[i][j] * v[j][c]
    return out
```

```typescript
function attention(q: number[][], k: number[][], v: number[][]): number[][] {
  const n = q.length;
  const d = q[0].length;
  const m = v[0].length;
  const w = Array.from({ length: n }, () => Array<number>(n).fill(0.0));
  const out = Array.from({ length: n }, () => Array<number>(m).fill(0.0));
  for (let i = 0; i < n; i++) {
    let total = 0.0;
    for (let j = 0; j < n; j++) {
      let s = 0.0;
      for (let c = 0; c < d; c++) {
        s += q[i][c] * k[j][c];
      }
      s /= Math.sqrt(d);
      w[i][j] = Math.exp(s);
      total += w[i][j];
    }
    for (let j = 0; j < n; j++) {
      w[i][j] /= total;
      for (let c = 0; c < m; c++) {
        out[i][c] += w[i][j] * v[j][c];
      }
    }
  }
  return out;
}
```

```cpp
#include <cmath>
#include <vector>

std::vector<std::vector<double>> attention(const std::vector<std::vector<double>>& q, const std::vector<std::vector<double>>& k, const std::vector<std::vector<double>>& v) {
    int n = (int)q.size();
    int d = (int)q[0].size();
    int m = (int)v[0].size();
    std::vector<std::vector<double>> w(n, std::vector<double>(n, 0.0));
    std::vector<std::vector<double>> out(n, std::vector<double>(m, 0.0));
    for (int i = 0; i < n; i++) {
        double total = 0.0;
        for (int j = 0; j < n; j++) {
            double s = 0.0;
            for (int c = 0; c < d; c++) {
                s += q[i][c] * k[j][c];
            }
            s /= std::sqrt(d);
            w[i][j] = std::exp(s);
            total += w[i][j];
        }
        for (int j = 0; j < n; j++) {
            w[i][j] /= total;
            for (int c = 0; c < m; c++) {
                out[i][c] += w[i][j] * v[j][c];
            }
        }
    }
    return out;
}
```

```rust
fn attention(q: &[Vec<f64>], k: &[Vec<f64>], v: &[Vec<f64>]) -> Vec<Vec<f64>> {
    let n = q.len() as i32;
    let d = q[0].len() as i32;
    let m = v[0].len() as i32;
    let mut w = vec![vec![0.0_f64; n as usize]; n as usize];
    let mut out = vec![vec![0.0_f64; m as usize]; n as usize];
    for i in 0..n {
        let mut total: f64 = 0.0;
        for j in 0..n {
            let mut s: f64 = 0.0;
            for c in 0..d {
                s += q[i as usize][c as usize] * k[j as usize][c as usize];
            }
            s /= (d as f64).sqrt();
            w[i as usize][j as usize] = s.exp();
            total += w[i as usize][j as usize];
        }
        for j in 0..n {
            w[i as usize][j as usize] /= total;
            for c in 0..m {
                out[i as usize][c as usize] += w[i as usize][j as usize] * v[j as usize][c as usize];
            }
        }
    }
    out
}
```

```csharp
static List<List<double>> Attention(List<List<double>> q, List<List<double>> k, List<List<double>> v)
{
    int n = q.Count;
    int d = q[0].Count;
    int m = v[0].Count;
    List<List<double>> w = Enumerable.Range(0, n).Select(_ => Enumerable.Repeat(0.0, n).ToList()).ToList();
    List<List<double>> @out = Enumerable.Range(0, n).Select(_ => Enumerable.Repeat(0.0, m).ToList()).ToList();
    for (int i = 0; i < n; i++)
    {
        double total = 0.0;
        for (int j = 0; j < n; j++)
        {
            double s = 0.0;
            for (int c = 0; c < d; c++)
            {
                s += q[i][c] * k[j][c];
            }
            s /= Math.Sqrt(d);
            w[i][j] = Math.Exp(s);
            total += w[i][j];
        }
        for (int j = 0; j < n; j++)
        {
            w[i][j] /= total;
            for (int c = 0; c < m; c++)
            {
                @out[i][c] += w[i][j] * v[j][c];
            }
        }
    }
    return @out;
}
```
