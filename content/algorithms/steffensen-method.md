---
name: ステッフェンセン法
category: 数値計算
subcategory: 求根アルゴリズム
complexity: "1 回が O(1)"
summary: 微分を使わないのに、ニュートン法と同じ速さで根に近づく。
---

## 概要

ニュートン法は速いが、微分の式がいる。値 f(x) そのものを「少しだけずらす幅」に使って傾きを見積もると、根に近づくほど幅も小さくなるので、見積もりがどんどん正確になる。1933 年の、とても短い工夫。

## 仕組み

1. f(x) を求め、x + f(x) での値も求める
2. 2 つの値の差から傾きを見積もる
3. x − f(x) ÷ 傾き へ移る

## 特性・トレードオフ

- **速さ**: 正しい桁が 1 回で約 2 倍
- **弱点**: 初めの場所が遠いと、とんでもない所へ飛ぶ

## 実装例

`steffensen(1.2)` の結果は `0.7391`(図と同じ入力)。

```python
import math

def steffensen(start: float) -> float:
    x = start
    for t in range(12):
        v = math.cos(x) - x
        if abs(v) < 1e-13:
            break
        w = math.cos(x + v) - (x + v)
        slope = (w - v) / v
        x -= v / slope
    return x
```

```typescript
function steffensen(start: number): number {
  let x = start;
  for (let t = 0; t < 12; t++) {
    const v = Math.cos(x) - x;
    if (Math.abs(v) < 1e-13) {
      break;
    }
    const w = Math.cos(x + v) - (x + v);
    const slope = (w - v) / v;
    x -= v / slope;
  }
  return x;
}
```

```cpp
#include <cmath>

double steffensen(double start) {
    double x = start;
    for (int t = 0; t < 12; t++) {
        double v = std::cos(x) - x;
        if (std::abs(v) < 1e-13) {
            break;
        }
        double w = std::cos(x + v) - (x + v);
        double slope = (w - v) / v;
        x -= v / slope;
    }
    return x;
}
```

```rust
fn steffensen(start: f64) -> f64 {
    let mut x = start;
    for t in 0..12 {
        let v = x.cos() - x;
        if v.abs() < 1e-13 {
            break;
        }
        let w = (x + v).cos() - (x + v);
        let slope = (w - v) / v;
        x -= v / slope;
    }
    x
}
```

```csharp
static double Steffensen(double start)
{
    double x = start;
    for (int t = 0; t < 12; t++)
    {
        double v = Math.Cos(x) - x;
        if (Math.Abs(v) < 1e-13)
        {
            break;
        }
        double w = Math.Cos(x + v) - (x + v);
        double slope = (w - v) / v;
        x -= v / slope;
    }
    return x;
}
```
