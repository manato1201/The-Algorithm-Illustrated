---
name: 逆 2 次補間
category: 数値計算
subcategory: 求根アルゴリズム
complexity: "1 回が O(1)"
summary: x と y の役割を入れ替えて放物線を描き、y = 0 になる x を直接読む。
---

## 概要

ミュラー法の放物線は、軸と交わらないこともあり、2 次方程式も解かなければならない。x と y を入れ替えた「横向きの放物線」なら、必ず y = 0 での x が 1 つだけ決まり、代入するだけで済む。ブレント法の中で使われている部品。

## 仕組み

1. いまの 3 点の、x を y の式とみる
2. y = 0 を代入して、次の x を求める
3. いちばん古い点を捨ててくり返す

## 特性・トレードオフ

- **速さ**: 正しい桁が 1 回で約 1.84 倍
- **弱点**: 2 つの y が同じだと使えない。二分法と組み合わせて守る

## 実装例

`inverseQuadratic([1,2,2.5])` の結果は `1.7963`(図と同じ入力)。

```python
def inverse_quadratic(start: list[float]) -> float:
    a = start[0]
    b = start[1]
    c = start[2]
    for t in range(12):
        u = a * a * a - a - 4
        v = b * b * b - b - 4
        w = c * c * c - c - 4
        if abs(w) < 1e-11:
            break
        next_ = a * v * w / ((u - v) * (u - w)) + b * u * w / ((v - u) * (v - w)) + c * u * v / ((w - u) * (w - v))
        a = b
        b = c
        c = next_
    return c
```

```typescript
function inverseQuadratic(start: number[]): number {
  let a = start[0];
  let b = start[1];
  let c = start[2];
  for (let t = 0; t < 12; t++) {
    const u = a * a * a - a - 4;
    const v = b * b * b - b - 4;
    const w = c * c * c - c - 4;
    if (Math.abs(w) < 1e-11) {
      break;
    }
    const next = a * v * w / ((u - v) * (u - w)) + b * u * w / ((v - u) * (v - w)) + c * u * v / ((w - u) * (w - v));
    a = b;
    b = c;
    c = next;
  }
  return c;
}
```

```cpp
#include <cmath>
#include <vector>

double inverseQuadratic(const std::vector<double>& start) {
    double a = start[0];
    double b = start[1];
    double c = start[2];
    for (int t = 0; t < 12; t++) {
        double u = a * a * a - a - 4;
        double v = b * b * b - b - 4;
        double w = c * c * c - c - 4;
        if (std::abs(w) < 1e-11) {
            break;
        }
        double next = a * v * w / ((u - v) * (u - w)) + b * u * w / ((v - u) * (v - w)) + c * u * v / ((w - u) * (w - v));
        a = b;
        b = c;
        c = next;
    }
    return c;
}
```

```rust
fn inverse_quadratic(start: &[f64]) -> f64 {
    let mut a = start[0];
    let mut b = start[1];
    let mut c = start[2];
    for t in 0..12 {
        let u = a * a * a - a - 4.0;
        let v = b * b * b - b - 4.0;
        let w = c * c * c - c - 4.0;
        if w.abs() < 1e-11 {
            break;
        }
        let next = a * v * w / ((u - v) * (u - w)) + b * u * w / ((v - u) * (v - w)) + c * u * v / ((w - u) * (w - v));
        a = b;
        b = c;
        c = next;
    }
    c
}
```

```csharp
static double InverseQuadratic(List<double> start)
{
    double a = start[0];
    double b = start[1];
    double c = start[2];
    for (int t = 0; t < 12; t++)
    {
        double u = a * a * a - a - 4;
        double v = b * b * b - b - 4;
        double w = c * c * c - c - 4;
        if (Math.Abs(w) < 1e-11)
        {
            break;
        }
        double next = a * v * w / ((u - v) * (u - w)) + b * u * w / ((v - u) * (v - w)) + c * u * v / ((w - u) * (w - v));
        a = b;
        b = c;
        c = next;
    }
    return c;
}
```
