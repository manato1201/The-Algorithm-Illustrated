---
name: ニュートン・シュルツ法(掛け算だけの逆行列)
category: 数値計算
subcategory: 線形代数計算
complexity: "1 回が行列の掛け算 2 回"
summary: X を X(2I − AX) に置きかえるだけで、逆行列に近づく。割り算がなく、正しい桁数が 1 回ごとに倍になる。
---

## 概要

1933 年、シュルツは、割り算を掛け算だけで求めるニュートン法が、行列でもそのまま使えることに気づいた。掃き出し法は 1 列ずつ順番に進むので、同時に計算するのが苦手だが、行列の掛け算なら、たくさんの計算を同時にできる。GPU の時代になって、また使われるようになった。

## 仕組み

1. X を、A の転置を大きさで割った物で始める
2. 残り E = I − A X を計算する
3. X に X E を足す
4. 残りが十分小さくなるまでくり返す

## 特性・トレードオフ

- **始め方が大事**: 残りの大きさが 1 より小さくないと、外れていく

## 実装例

`newtonSchulz([[4,1,0],[1,3,1],[0,1,2]],9)` の結果は `[[0.2778,-0.1111,0.0556],[-0.1111,0.4444,-0.2222],[0.0556,-0.2222,0.6111]]`(図と同じ入力)。

```python
def newton_schulz(a: list[list[float]], rounds: int) -> list[list[float]]:
    n = len(a)
    size = 0.0
    for r in a:
        for v in r:
            size += v * v
    x = [[0.0] * n for _ in range(n)]
    for i in range(n):
        for j in range(n):
            x[i][j] = a[j][i] / size
    for t in range(1, rounds + 1):
        e = [[0.0] * n for _ in range(n)]
        add = [[0.0] * n for _ in range(n)]
        big = 0.0
        for i in range(n):
            for j in range(n):
                s = 1.0 if i == j else 0.0
                for k in range(n):
                    s -= a[i][k] * x[k][j]
                e[i][j] = s
                big += s * s
        for i in range(n):
            for j in range(n):
                for k in range(n):
                    add[i][j] += x[i][k] * e[k][j]
        for i in range(n):
            for j in range(n):
                x[i][j] += add[i][j]
    return x
```

```typescript
function newtonSchulz(a: number[][], rounds: number): number[][] {
  const n = a.length;
  let size = 0.0;
  for (const r of a) {
    for (const v of r) {
      size += v * v;
    }
  }
  const x = Array.from({ length: n }, () => Array<number>(n).fill(0.0));
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      x[i][j] = a[j][i] / size;
    }
  }
  for (let t = 1; t <= rounds; t++) {
    const e = Array.from({ length: n }, () => Array<number>(n).fill(0.0));
    const add = Array.from({ length: n }, () => Array<number>(n).fill(0.0));
    let big = 0.0;
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        let s = i === j ? 1.0 : 0.0;
        for (let k = 0; k < n; k++) {
          s -= a[i][k] * x[k][j];
        }
        e[i][j] = s;
        big += s * s;
      }
    }
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        for (let k = 0; k < n; k++) {
          add[i][j] += x[i][k] * e[k][j];
        }
      }
    }
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        x[i][j] += add[i][j];
      }
    }
  }
  return x;
}
```

