---
name: バビロニアの平方根
category: 数値計算
subcategory: 求根アルゴリズム
complexity: O(log 桁数)
summary: 大きすぎる値と小さすぎる値の平均を取り続けて、平方根を求める。
---

## 概要

約 3700 年前の粘土板に、√2 が小数で 6 桁近く正しく刻まれている。x が平方根より大きければ a ÷ x は小さい。真の値は必ず間にあるので、平均を取れば近づく。じつは、2000 年以上後のニュートン法と同じ計算になっている。

## 仕組み

1. 適当な x を選ぶ。x と a ÷ x の間に答えがある
2. 2 つの平均を、新しい x にする
3. 変わらなくなるまでくり返す

## 特性・トレードオフ

- **図で見ると**: 面積 a の長方形を、正方形に近づけている
- **速さ**: 正しい桁が 1 回で 2 倍になる

## 実装例

`babylonian(20,8)` の結果は `4.4721`(図と同じ入力)。

```python
def babylonian(a: int, start: float) -> float:
    x = start
    for t in range(20):
        y = a / x
        same = abs(x - y) < 1e-10
        if same:
            break
        x = (x + y) / 2
    return x
```

```typescript
function babylonian(a: number, start: number): number {
  let x = start;
  for (let t = 0; t < 20; t++) {
    const y = a / x;
    const same = Math.abs(x - y) < 1e-10;
    if (same) {
      break;
    }
    x = (x + y) / 2;
  }
  return x;
}
```

```cpp
#include <cmath>

double babylonian(int a, double start) {
    double x = start;
    for (int t = 0; t < 20; t++) {
        double y = a / x;
        bool same = std::abs(x - y) < 1e-10;
        if (same) {
            break;
        }
        x = (x + y) / 2;
    }
    return x;
}
```

```rust
fn babylonian(a: i32, start: f64) -> f64 {
    let mut x = start;
    for t in 0..20 {
        let y = a as f64 / x;
        let same = (x - y).abs() < 1e-10;
        if same {
            break;
        }
        x = (x + y) / 2.0;
    }
    x
}
```

```csharp
static double Babylonian(int a, double start)
{
    double x = start;
    for (int t = 0; t < 20; t++)
    {
        double y = a / x;
        bool same = Math.Abs(x - y) < 1e-10;
        if (same)
        {
            break;
        }
        x = (x + y) / 2;
    }
    return x;
}
```
