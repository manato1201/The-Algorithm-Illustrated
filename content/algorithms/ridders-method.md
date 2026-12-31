---
name: リダーズ法
category: 数値計算
subcategory: 求根アルゴリズム
complexity: "1 回が O(1)"
summary: 指数関数を掛けて曲がりをまっすぐに直してから、直線の交点を求める。
---

## 概要

はさみうち法は、曲がった関数で遅くなる。両端と真ん中の 3 点が一直線に並ぶように、ちょうどよい指数関数を掛けてから直線を引けば、曲がりの影響が消える。しかも答えはいつも範囲の中に残る。1979 年の、短くて丈夫な方法。

## 仕組み

1. 両端と真ん中の値を求める
2. 3 点が一直線になる指数関数を掛け、直線の交点を求める
3. 符号を見て、範囲を狭める

## 特性・トレードオフ

- **速さ**: 1 回に 2 度の計算で、正しい桁が約 2 倍
- **確実さ**: 二分法と同じく、外れることがない

## 実装例

`ridders(0,4)` の結果は `3.0621`(図と同じ入力)。

```python
import math

def ridders(lo: float, hi: float) -> float:
    a = lo
    b = hi
    x = lo
    for t in range(20):
        m = (a + b) / 2
        fa = math.exp(a) - 6 * a - 3
        fb = math.exp(b) - 6 * b - 3
        fm = math.exp(m) - 6 * m - 3
        s = math.sqrt(fm * fm - fa * fb)
        x = m + (m - a) * (1 if fa > fb else -1) * fm / s
        v = math.exp(x) - 6 * x - 3
        if abs(v) < 1e-9:
            break
        if fm * v < 0:
            a = min(m, x)
            b = max(m, x)
        elif fa * v < 0:
            b = x
        else:
            a = x
    return x
```

```typescript
function ridders(lo: number, hi: number): number {
  let a = lo;
  let b = hi;
  let x = lo;
  for (let t = 0; t < 20; t++) {
    const m = (a + b) / 2;
    const fa = Math.exp(a) - 6 * a - 3;
    const fb = Math.exp(b) - 6 * b - 3;
    const fm = Math.exp(m) - 6 * m - 3;
    const s = Math.sqrt(fm * fm - fa * fb);
    x = m + (m - a) * (fa > fb ? 1 : -1) * fm / s;
    const v = Math.exp(x) - 6 * x - 3;
    if (Math.abs(v) < 1e-9) {
      break;
    }
    if (fm * v < 0) {
      a = Math.min(m, x);
      b = Math.max(m, x);
    } else if (fa * v < 0) {
      b = x;
    } else {
      a = x;
    }
  }
  return x;
}
```

```cpp
#include <algorithm>
#include <cmath>

double ridders(double lo, double hi) {
    double a = lo;
    double b = hi;
    double x = lo;
    for (int t = 0; t < 20; t++) {
        double m = (a + b) / 2;
        double fa = std::exp(a) - 6 * a - 3;
        double fb = std::exp(b) - 6 * b - 3;
        double fm = std::exp(m) - 6 * m - 3;
        double s = std::sqrt(fm * fm - fa * fb);
        x = m + (m - a) * (fa > fb ? 1 : -1) * fm / s;
        double v = std::exp(x) - 6 * x - 3;
        if (std::abs(v) < 1e-9) {
            break;
        }
        if (fm * v < 0) {
            a = std::min(m, x);
            b = std::max(m, x);
        } else if (fa * v < 0) {
            b = x;
        } else {
            a = x;
        }
    }
    return x;
}
```

```rust
fn ridders(lo: f64, hi: f64) -> f64 {
    let mut a = lo;
    let mut b = hi;
    let mut x = lo;
    for t in 0..20 {
        let m = (a + b) / 2.0;
        let fa = a.exp() - 6.0 * a - 3.0;
        let fb = b.exp() - 6.0 * b - 3.0;
        let fm = m.exp() - 6.0 * m - 3.0;
        let s = (fm * fm - fa * fb).sqrt();
        x = m + (m - a) * (if fa > fb { 1.0 } else { -1.0 }) * fm / s;
        let v = x.exp() - 6.0 * x - 3.0;
        if v.abs() < 1e-9 {
            break;
        }
        if fm * v < 0.0 {
            a = m.min(x);
            b = m.max(x);
        } else if fa * v < 0.0 {
            b = x;
        } else {
            a = x;
        }
    }
    x
}
```

```csharp
static double Ridders(double lo, double hi)
{
    double a = lo;
    double b = hi;
    double x = lo;
    for (int t = 0; t < 20; t++)
    {
        double m = (a + b) / 2;
        double fa = Math.Exp(a) - 6 * a - 3;
        double fb = Math.Exp(b) - 6 * b - 3;
        double fm = Math.Exp(m) - 6 * m - 3;
        double s = Math.Sqrt(fm * fm - fa * fb);
        x = m + (m - a) * (fa > fb ? 1 : -1) * fm / s;
        double v = Math.Exp(x) - 6 * x - 3;
        if (Math.Abs(v) < 1e-9)
        {
            break;
        }
        if (fm * v < 0)
        {
            a = Math.Min(m, x);
            b = Math.Max(m, x);
        }
        else if (fa * v < 0)
        {
            b = x;
        }
        else
        {
            a = x;
        }
    }
    return x;
}
```
