---
name: 行列分解(推薦)
category: 機械学習
subcategory: 教師なし学習
complexity: 回数 × 点数の数 × 成分の数
summary: 人と品物を、それぞれ少しの数で表し、その積が点数になるように学習する。
---

## 概要

2006 年に始まった映画の推薦の競技会で、一気に広まった方法。人の「好み」と品物の「特徴」を、名前を付けないまま 2 つほどの数にして、掛け合わせると点数になるように決める。すき間だらけの表でも、付いている点数だけで学べる。

## 仕組み

1. 人ごと、品物ごとに、小さい数を成分の数だけ用意する
2. 付いている点数を 1 つ選び、積との差を求める
3. 差が減る向きへ、両方の数を少し動かす。くり返す

## 特性・トレードオフ

- **結果**: 空いているマスにも、予想の点数が入る
- **正則化**: 数が大きくなりすぎないように、少しずつ縮める

## 実装例

`factorize([[5,4,1,-1],[4,-1,1,1],[1,1,-1,5],[-1,1,5,4]],240)` の結果は `[[4.977,3.9526,1.0008,1.0418],[3.9527,3.1465,1.0024,0.9945],[1.0007,1.0024,6.0725,4.9342],[1.0418,0.9945,4.9342,4.0201]]`(図と同じ入力)。

```python
def factorize(rate: list[list[int]], rounds: int) -> list[list[float]]:
    n = len(rate)
    m = len(rate[0])
    a = [[0.0] * 2 for _ in range(n)]
    b = [[0.0] * 2 for _ in range(m)]
    for i in range(n):
        a[i][0] = 0.5 + 0.1 * i
        a[i][1] = 0.9 - 0.1 * i
        b[i][0] = 0.4 + 0.15 * i
        b[i][1] = 1 - 0.15 * i
    for t in range(1, rounds + 1):
        err = 0.0
        seen = 0
        for i in range(n):
            for j in range(m):
                if rate[i][j] < 0:
                    continue
                e = rate[i][j] - a[i][0] * b[j][0] - a[i][1] * b[j][1]
                err += e * e
                seen += 1
                for k in range(2):
                    u = a[i][k]
                    v = b[j][k]
                    a[i][k] += 0.03 * (e * v - 0.02 * u)
                    b[j][k] += 0.03 * (e * u - 0.02 * v)
    out: list[list[float]] = []
    for u in a:
        row: list[float] = []
        for v in b:
            row.append(u[0] * v[0] + u[1] * v[1])
        out.append(row)
    return out
```

```typescript
function factorize(rate: number[][], rounds: number): number[][] {
  const n = rate.length;
  const m = rate[0].length;
  const a: number[][] = Array.from({ length: n }, () => Array<number>(2).fill(0.0));
  const b: number[][] = Array.from({ length: m }, () => Array<number>(2).fill(0.0));
  for (let i = 0; i < n; i++) {
    a[i][0] = 0.5 + 0.1 * i;
    a[i][1] = 0.9 - 0.1 * i;
    b[i][0] = 0.4 + 0.15 * i;
    b[i][1] = 1 - 0.15 * i;
  }
  for (let t = 1; t <= rounds; t++) {
    let err = 0.0;
    let seen = 0;
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < m; j++) {
        if (rate[i][j] < 0) {
          continue;
        }
        const e = rate[i][j] - a[i][0] * b[j][0] - a[i][1] * b[j][1];
        err += e * e;
        seen++;
        for (let k = 0; k < 2; k++) {
          const u = a[i][k];
          const v = b[j][k];
          a[i][k] += 0.03 * (e * v - 0.02 * u);
          b[j][k] += 0.03 * (e * u - 0.02 * v);
        }
      }
    }
  }
  const out: number[][] = [];
  for (const u of a) {
    const row: number[] = [];
    for (const v of b) {
      row.push(u[0] * v[0] + u[1] * v[1]);
    }
    out.push(row);
  }
  return out;
}
```

