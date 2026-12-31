---
name: ルメズ法(最大のずれを最小にする)
category: 数値計算
subcategory: 数値積分・微分方程式
complexity: "1 回が O(次数³ + 探す点)"
summary: ずれの山と谷の高さが全部そろうまで点を動かし、いちばん大きなずれが最小になる多項式を作る。
---

## 概要

最小二乗法は全体の平均を良くするが、どこか 1 か所で大きく外れることがある。計算機の sin や exp では、どこでも決めた桁まで合うことが大切。19 世紀にチェビシェフは、最良の式では、ずれが同じ高さで山と谷をくり返すことを見つけ、1934 年にルメズが、その式を求める手順を作った。

## 仕組み

1. 次数 + 2 個の点を選ぶ
2. その点で、ずれが +E, −E, +E … となる式を解く
3. ずれの山と谷の、本当の場所を探して点を移す
4. 高さがそろったら終わり

## 特性・トレードオフ

- **使い道**: 数学関数のライブラリ、信号のふるいの設計

## 実装例

`remez([0,0.3,0.8,1],4)` の結果は `[1.0088,0.8547,0.846,-0.0088]`(図と同じ入力)。

```python
import math

def remez(first: list[float], rounds: int) -> list[float]:
    x = first[:]
    n = 4
    out = [0.0, 0.0, 0.0, 0.0]
    for t in range(rounds):
        a = [[0.0] * (n + 1) for _ in range(n)]
        for i in range(n):
            a[i][0] = 1
            a[i][1] = x[i]
            a[i][2] = x[i] * x[i]
            a[i][3] = 1 if i % 2 == 0 else -1
            a[i][4] = math.exp(x[i])
        for c in range(n):
            p = c
            for r in range(c + 1, n):
                if abs(a[r][c]) > abs(a[p][c]):
                    p = r
            for k in range(n + 1):
                v = a[c][k]
                a[c][k] = a[p][k]
                a[p][k] = v
            for r in range(n):
                if r == c:
                    continue
                q = a[r][c] / a[c][c]
                for k in range(c, n + 1):
                    a[r][k] -= q * a[c][k]
        out = [a[0][4] / a[0][0], a[1][4] / a[1][1], a[2][4] / a[2][2], a[3][4] / a[3][3]]
        # 内側の 2 点を、ずれの山と谷へ動かす
        for m in range(1, 3):
            best = x[m]
            high = -1.0
            for k in range(1, 1000):
                v = k / 1000
                e = math.exp(v) - out[0] - out[1] * v - out[2] * v * v
                s = (1 if m % 2 == 0 else -1) * (1 if out[3] > 0 else -1)
                if e * s > high:
                    high = e * s
                    best = v
            x[m] = best
    return out
```

```typescript
function remez(first: number[], rounds: number): number[] {
  const x = [...first];
  const n = 4;
  let out = [0.0, 0.0, 0.0, 0.0];
  for (let t = 0; t < rounds; t++) {
    const a = Array.from({ length: n }, () => Array<number>(n + 1).fill(0.0));
    for (let i = 0; i < n; i++) {
      a[i][0] = 1;
      a[i][1] = x[i];
      a[i][2] = x[i] * x[i];
      a[i][3] = i % 2 === 0 ? 1 : -1;
      a[i][4] = Math.exp(x[i]);
    }
    for (let c = 0; c < n; c++) {
      let p = c;
      for (let r = c + 1; r < n; r++) {
        if (Math.abs(a[r][c]) > Math.abs(a[p][c])) {
          p = r;
        }
      }
      for (let k = 0; k <= n; k++) {
        const v = a[c][k];
        a[c][k] = a[p][k];
        a[p][k] = v;
      }
      for (let r = 0; r < n; r++) {
        if (r === c) {
          continue;
        }
        const q = a[r][c] / a[c][c];
        for (let k = c; k <= n; k++) {
          a[r][k] -= q * a[c][k];
        }
      }
    }
    out = [a[0][4] / a[0][0], a[1][4] / a[1][1], a[2][4] / a[2][2], a[3][4] / a[3][3]];
    // 内側の 2 点を、ずれの山と谷へ動かす
    for (let m = 1; m <= 2; m++) {
      let best = x[m];
      let high = -1.0;
      for (let k = 1; k < 1000; k++) {
        const v = k / 1000;
        const e = Math.exp(v) - out[0] - out[1] * v - out[2] * v * v;
        const s = (m % 2 === 0 ? 1 : -1) * (out[3] > 0 ? 1 : -1);
        if (e * s > high) {
          high = e * s;
          best = v;
        }
      }
      x[m] = best;
    }
  }
  return out;
}
```

