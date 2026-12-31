---
name: 二重指数関数型積分公式
category: 数値計算
subcategory: 数値積分・微分方程式
complexity: O(n)
summary: 変数を置きかえて端の値を急速に小さくし、端で無限大になる関数も積分する。
---

## 概要

1/√x のように端で無限大になる関数は、ふつうの方法ではなかなか合わない。1974 年に高橋秀俊と森正武が、端の影響が二重指数関数の速さで消える変数変換を見つけた。あとは等間隔に足すだけで、点を 2 倍にすると正しい桁も 2 倍ほどになる。

## 仕組み

1. x = (1 + tanh(π/2 · sinh t)) ÷ 2 と置きかえる
2. t を等間隔に取り、関数の値に変換の傾きを掛けて足す
3. 刻みを半分にして、変化を見る

## 特性・トレードオフ

- **長所**: 端で無限大になっても、そのまま使える
- **注意**: 端のすぐ近くで、桁が足りなくなることがある

## 実装例

`tanhSinh([1,0.5,0.25])` の結果は `[2.0045,2,2]`(図と同じ入力)。

```python
import math

def tanh_sinh(steps: list[float]) -> list[float]:
    out: list[float] = []
    for h in steps:
        n = math.floor(3 / h)
        total = 0.0
        for k in range(-n, n + 1):
            t = k * h
            s = math.pi / 2 * math.sinh(t)
            # 1 − tanh を直接計算し、0 の近くの桁落ちを防ぐ
            x = 1 / (1 + math.exp(-2 * s))
            slope = math.pi / 2 * math.cosh(t) / (2 * math.cosh(s) * math.cosh(s))
            v = slope / math.sqrt(x)
            total += v * h
        out.append(total)
    return out
```

```typescript
function tanhSinh(steps: number[]): number[] {
  const out: number[] = [];
  for (const h of steps) {
    const n = Math.floor(3 / h);
    let total = 0.0;
    for (let k = -n; k <= n; k++) {
      const t = k * h;
      const s = Math.PI / 2 * Math.sinh(t);
      // 1 − tanh を直接計算し、0 の近くの桁落ちを防ぐ
      const x = 1 / (1 + Math.exp(-2 * s));
      const slope = Math.PI / 2 * Math.cosh(t) / (2 * Math.cosh(s) * Math.cosh(s));
      const v = slope / Math.sqrt(x);
      total += v * h;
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

std::vector<double> tanhSinh(const std::vector<double>& steps) {
    std::vector<double> out;
    for (double h : steps) {
        int n = (int)std::floor(3 / h);
        double total = 0.0;
        for (int k = -n; k <= n; k++) {
            double t = k * h;
            double s = std::numbers::pi / 2 * std::sinh(t);
            // 1 − tanh を直接計算し、0 の近くの桁落ちを防ぐ
            double x = 1 / (1 + std::exp(-2 * s));
            double slope = std::numbers::pi / 2 * std::cosh(t) / (2 * std::cosh(s) * std::cosh(s));
            double v = slope / std::sqrt(x);
            total += v * h;
        }
        out.push_back(total);
    }
    return out;
}
```

```rust
fn tanh_sinh(steps: &[f64]) -> Vec<f64> {
    let mut out: Vec<f64> = vec![];
    for &h in steps {
        let n = (3.0 / h).floor() as i32;
        let mut total: f64 = 0.0;
        for k in -n..=n {
            let t = k as f64 * h;
            let s = std::f64::consts::PI / 2.0 * t.sinh();
            // 1 − tanh を直接計算し、0 の近くの桁落ちを防ぐ
            let x = 1.0 / (1.0 + (-2.0 * s).exp());
            let slope = std::f64::consts::PI / 2.0 * t.cosh() / (2.0 * s.cosh() * s.cosh());
            let v = slope / x.sqrt();
            total += v * h;
        }
        out.push(total);
    }
    out
}
```

```csharp
static List<double> TanhSinh(List<double> steps)
{
    var @out = new List<double>();
    foreach (double h in steps)
    {
        int n = (int)Math.Floor(3 / h);
        double total = 0.0;
        for (int k = -n; k <= n; k++)
        {
            double t = k * h;
            double s = Math.PI / 2 * Math.Sinh(t);
            // 1 − tanh を直接計算し、0 の近くの桁落ちを防ぐ
            double x = 1 / (1 + Math.Exp(-2 * s));
            double slope = Math.PI / 2 * Math.Cosh(t) / (2 * Math.Cosh(s) * Math.Cosh(s));
            double v = slope / Math.Sqrt(x);
            total += v * h;
        }
        @out.Add(total);
    }
    return @out;
}
```