```cpp
#include <vector>

std::vector<std::vector<double>> factorize(const std::vector<std::vector<int>>& rate, int rounds) {
    int n = (int)rate.size();
    int m = (int)rate[0].size();
    std::vector<std::vector<double>> a(n, std::vector<double>(2, 0.0));
    std::vector<std::vector<double>> b(m, std::vector<double>(2, 0.0));
    for (int i = 0; i < n; i++) {
        a[i][0] = 0.5 + 0.1 * i;
        a[i][1] = 0.9 - 0.1 * i;
        b[i][0] = 0.4 + 0.15 * i;
        b[i][1] = 1 - 0.15 * i;
    }
    for (int t = 1; t <= rounds; t++) {
        double err = 0.0;
        int seen = 0;
        for (int i = 0; i < n; i++) {
            for (int j = 0; j < m; j++) {
                if (rate[i][j] < 0) {
                    continue;
                }
                double e = rate[i][j] - a[i][0] * b[j][0] - a[i][1] * b[j][1];
                err += e * e;
                seen++;
                for (int k = 0; k < 2; k++) {
                    double u = a[i][k];
                    double v = b[j][k];
                    a[i][k] += 0.03 * (e * v - 0.02 * u);
                    b[j][k] += 0.03 * (e * u - 0.02 * v);
                }
            }
        }
    }
    std::vector<std::vector<double>> out;
    for (const std::vector<double>& u : a) {
        std::vector<double> row;
        for (const std::vector<double>& v : b) {
            row.push_back(u[0] * v[0] + u[1] * v[1]);
        }
        out.push_back(row);
    }
    return out;
}
```

```rust
fn factorize(rate: &[Vec<i32>], rounds: i32) -> Vec<Vec<f64>> {
    let n = rate.len() as i32;
    let m = rate[0].len() as i32;
    let mut a = vec![vec![0.0_f64; 2]; n as usize];
    let mut b = vec![vec![0.0_f64; 2]; m as usize];
    for i in 0..n {
        a[i as usize][0] = 0.5 + 0.1 * i as f64;
        a[i as usize][1] = 0.9 - 0.1 * i as f64;
        b[i as usize][0] = 0.4 + 0.15 * i as f64;
        b[i as usize][1] = 1.0 - 0.15 * i as f64;
    }
    for t in 1..=rounds {
        let mut err: f64 = 0.0;
        let mut seen: i32 = 0;
        for i in 0..n {
            for j in 0..m {
                if rate[i as usize][j as usize] < 0 {
                    continue;
                }
                let e = rate[i as usize][j as usize] as f64 - a[i as usize][0] * b[j as usize][0] - a[i as usize][1] * b[j as usize][1];
                err += e * e;
                seen += 1;
                for k in 0..2 {
                    let u = a[i as usize][k as usize];
                    let v = b[j as usize][k as usize];
                    a[i as usize][k as usize] += 0.03 * (e * v - 0.02 * u);
                    b[j as usize][k as usize] += 0.03 * (e * u - 0.02 * v);
                }
            }
        }
    }
    let mut out: Vec<Vec<f64>> = vec![];
    for u in &a {
        let mut row: Vec<f64> = vec![];
        for v in &b {
            row.push(u[0] * v[0] + u[1] * v[1]);
        }
        out.push(row.clone());
    }
    out
}
```

```csharp
static List<List<double>> Factorize(List<List<int>> rate, int rounds)
{
    int n = rate.Count;
    int m = rate[0].Count;
    List<List<double>> a = Enumerable.Range(0, n).Select(_ => Enumerable.Repeat(0.0, 2).ToList()).ToList();
    List<List<double>> b = Enumerable.Range(0, m).Select(_ => Enumerable.Repeat(0.0, 2).ToList()).ToList();
    for (int i = 0; i < n; i++)
    {
        a[i][0] = 0.5 + 0.1 * i;
        a[i][1] = 0.9 - 0.1 * i;
        b[i][0] = 0.4 + 0.15 * i;
        b[i][1] = 1 - 0.15 * i;
    }
    for (int t = 1; t <= rounds; t++)
    {
        double err = 0.0;
        int seen = 0;
        for (int i = 0; i < n; i++)
        {
            for (int j = 0; j < m; j++)
            {
                if (rate[i][j] < 0)
                {
                    continue;
                }
                double e = rate[i][j] - a[i][0] * b[j][0] - a[i][1] * b[j][1];
                err += e * e;
                seen++;
                for (int k = 0; k < 2; k++)
                {
                    double u = a[i][k];
                    double v = b[j][k];
                    a[i][k] += 0.03 * (e * v - 0.02 * u);
                    b[j][k] += 0.03 * (e * u - 0.02 * v);
                }
            }
        }
    }
    var @out = new List<List<double>>();
    foreach (List<double> u in a)
    {
        var row = new List<double>();
        foreach (List<double> v in b)
        {
            row.Add(u[0] * v[0] + u[1] * v[1]);
        }
        @out.Add(row);
    }
    return @out;
}
```