```cpp
#include <cmath>
#include <vector>

std::vector<double> remez(const std::vector<double>& first, int rounds) {
    std::vector<double> x = first;
    int n = 4;
    std::vector<double> out = {0.0, 0.0, 0.0, 0.0};
    for (int t = 0; t < rounds; t++) {
        std::vector<std::vector<double>> a(n, std::vector<double>(n + 1, 0.0));
        for (int i = 0; i < n; i++) {
            a[i][0] = 1.0;
            a[i][1] = x[i];
            a[i][2] = x[i] * x[i];
            a[i][3] = i % 2 == 0 ? 1.0 : -1;
            a[i][4] = std::exp(x[i]);
        }
        for (int c = 0; c < n; c++) {
            int p = c;
            for (int r = c + 1; r < n; r++) {
                if (std::abs(a[r][c]) > std::abs(a[p][c])) {
                    p = r;
                }
            }
            for (int k = 0; k <= n; k++) {
                double v = a[c][k];
                a[c][k] = a[p][k];
                a[p][k] = v;
            }
            for (int r = 0; r < n; r++) {
                if (r == c) {
                    continue;
                }
                double q = a[r][c] / a[c][c];
                for (int k = c; k <= n; k++) {
                    a[r][k] -= q * a[c][k];
                }
            }
        }
        out = std::vector<double>{a[0][4] / a[0][0], a[1][4] / a[1][1], a[2][4] / a[2][2], a[3][4] / a[3][3]};
        // 内側の 2 点を、ずれの山と谷へ動かす
        for (int m = 1; m <= 2; m++) {
            double best = x[m];
            double high = -1.0;
            for (int k = 1; k < 1000; k++) {
                double v = k / 1000.0;
                double e = std::exp(v) - out[0] - out[1] * v - out[2] * v * v;
                int s = (m % 2 == 0 ? 1 : -1) * (out[3] > 0 ? 1 : -1);
                if (e * s > high) {
                    high = e * s;
                    best = v;
                }
            }
            x[m] = best;
        }
    }
    return out;
}
```

```rust
fn remez(first: &[f64], rounds: i32) -> Vec<f64> {
    let mut x = first.to_vec();
    let n = 4;
    let mut out = vec![0.0, 0.0, 0.0, 0.0];
    for t in 0..rounds {
        let mut a = vec![vec![0.0_f64; (n + 1) as usize]; n as usize];
        for i in 0..n {
            a[i as usize][0] = 1.0;
            a[i as usize][1] = x[i as usize];
            a[i as usize][2] = x[i as usize] * x[i as usize];
            a[i as usize][3] = if i % 2 == 0 { 1.0 } else { -1.0 };
            a[i as usize][4] = x[i as usize].exp();
        }
        for c in 0..n {
            let mut p = c;
            for r in c + 1..n {
                if a[r as usize][c as usize].abs() > a[p as usize][c as usize].abs() {
                    p = r;
                }
            }
            for k in 0..=n {
                let v = a[c as usize][k as usize];
                a[c as usize][k as usize] = a[p as usize][k as usize];
                a[p as usize][k as usize] = v;
            }
            for r in 0..n {
                if r == c {
                    continue;
                }
                let q = a[r as usize][c as usize] / a[c as usize][c as usize];
                for k in c..=n {
                    a[r as usize][k as usize] -= q * a[c as usize][k as usize];
                }
            }
        }
        out = vec![a[0][4] / a[0][0], a[1][4] / a[1][1], a[2][4] / a[2][2], a[3][4] / a[3][3]];
        // 内側の 2 点を、ずれの山と谷へ動かす
        for m in 1..=2 {
            let mut best = x[m as usize];
            let mut high: f64 = -1.0;
            for k in 1..1000 {
                let v = k as f64 / 1000.0;
                let e = v.exp() - out[0] - out[1] * v - out[2] * v * v;
                let s = (if m % 2 == 0 { 1 } else { -1 }) * (if out[3] > 0.0 { 1 } else { -1 });
                if e * s as f64 > high {
                    high = e * s as f64;
                    best = v;
                }
            }
            x[m as usize] = best;
        }
    }
    out
}
```

```csharp
static List<double> Remez(List<double> first, int rounds)
{
    var x = new List<double>(first);
    int n = 4;
    var @out = new List<double> { 0.0, 0.0, 0.0, 0.0 };
    for (int t = 0; t < rounds; t++)
    {
        List<List<double>> a = Enumerable.Range(0, n).Select(_ => Enumerable.Repeat(0.0, n + 1).ToList()).ToList();
        for (int i = 0; i < n; i++)
        {
            a[i][0] = 1.0;
            a[i][1] = x[i];
            a[i][2] = x[i] * x[i];
            a[i][3] = i % 2 == 0 ? 1.0 : -1;
            a[i][4] = Math.Exp(x[i]);
        }
        for (int c = 0; c < n; c++)
        {
            int p = c;
            for (int r = c + 1; r < n; r++)
            {
                if (Math.Abs(a[r][c]) > Math.Abs(a[p][c]))
                {
                    p = r;
                }
            }
            for (int k = 0; k <= n; k++)
            {
                double v = a[c][k];
                a[c][k] = a[p][k];
                a[p][k] = v;
            }
            for (int r = 0; r < n; r++)
            {
                if (r == c)
                {
                    continue;
                }
                double q = a[r][c] / a[c][c];
                for (int k = c; k <= n; k++)
                {
                    a[r][k] -= q * a[c][k];
                }
            }
        }
        @out = new List<double> { a[0][4] / a[0][0], a[1][4] / a[1][1], a[2][4] / a[2][2], a[3][4] / a[3][3] };
        // 内側の 2 点を、ずれの山と谷へ動かす
        for (int m = 1; m <= 2; m++)
        {
            double best = x[m];
            double high = -1.0;
            for (int k = 1; k < 1000; k++)
            {
                double v = k / 1000.0;
                double e = Math.Exp(v) - @out[0] - @out[1] * v - @out[2] * v * v;
                int s = (m % 2 == 0 ? 1 : -1) * (@out[3] > 0 ? 1 : -1);
                if (e * s > high)
                {
                    high = e * s;
                    best = v;
                }
            }
            x[m] = best;
        }
    }
    return @out;
}
```
