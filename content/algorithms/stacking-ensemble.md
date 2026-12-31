---
name: スタッキング(まとめ方も学ぶ)
category: 機械学習
subcategory: 教師あり学習
complexity: 予想の数 × 学習の手間
summary: いくつかの予想の結果を、もう 1 つの予想の入力にして、「だれをどれだけ信じるか」もデータから学ぶ。
---

## 概要

多数決や平均では、いつも外す予想も同じ重さで数えてしまう。1992 年、ウォルパートは、予想のくせまで学ぶ「積み重ねた一般化」を示した。データ分析の競技会では、上位の多くがこの方法を使ってきた。ずるを防ぐために、まとめ役の学習には、元の予想が見ていないデータを使う。

## 仕組み

1. それぞれの予想が、まだ見ていないデータに答える
2. その答えを並べて、まとめ役の入力にする
3. ずれの 2 乗が最小になる重みを求める
4. 重みを掛けて足した物が、最後の答え

## 特性・トレードオフ

- **気をつける点**: 学習に使ったデータで重みを決めると、覚えこんだ予想を信じすぎる

## 実装例

`stacking([[2.2,1.4,3],[3.1,2.6,3],[4.3,3.3,3],[4.9,4.8,3],[6.2,5.1,3],[6.8,6.6,3]],[2,3,4,5,6,7])` の結果は `[0.6359,0.4015,-0.0024]`(図と同じ入力)。

```python
def stacking(rows: list[list[float]], ys: list[float]) -> list[float]:
    m = len(rows[0])
    a = [[0.0] * (m + 1) for _ in range(m)]
    for k in range(len(rows)):
        for i in range(m):
            for j in range(m):
                a[i][j] += rows[k][i] * rows[k][j]
            a[i][m] += rows[k][i] * ys[k]
    for i in range(m):
        a[i][i] += 0.01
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
function stacking(rows: number[][], ys: number[]): number[] {
  const m = rows[0].length;
  const a = Array.from({ length: m }, () => Array<number>(m + 1).fill(0.0));
  for (let k = 0; k < rows.length; k++) {
    for (let i = 0; i < m; i++) {
      for (let j = 0; j < m; j++) {
        a[i][j] += rows[k][i] * rows[k][j];
      }
      a[i][m] += rows[k][i] * ys[k];
    }
  }
  for (let i = 0; i < m; i++) {
    a[i][i] += 0.01;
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
#include <vector>

std::vector<double> stacking(const std::vector<std::vector<double>>& rows, const std::vector<double>& ys) {
    int m = (int)rows[0].size();
    std::vector<std::vector<double>> a(m, std::vector<double>(m + 1, 0.0));
    for (int k = 0; k < (int)rows.size(); k++) {
        for (int i = 0; i < m; i++) {
            for (int j = 0; j < m; j++) {
                a[i][j] += rows[k][i] * rows[k][j];
            }
            a[i][m] += rows[k][i] * ys[k];
        }
    }
    for (int i = 0; i < m; i++) {
        a[i][i] += 0.01;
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
fn stacking(rows: &[Vec<f64>], ys: &[f64]) -> Vec<f64> {
    let m = rows[0].len() as i32;
    let mut a = vec![vec![0.0_f64; (m + 1) as usize]; m as usize];
    for k in 0..rows.len() as i32 {
        for i in 0..m {
            for j in 0..m {
                a[i as usize][j as usize] += rows[k as usize][i as usize] * rows[k as usize][j as usize];
            }
            a[i as usize][m as usize] += rows[k as usize][i as usize] * ys[k as usize];
        }
    }
    for i in 0..m {
        a[i as usize][i as usize] += 0.01;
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
static List<double> Stacking(List<List<double>> rows, List<double> ys)
{
    int m = rows[0].Count;
    List<List<double>> a = Enumerable.Range(0, m).Select(_ => Enumerable.Repeat(0.0, m + 1).ToList()).ToList();
    for (int k = 0; k < rows.Count; k++)
    {
        for (int i = 0; i < m; i++)
        {
            for (int j = 0; j < m; j++)
            {
                a[i][j] += rows[k][i] * rows[k][j];
            }
            a[i][m] += rows[k][i] * ys[k];
        }
    }
    for (int i = 0; i < m; i++)
    {
        a[i][i] += 0.01;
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
