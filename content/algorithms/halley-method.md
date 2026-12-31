---
name: ハレー法
category: 数値計算
subcategory: 求根アルゴリズム
complexity: "1 回が O(1)"
summary: 曲がり具合まで使って根に近づき、1 回ごとに正しい桁が 3 倍になる。
---

## 概要

ハレー彗星で知られるハレーが 1694 年に見つけた。ニュートン法は接線を使うが、2 階微分まで使って、曲線にもっとよく寄り添う曲線の交点を使えば、さらに速い。桁数の多い計算や、三角関数の表作りに役立つ。

## 仕組み

1. いまの場所で、値・傾き・曲がり具合を求める
2. x から 2·f·f′ ÷ (2f′² − f·f″) を引く
3. 変わらなくなるまでくり返す

## 特性・トレードオフ

- **速さ**: 正しい桁が、1 回で約 3 倍(ニュートン法は 2 倍)
- **弱点**: 2 階微分がいる

## 実装例

`halley(5,100)` の結果は `4.6416`(図と同じ入力)。

```python
def halley(start: float, a: int) -> float:
    x = start
    for t in range(8):
        v = x * x * x - a
        d1 = 3 * x * x
        d2 = 6 * x
        next_ = x - 2 * v * d1 / (2 * d1 * d1 - v * d2)
        if abs(next_ - x) < 1e-12:
            break
        x = next_
    return x
```

```typescript
function halley(start: number, a: number): number {
  let x = start;
  for (let t = 0; t < 8; t++) {
    const v = x * x * x - a;
    const d1 = 3 * x * x;
    const d2 = 6 * x;
    const next = x - 2 * v * d1 / (2 * d1 * d1 - v * d2);
    if (Math.abs(next - x) < 1e-12) {
      break;
    }
    x = next;
  }
  return x;
}
```

```cpp
#include <cmath>

double halley(double start, int a) {
    double x = start;
    for (int t = 0; t < 8; t++) {
        double v = x * x * x - a;
        double d1 = 3 * x * x;
        double d2 = 6 * x;
        double next = x - 2 * v * d1 / (2 * d1 * d1 - v * d2);
        if (std::abs(next - x) < 1e-12) {
            break;
        }
        x = next;
    }
    return x;
}
```

```rust
fn halley(start: f64, a: i32) -> f64 {
    let mut x = start;
    for t in 0..8 {
        let v = x * x * x - a as f64;
        let d1 = 3.0 * x * x;
        let d2 = 6.0 * x;
        let next = x - 2.0 * v * d1 / (2.0 * d1 * d1 - v * d2);
        if (next - x).abs() < 1e-12 {
            break;
        }
        x = next;
    }
    x
}
```

```csharp
static double Halley(double start, int a)
{
    double x = start;
    for (int t = 0; t < 8; t++)
    {
        double v = x * x * x - a;
        double d1 = 3 * x * x;
        double d2 = 6 * x;
        double next = x - 2 * v * d1 / (2 * d1 * d1 - v * d2);
        if (Math.Abs(next - x) < 1e-12)
        {
            break;
        }
        x = next;
    }
    return x;
}
```
