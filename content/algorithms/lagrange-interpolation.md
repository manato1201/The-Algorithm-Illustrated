---
name: ラグランジュ補間
category: 数値計算
subcategory: 数値積分・微分方程式
complexity: "1 点が O(点の数²)"
summary: 「自分の点では 1、ほかの点では 0」になる式を点ごとに作って足し、全部の点を通る曲線を 1 本で書く。
---

## 概要

数表の間の値を知りたい、というのは昔からの悩みだった。1795 年、ラグランジュは、連立方程式を解かずに、点の値を掛けて足すだけで済む形を講義で示した(ウェアリングが先に見つけていた)。考え方がやさしく、数値積分の公式を作る土台にもなっている。

## 仕組み

1. 点 i の式を作る: ほかの点 j について (x − xj) ÷ (xi − xj) を掛ける
2. 点 i の値を掛ける
3. 全部の点について足す

## 特性・トレードオフ

- **注意**: 点を等しい間隔で増やすと、端で大きく暴れる(ルンゲの現象)
- **対策**: 端に点を集める(チェビシェフの点)

## 実装例

`lagrange([0,1,3,4,6],[2,4,1,3,5],[0.5,2,5])` の結果は `[3.9783,1.9111,6.1111]`(図と同じ入力)。

```python
def lagrange(xs: list[float], ys: list[float], at: list[float]) -> list[float]:
    n = len(xs)
    out = [0.0] * len(at)
    for i in range(n):
        for k in range(len(at)):
            w = ys[i]
            for j in range(n):
                if j != i:
                    w *= (at[k] - xs[j]) / (xs[i] - xs[j])
            out[k] += w
    return out
```

```typescript
function lagrange(xs: number[], ys: number[], at: number[]): number[] {
  const n = xs.length;
  const out = Array<number>(at.length).fill(0.0);
  for (let i = 0; i < n; i++) {
    for (let k = 0; k < at.length; k++) {
      let w = ys[i];
      for (let j = 0; j < n; j++) {
        if (j !== i) {
          w *= (at[k] - xs[j]) / (xs[i] - xs[j]);
        }
      }
      out[k] += w;
    }
  }
  return out;
}
```

```cpp
#include <vector>

std::vector<double> lagrange(const std::vector<double>& xs, const std::vector<double>& ys, const std::vector<double>& at) {
    int n = (int)xs.size();
    std::vector<double> out((int)at.size(), 0.0);
    for (int i = 0; i < n; i++) {
        for (int k = 0; k < (int)at.size(); k++) {
            double w = ys[i];
            for (int j = 0; j < n; j++) {
                if (j != i) {
                    w *= (at[k] - xs[j]) / (xs[i] - xs[j]);
                }
            }
            out[k] += w;
        }
    }
    return out;
}
```

```rust
fn lagrange(xs: &[f64], ys: &[f64], at: &[f64]) -> Vec<f64> {
    let n = xs.len() as i32;
    let mut out = vec![0.0_f64; (at.len() as i32) as usize];
    for i in 0..n {
        for k in 0..at.len() as i32 {
            let mut w = ys[i as usize];
            for j in 0..n {
                if j != i {
                    w *= (at[k as usize] - xs[j as usize]) / (xs[i as usize] - xs[j as usize]);
                }
            }
            out[k as usize] += w;
        }
    }
    out
}
```

```csharp
static List<double> Lagrange(List<double> xs, List<double> ys, List<double> at)
{
    int n = xs.Count;
    List<double> @out = Enumerable.Repeat(0.0, at.Count).ToList();
    for (int i = 0; i < n; i++)
    {
        for (int k = 0; k < at.Count; k++)
        {
            double w = ys[i];
            for (int j = 0; j < n; j++)
            {
                if (j != i)
                {
                    w *= (at[k] - xs[j]) / (xs[i] - xs[j]);
                }
            }
            @out[k] += w;
        }
    }
    return @out;
}
```
