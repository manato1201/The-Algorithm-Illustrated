---
name: はさみうち法(イリノイ法)
category: 数値計算
subcategory: 求根アルゴリズム
complexity: "1 回が O(1)"
summary: 符号の違う 2 点を直線で結び、軸を横切る所へ範囲を狭める。片側が動かないときは、その重みを半分にする。
---

## 概要

二分法は値の大きさを見ないので、答えが端に近くても真ん中を調べてしまう。2 点を結ぶ直線の交点を使えば速いが、曲がり方によっては片方の端がずっと動かない。動かない側の値を半分とみなす工夫で、確実さと速さの両方が手に入る。

## 仕組み

1. 符号の違う両端を直線で結び、軸との交点を求める
2. 交点の符号を見て、範囲を狭める
3. 同じ側が 2 回続けて残ったら、その値を半分にする

## 特性・トレードオフ

- **計算量**: 二分法よりずっと少ない回数で着く
- **確実さ**: 答えはいつも範囲の中にある

## 実装例

`illinois(0,3)` の結果は `2.0946`(図と同じ入力)。

```python
def illinois(lo: float, hi: float) -> float:
    a = lo
    b = hi
    fa = a * a * a - 2 * a - 5
    fb = b * b * b - 2 * b - 5
    c = a
    side = 0
    for t in range(40):
        c = (a * fb - b * fa) / (fb - fa)
        v = c * c * c - 2 * c - 5
        if abs(v) < 1e-9:
            break
        if v * fb > 0:
            b = c
            fb = v
            if side == 1:
                fa /= 2
            side = 1
        else:
            a = c
            fa = v
            if side == -1:
                fb /= 2
            side = -1
    return c
```

```typescript
function illinois(lo: number, hi: number): number {
  let a = lo;
  let b = hi;
  let fa = a * a * a - 2 * a - 5;
  let fb = b * b * b - 2 * b - 5;
  let c = a;
  let side = 0;
  for (let t = 0; t < 40; t++) {
    c = (a * fb - b * fa) / (fb - fa);
    const v = c * c * c - 2 * c - 5;
    if (Math.abs(v) < 1e-9) {
      break;
    }
    if (v * fb > 0) {
      b = c;
      fb = v;
      if (side === 1) {
        fa /= 2;
      }
      side = 1;
    } else {
      a = c;
      fa = v;
      if (side === -1) {
        fb /= 2;
      }
      side = -1;
    }
  }
  return c;
}
```

```cpp
#include <cmath>

double illinois(double lo, double hi) {
    double a = lo;
    double b = hi;
    double fa = a * a * a - 2 * a - 5;
    double fb = b * b * b - 2 * b - 5;
    double c = a;
    int side = 0;
    for (int t = 0; t < 40; t++) {
        c = (a * fb - b * fa) / (fb - fa);
        double v = c * c * c - 2 * c - 5;
        if (std::abs(v) < 1e-9) {
            break;
        }
        if (v * fb > 0) {
            b = c;
            fb = v;
            if (side == 1) {
                fa /= 2.0;
            }
            side = 1;
        } else {
            a = c;
            fa = v;
            if (side == -1) {
                fb /= 2.0;
            }
            side = -1;
        }
    }
    return c;
}
```

```rust
fn illinois(lo: f64, hi: f64) -> f64 {
    let mut a = lo;
    let mut b = hi;
    let mut fa = a * a * a - 2.0 * a - 5.0;
    let mut fb = b * b * b - 2.0 * b - 5.0;
    let mut c = a;
    let mut side: i32 = 0;
    for t in 0..40 {
        c = (a * fb - b * fa) / (fb - fa);
        let v = c * c * c - 2.0 * c - 5.0;
        if v.abs() < 1e-9 {
            break;
        }
        if v * fb > 0.0 {
            b = c;
            fb = v;
            if side == 1 {
                fa /= 2.0;
            }
            side = 1;
        } else {
            a = c;
            fa = v;
            if side == -1 {
                fb /= 2.0;
            }
            side = -1;
        }
    }
    c
}
```

```csharp
static double Illinois(double lo, double hi)
{
    double a = lo;
    double b = hi;
    double fa = a * a * a - 2 * a - 5;
    double fb = b * b * b - 2 * b - 5;
    double c = a;
    int side = 0;
    for (int t = 0; t < 40; t++)
    {
        c = (a * fb - b * fa) / (fb - fa);
        double v = c * c * c - 2 * c - 5;
        if (Math.Abs(v) < 1e-9)
        {
            break;
        }
        if (v * fb > 0)
        {
            b = c;
            fb = v;
            if (side == 1)
            {
                fa /= 2.0;
            }
            side = 1;
        }
        else
        {
            a = c;
            fa = v;
            if (side == -1)
            {
                fb /= 2.0;
            }
            side = -1;
        }
    }
    return c;
}
```
