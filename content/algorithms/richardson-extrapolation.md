---
name: リチャードソン補外
category: 数値計算
subcategory: 数値積分・微分方程式
complexity: O(段の数²)
summary: 粗い答えと細かい答えの差から誤差の形を見抜いて打ち消し、少ない手間で桁違いに正確な答えを出す。
---

## 概要

刻みを細かくすれば正確になるが、細かすぎると今度は丸めの誤差が増える。1911 年、天気を計算で予報しようとしたリチャードソンは、「誤差が刻みの 2 乗に比例するなら、2 つの答えを混ぜて消せる」と考えた。ロンバーグ積分など、多くの方法の土台になった。

## 仕組み

1. 刻み h と h/2 で、粗い答えを 2 つ出す
2. (4 × 細かい − 粗い) ÷ 3 で、h² の誤差を消す
3. 同じことを h⁴, h⁶ … の誤差にもくり返す

## 特性・トレードオフ

- **長所**: 元の計算を変えずに、答えだけを良くできる
- **条件**: 誤差の形が分かっていて、関数がなめらかなこと

## 実装例

`richardson(1,0.8,5)` の結果は `0.5403`(図と同じ入力)。

```python
import math

def richardson(x: float, first: float, n: int) -> float:
    # sin の傾きを、中心差分から求める
    t = [[0.0] * n for _ in range(n)]
    h = first
    for i in range(n):
        t[i][0] = (math.sin(x + h) - math.sin(x - h)) / (2 * h)
        w = 4.0
        for j in range(1, i + 1):
            t[i][j] = (w * t[i][j - 1] - t[i - 1][j - 1]) / (w - 1)
            w *= 4
        h /= 2
    return t[n - 1][n - 1]
```

```typescript
function richardson(x: number, first: number, n: number): number {
  // sin の傾きを、中心差分から求める
  const t = Array.from({ length: n }, () => Array<number>(n).fill(0.0));
  let h = first;
  for (let i = 0; i < n; i++) {
    t[i][0] = (Math.sin(x + h) - Math.sin(x - h)) / (2 * h);
    let w = 4.0;
    for (let j = 1; j <= i; j++) {
      t[i][j] = (w * t[i][j - 1] - t[i - 1][j - 1]) / (w - 1);
      w *= 4;
    }
    h /= 2;
  }
  return t[n - 1][n - 1];
}
```

```cpp
#include <cmath>
#include <vector>

double richardson(double x, double first, int n) {
    // sin の傾きを、中心差分から求める
    std::vector<std::vector<double>> t(n, std::vector<double>(n, 0.0));
    double h = first;
    for (int i = 0; i < n; i++) {
        t[i][0] = (std::sin(x + h) - std::sin(x - h)) / (2 * h);
        double w = 4.0;
        for (int j = 1; j <= i; j++) {
            t[i][j] = (w * t[i][j - 1] - t[i - 1][j - 1]) / (w - 1);
            w *= 4.0;
        }
        h /= 2.0;
    }
    return t[n - 1][n - 1];
}
```

```rust
fn richardson(x: f64, first: f64, n: i32) -> f64 {
    // sin の傾きを、中心差分から求める
    let mut t = vec![vec![0.0_f64; n as usize]; n as usize];
    let mut h = first;
    for i in 0..n {
        t[i as usize][0] = ((x + h).sin() - (x - h).sin()) / (2.0 * h);
        let mut w: f64 = 4.0;
        for j in 1..=i {
            t[i as usize][j as usize] = (w * t[i as usize][(j - 1) as usize] - t[(i - 1) as usize][(j - 1) as usize]) / (w - 1.0);
            w *= 4.0;
        }
        h /= 2.0;
    }
    t[(n - 1) as usize][(n - 1) as usize]
}
```

```csharp
static double Richardson(double x, double first, int n)
{
    // sin の傾きを、中心差分から求める
    List<List<double>> t = Enumerable.Range(0, n).Select(_ => Enumerable.Repeat(0.0, n).ToList()).ToList();
    double h = first;
    for (int i = 0; i < n; i++)
    {
        t[i][0] = (Math.Sin(x + h) - Math.Sin(x - h)) / (2 * h);
        double w = 4.0;
        for (int j = 1; j <= i; j++)
        {
            t[i][j] = (w * t[i][j - 1] - t[i - 1][j - 1]) / (w - 1);
            w *= 4.0;
        }
        h /= 2.0;
    }
    return t[n - 1][n - 1];
}
```
