---
name: バッチ正規化
category: 機械学習
subcategory: 最適化基礎
complexity: O(値の数)
summary: 層に入る値を、まとまりごとに平均 0・広がり 1 にそろえ直してから、学んだ倍率とずらしを掛けて次へ渡す。
---

## 概要

層を重ねると、前の層が変わるたびに入ってくる値の範囲が動き、学習が進みにくくなる。2015 年、ヨッフェとセゲディは、層の入り口で毎回そろえ直すと、学ぶ速さを大きくでき、初めの値の決め方にも強くなることを示した。深いネットワークを当たり前にした工夫の 1 つ。

## 仕組み

1. まとまりの中で、特徴ごとに平均と分散を出す
2. (値 − 平均) ÷ √分散 にする
3. 学んだ倍率 γ とずらし β を掛けて足す

## 特性・トレードオフ

- **使うとき**: 1 件ずつの予測では、学習中にためた平均と分散を使う
- **弱点**: まとまりが小さいと、平均が揺れて不安定になる

## 実装例

`batchNorm([[1,200,0.1],[2,260,0.4],[3,240,0.2],[6,300,0.5]],[1,2,1],[0,1,0])` の結果は `[[-1.069,-1.7735,-1.2649],[-0.5345,1.5547,0.6325],[0,0.4453,-0.6325],[1.6036,3.7735,1.2649]]`(図と同じ入力)。

```python
import math

def batch_norm(x: list[list[float]], gamma: list[float], beta: list[float]) -> list[list[float]]:
    n = len(x)
    m = len(x[0])
    out = [[0.0] * m for _ in range(n)]
    for j in range(m):
        mean = 0.0
        wide = 0.0
        for i in range(n):
            mean += x[i][j] / n
        for i in range(n):
            wide += (x[i][j] - mean) * (x[i][j] - mean) / n
        for i in range(n):
            out[i][j] = (x[i][j] - mean) / math.sqrt(wide + 1e-9)
        for i in range(n):
            out[i][j] = gamma[j] * out[i][j] + beta[j]
    return out
```

```typescript
function batchNorm(x: number[][], gamma: number[], beta: number[]): number[][] {
  const n = x.length;
  const m = x[0].length;
  const out = Array.from({ length: n }, () => Array<number>(m).fill(0.0));
  for (let j = 0; j < m; j++) {
    let mean = 0.0;
    let wide = 0.0;
    for (let i = 0; i < n; i++) {
      mean += x[i][j] / n;
    }
    for (let i = 0; i < n; i++) {
      wide += (x[i][j] - mean) * (x[i][j] - mean) / n;
    }
    for (let i = 0; i < n; i++) {
      out[i][j] = (x[i][j] - mean) / Math.sqrt(wide + 1e-9);
    }
    for (let i = 0; i < n; i++) {
      out[i][j] = gamma[j] * out[i][j] + beta[j];
    }
  }
  return out;
}
```

```cpp
#include <cmath>
#include <vector>

std::vector<std::vector<double>> batchNorm(const std::vector<std::vector<double>>& x, const std::vector<double>& gamma, const std::vector<double>& beta) {
    int n = (int)x.size();
    int m = (int)x[0].size();
    std::vector<std::vector<double>> out(n, std::vector<double>(m, 0.0));
    for (int j = 0; j < m; j++) {
        double mean = 0.0;
        double wide = 0.0;
        for (int i = 0; i < n; i++) {
            mean += x[i][j] / n;
        }
        for (int i = 0; i < n; i++) {
            wide += (x[i][j] - mean) * (x[i][j] - mean) / n;
        }
        for (int i = 0; i < n; i++) {
            out[i][j] = (x[i][j] - mean) / std::sqrt(wide + 1e-9);
        }
        for (int i = 0; i < n; i++) {
            out[i][j] = gamma[j] * out[i][j] + beta[j];
        }
    }
    return out;
}
```

```rust
fn batch_norm(x: &[Vec<f64>], gamma: &[f64], beta: &[f64]) -> Vec<Vec<f64>> {
    let n = x.len() as i32;
    let m = x[0].len() as i32;
    let mut out = vec![vec![0.0_f64; m as usize]; n as usize];
    for j in 0..m {
        let mut mean: f64 = 0.0;
        let mut wide: f64 = 0.0;
        for i in 0..n {
            mean += x[i as usize][j as usize] / n as f64;
        }
        for i in 0..n {
            wide += (x[i as usize][j as usize] - mean) * (x[i as usize][j as usize] - mean) / n as f64;
        }
        for i in 0..n {
            out[i as usize][j as usize] = (x[i as usize][j as usize] - mean) / (wide + 1e-9).sqrt();
        }
        for i in 0..n {
            out[i as usize][j as usize] = gamma[j as usize] * out[i as usize][j as usize] + beta[j as usize];
        }
    }
    out
}
```

```csharp
static List<List<double>> BatchNorm(List<List<double>> x, List<double> gamma, List<double> beta)
{
    int n = x.Count;
    int m = x[0].Count;
    List<List<double>> @out = Enumerable.Range(0, n).Select(_ => Enumerable.Repeat(0.0, m).ToList()).ToList();
    for (int j = 0; j < m; j++)
    {
        double mean = 0.0;
        double wide = 0.0;
        for (int i = 0; i < n; i++)
        {
            mean += x[i][j] / n;
        }
        for (int i = 0; i < n; i++)
        {
            wide += (x[i][j] - mean) * (x[i][j] - mean) / n;
        }
        for (int i = 0; i < n; i++)
        {
            @out[i][j] = (x[i][j] - mean) / Math.Sqrt(wide + 1e-9);
        }
        for (int i = 0; i < n; i++)
        {
            @out[i][j] = gamma[j] * @out[i][j] + beta[j];
        }
    }
    return @out;
}
```