```cpp
#include <vector>

std::vector<std::vector<double>> newtonSchulz(const std::vector<std::vector<double>>& a, int rounds) {
    int n = (int)a.size();
    double size = 0.0;
    for (const std::vector<double>& r : a) {
        for (double v : r) {
            size += v * v;
        }
    }
    std::vector<std::vector<double>> x(n, std::vector<double>(n, 0.0));
    for (int i = 0; i < n; i++) {
        for (int j = 0; j < n; j++) {
            x[i][j] = a[j][i] / size;
        }
    }
    for (int t = 1; t <= rounds; t++) {
        std::vector<std::vector<double>> e(n, std::vector<double>(n, 0.0));
        std::vector<std::vector<double>> add(n, std::vector<double>(n, 0.0));
        double big = 0.0;
        for (int i = 0; i < n; i++) {
            for (int j = 0; j < n; j++) {
                double s = i == j ? 1.0 : 0.0;
                for (int k = 0; k < n; k++) {
                    s -= a[i][k] * x[k][j];
                }
                e[i][j] = s;
                big += s * s;
            }
        }
        for (int i = 0; i < n; i++) {
            for (int j = 0; j < n; j++) {
                for (int k = 0; k < n; k++) {
                    add[i][j] += x[i][k] * e[k][j];
                }
            }
        }
        for (int i = 0; i < n; i++) {
            for (int j = 0; j < n; j++) {
                x[i][j] += add[i][j];
            }
        }
    }
    return x;
}
```

```rust
fn newton_schulz(a: &[Vec<f64>], rounds: i32) -> Vec<Vec<f64>> {
    let n = a.len() as i32;
    let mut size: f64 = 0.0;
    for r in a {
        for &v in r {
            size += v * v;
        }
    }
    let mut x = vec![vec![0.0_f64; n as usize]; n as usize];
    for i in 0..n {
        for j in 0..n {
            x[i as usize][j as usize] = a[j as usize][i as usize] / size;
        }
    }
    for t in 1..=rounds {
        let mut e = vec![vec![0.0_f64; n as usize]; n as usize];
        let mut add = vec![vec![0.0_f64; n as usize]; n as usize];
        let mut big: f64 = 0.0;
        for i in 0..n {
            for j in 0..n {
                let mut s = if i == j { 1.0 } else { 0.0 };
                for k in 0..n {
                    s -= a[i as usize][k as usize] * x[k as usize][j as usize];
                }
                e[i as usize][j as usize] = s;
                big += s * s;
            }
        }
        for i in 0..n {
            for j in 0..n {
                for k in 0..n {
                    add[i as usize][j as usize] += x[i as usize][k as usize] * e[k as usize][j as usize];
                }
            }
        }
        for i in 0..n {
            for j in 0..n {
                x[i as usize][j as usize] += add[i as usize][j as usize];
            }
        }
    }
    x
}
```

```csharp
static List<List<double>> NewtonSchulz(List<List<double>> a, int rounds)
{
    int n = a.Count;
    double size = 0.0;
    foreach (List<double> r in a)
    {
        foreach (double v in r)
        {
            size += v * v;
        }
    }
    List<List<double>> x = Enumerable.Range(0, n).Select(_ => Enumerable.Repeat(0.0, n).ToList()).ToList();
    for (int i = 0; i < n; i++)
    {
        for (int j = 0; j < n; j++)
        {
            x[i][j] = a[j][i] / size;
        }
    }
    for (int t = 1; t <= rounds; t++)
    {
        List<List<double>> e = Enumerable.Range(0, n).Select(_ => Enumerable.Repeat(0.0, n).ToList()).ToList();
        List<List<double>> add = Enumerable.Range(0, n).Select(_ => Enumerable.Repeat(0.0, n).ToList()).ToList();
        double big = 0.0;
        for (int i = 0; i < n; i++)
        {
            for (int j = 0; j < n; j++)
            {
                double s = i == j ? 1.0 : 0.0;
                for (int k = 0; k < n; k++)
                {
                    s -= a[i][k] * x[k][j];
                }
                e[i][j] = s;
                big += s * s;
            }
        }
        for (int i = 0; i < n; i++)
        {
            for (int j = 0; j < n; j++)
            {
                for (int k = 0; k < n; k++)
                {
                    add[i][j] += x[i][k] * e[k][j];
                }
            }
        }
        for (int i = 0; i < n; i++)
        {
            for (int j = 0; j < n; j++)
            {
                x[i][j] += add[i][j];
            }
        }
    }
    return x;
}
```
