---
name: ガウス・ルジャンドル求積
category: 数値計算
subcategory: 数値積分・微分方程式
complexity: O(点の数)
summary: 関数を調べる場所を自由に選ぶことで、少ない点でとても正確に面積を求める。
---

## 概要

台形則やシンプソンの公式は、等間隔に点を取る。ガウスは 1814 年に、点の場所も自由に選べば、n 個の点で 2n − 1 次の多項式まで誤差なく積分できると気づいた。関数の計算に時間がかかるときほど、ありがたい。

## 仕組み

1. 点の数ごとに決まった場所と重みを使う
2. 積分の範囲に合わせて場所をずらす
3. 「重み × 関数の値」を足して、範囲の幅を掛ける

## 特性・トレードオフ

- **正確さ**: n 点で 2n − 1 次まで正確
- **弱点**: 点を増やすと場所が全部変わり、前の計算を使い回せない

## 実装例

`gaussLegendre(0,3)` の結果は `[3.0945,3.6188,3.3663,3.3834]`(図と同じ入力)。

```python
import math

def gauss_legendre(a: float, b: float) -> list[float]:
    at = [[0.0], [-0.5773502692, 0.5773502692], [-0.7745966692, 0.0, 0.7745966692], [-0.8611363116, -0.3399810436, 0.3399810436, 0.8611363116]]
    weight = [[2.0], [1.0, 1.0], [0.5555555556, 0.8888888889, 0.5555555556], [0.3478548451, 0.6521451549, 0.6521451549, 0.3478548451]]
    out: list[float] = []
    half = (b - a) / 2
    mid = (a + b) / 2
    for k in range(len(at)):
        total = 0.0
        for i in range(k + 1):
            x = mid + half * at[k][i]
            y = math.exp(-x) * math.sin(2 * x) + 1
            total += weight[k][i] * y
        out.append(total * half)
    return out
```

```typescript
function gaussLegendre(a: number, b: number): number[] {
  const at: number[][] = [[0.0], [-0.5773502692, 0.5773502692], [-0.7745966692, 0.0, 0.7745966692], [-0.8611363116, -0.3399810436, 0.3399810436, 0.8611363116]];
  const weight: number[][] = [[2.0], [1.0, 1.0], [0.5555555556, 0.8888888889, 0.5555555556], [0.3478548451, 0.6521451549, 0.6521451549, 0.3478548451]];
  const out: number[] = [];
  const half = (b - a) / 2;
  const mid = (a + b) / 2;
  for (let k = 0; k < at.length; k++) {
    let total = 0.0;
    for (let i = 0; i <= k; i++) {
      const x = mid + half * at[k][i];
      const y = Math.exp(-x) * Math.sin(2 * x) + 1;
      total += weight[k][i] * y;
    }
    out.push(total * half);
  }
  return out;
}
```

```cpp
#include <cmath>
#include <vector>

std::vector<double> gaussLegendre(double a, double b) {
    std::vector<std::vector<double>> at = {std::vector<double>{0.0}, std::vector<double>{-0.5773502692, 0.5773502692}, std::vector<double>{-0.7745966692, 0.0, 0.7745966692}, std::vector<double>{-0.8611363116, -0.3399810436, 0.3399810436, 0.8611363116}};
    std::vector<std::vector<double>> weight = {std::vector<double>{2.0}, std::vector<double>{1.0, 1.0}, std::vector<double>{0.5555555556, 0.8888888889, 0.5555555556}, std::vector<double>{0.3478548451, 0.6521451549, 0.6521451549, 0.3478548451}};
    std::vector<double> out;
    double half = (b - a) / 2;
    double mid = (a + b) / 2;
    for (int k = 0; k < (int)at.size(); k++) {
        double total = 0.0;
        for (int i = 0; i <= k; i++) {
            double x = mid + half * at[k][i];
            double y = std::exp(-x) * std::sin(2 * x) + 1;
            total += weight[k][i] * y;
        }
        out.push_back(total * half);
    }
    return out;
}
```

```rust
fn gauss_legendre(a: f64, b: f64) -> Vec<f64> {
    let at: Vec<Vec<f64>> = vec![vec![0.0], vec![-0.5773502692, 0.5773502692], vec![-0.7745966692, 0.0, 0.7745966692], vec![-0.8611363116, -0.3399810436, 0.3399810436, 0.8611363116]];
    let weight: Vec<Vec<f64>> = vec![vec![2.0], vec![1.0, 1.0], vec![0.5555555556, 0.8888888889, 0.5555555556], vec![0.3478548451, 0.6521451549, 0.6521451549, 0.3478548451]];
    let mut out: Vec<f64> = vec![];
    let half = (b - a) / 2.0;
    let mid = (a + b) / 2.0;
    for k in 0..at.len() as i32 {
        let mut total: f64 = 0.0;
        for i in 0..=k {
            let x = mid + half * at[k as usize][i as usize];
            let y = (-x).exp() * (2.0 * x).sin() + 1.0;
            total += weight[k as usize][i as usize] * y;
        }
        out.push(total * half);
    }
    out
}
```

```csharp
static List<double> GaussLegendre(double a, double b)
{
    var at = new List<List<double>> { new List<double> { 0.0 }, new List<double> { -0.5773502692, 0.5773502692 }, new List<double> { -0.7745966692, 0.0, 0.7745966692 }, new List<double> { -0.8611363116, -0.3399810436, 0.3399810436, 0.8611363116 } };
    var weight = new List<List<double>> { new List<double> { 2.0 }, new List<double> { 1.0, 1.0 }, new List<double> { 0.5555555556, 0.8888888889, 0.5555555556 }, new List<double> { 0.3478548451, 0.6521451549, 0.6521451549, 0.3478548451 } };
    var @out = new List<double>();
    double half = (b - a) / 2;
    double mid = (a + b) / 2;
    for (int k = 0; k < at.Count; k++)
    {
        double total = 0.0;
        for (int i = 0; i <= k; i++)
        {
            double x = mid + half * at[k][i];
            double y = Math.Exp(-x) * Math.Sin(2 * x) + 1;
            total += weight[k][i] * y;
        }
        @out.Add(total * half);
    }
    return @out;
}
```
