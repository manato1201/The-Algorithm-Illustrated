---
name: クレンショー・カーティス求積
category: 数値計算
subcategory: 数値積分・微分方程式
complexity: O(n²)
summary: 半円を等分して影を落とした場所で関数を調べ、端ほど細かく見る。
---

## 概要

等間隔の点で高い次数の式を作ると、端の近くで大きく暴れる(ルンゲの現象)。余弦で決めた「端ほど詰まった」場所を使えば暴れない。点を 2 倍に増やしても前の点がそのまま使えるので、だんだん細かくするのに向く。

## 仕組み

1. 半円を n 等分し、横軸に落とした場所を調べる
2. それぞれの場所に、決まった重みを掛けて足す
3. n を 2 倍にして、変化が小さくなったら終わる

## 特性・トレードオフ

- **計算量**: FFT を使えば重みは O(n log n) で求まる
- **正確さ**: なめらかな関数では、ガウス求積とほぼ同じ

## 実装例

`clenshawCurtis([2,4,8,16])` の結果は `[1.4,1.0073,0.8442,0.8328]`(図と同じ入力)。

```python
import math

def clenshaw_curtis(sizes: list[int]) -> list[float]:
    out: list[float] = []
    for n in sizes:
        total = 0.0
        for i in range(n + 1):
            t = math.pi * i / n
            x = math.cos(t)
            w = 1.0
            for k in range(1, n // 2 + 1):
                w -= (1 if 2 * k == n else 2) * math.cos(2 * k * t) / (4 * k * k - 1)
            total += (1 if i == 0 or i == n else 2) * w / n * (1 / (1 + 9 * x * x))
        out.append(total)
    return out
```

```typescript
function clenshawCurtis(sizes: number[]): number[] {
  const out: number[] = [];
  for (const n of sizes) {
    let total = 0.0;
    for (let i = 0; i <= n; i++) {
      const t = Math.PI * i / n;
      const x = Math.cos(t);
      let w = 1.0;
      for (let k = 1; k <= Math.floor(n / 2); k++) {
        w -= (2 * k === n ? 1 : 2) * Math.cos(2 * k * t) / (4 * k * k - 1);
      }
      total += (i === 0 || i === n ? 1 : 2) * w / n * (1 / (1 + 9 * x * x));
    }
    out.push(total);
  }
  return out;
}
```

```cpp
#include <cmath>
#include <numbers>
#include <vector>

std::vector<double> clenshawCurtis(const std::vector<int>& sizes) {
    std::vector<double> out;
    for (int n : sizes) {
        double total = 0.0;
        for (int i = 0; i <= n; i++) {
            double t = std::numbers::pi * i / n;
            double x = std::cos(t);
            double w = 1.0;
            for (int k = 1; k <= n / 2; k++) {
                w -= (2 * k == n ? 1 : 2) * std::cos(2 * k * t) / (4 * k * k - 1);
            }
            total += (i == 0 || i == n ? 1 : 2) * w / n * (1 / (1 + 9 * x * x));
        }
        out.push_back(total);
    }
    return out;
}
```

```rust
fn clenshaw_curtis(sizes: &[i32]) -> Vec<f64> {
    let mut out: Vec<f64> = vec![];
    for &n in sizes {
        let mut total: f64 = 0.0;
        for i in 0..=n {
            let t = std::f64::consts::PI * i as f64 / n as f64;
            let x = t.cos();
            let mut w: f64 = 1.0;
            for k in 1..=n / 2 {
                w -= (if 2 * k == n { 1.0 } else { 2.0 }) * ((2 * k) as f64 * t).cos() / (4 * k * k - 1) as f64;
            }
            total += (if i == 0 || i == n { 1.0 } else { 2.0 }) * w / n as f64 * (1.0 / (1.0 + 9.0 * x * x));
        }
        out.push(total);
    }
    out
}
```

```csharp
static List<double> ClenshawCurtis(List<int> sizes)
{
    var @out = new List<double>();
    foreach (int n in sizes)
    {
        double total = 0.0;
        for (int i = 0; i <= n; i++)
        {
            double t = Math.PI * i / n;
            double x = Math.Cos(t);
            double w = 1.0;
            for (int k = 1; k <= n / 2; k++)
            {
                w -= (2 * k == n ? 1 : 2) * Math.Cos(2 * k * t) / (4 * k * k - 1);
            }
            total += (i == 0 || i == n ? 1 : 2) * w / n * (1 / (1 + 9 * x * x));
        }
        @out.Add(total);
    }
    return @out;
}
```
