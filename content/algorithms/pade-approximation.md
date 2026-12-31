---
name: パデ近似(分数の式で近づける)
category: 数値計算
subcategory: 数値積分・微分方程式
complexity: O(次数³)
summary: 関数を多項式ではなく「多項式 ÷ 多項式」で近づける。同じ手がかりの数でも、テイラー展開より広い範囲で合う。
---

## 概要

テイラー展開は、中心から離れると急に外れ、分母が 0 になる所を越えられない。1892 年、パデは博士論文で、同じ係数の情報から分数の式を作る方法をまとめた。分母を持つので、無限に大きくなる所や、遠くで落ち着く形もまねできる。計算機の指数関数にも使われている。

## 仕組み

1. テイラー展開の係数を並べる
2. 分母の係数 b を、高い次数の項が消えるという条件で解く
3. 分子の係数 a を、b と元の係数から求める
4. a の式 ÷ b の式 が答え

## 特性・トレードオフ

- **例**: e^x の [2/2] は (12 + 6x + x²) ÷ (12 − 6x + x²)

## 実装例

`pade([1,1,0.5,0.1667,0.0417])` の結果は `[1,0.5,0.0833,1,-0.5,0.0833]`(図と同じ入力)。

```python
def pade(c: list[float]) -> list[float]:
    # [2/2]: c3 + b1 c2 + b2 c1 = 0、c4 + b1 c3 + b2 c2 = 0
    det = c[2] * c[2] - c[1] * c[3]
    b1 = (-c[3] * c[2] + c[1] * c[4]) / det
    b2 = (-c[2] * c[4] + c[3] * c[3]) / det
    a0 = c[0]
    a1 = c[1] + b1 * c[0]
    a2 = c[2] + b1 * c[1] + b2 * c[0]
    out = [a0, a1, a2, 1.0, b1, b2]
    return out
```

```typescript
function pade(c: number[]): number[] {
  // [2/2]: c3 + b1 c2 + b2 c1 = 0、c4 + b1 c3 + b2 c2 = 0
  const det = c[2] * c[2] - c[1] * c[3];
  const b1 = (-c[3] * c[2] + c[1] * c[4]) / det;
  const b2 = (-c[2] * c[4] + c[3] * c[3]) / det;
  const a0 = c[0];
  const a1 = c[1] + b1 * c[0];
  const a2 = c[2] + b1 * c[1] + b2 * c[0];
  const out = [a0, a1, a2, 1.0, b1, b2];
  return out;
}
```

```cpp
#include <vector>

std::vector<double> pade(const std::vector<double>& c) {
    // [2/2]: c3 + b1 c2 + b2 c1 = 0、c4 + b1 c3 + b2 c2 = 0
    double det = c[2] * c[2] - c[1] * c[3];
    double b1 = (-c[3] * c[2] + c[1] * c[4]) / det;
    double b2 = (-c[2] * c[4] + c[3] * c[3]) / det;
    double a0 = c[0];
    double a1 = c[1] + b1 * c[0];
    double a2 = c[2] + b1 * c[1] + b2 * c[0];
    std::vector<double> out = {a0, a1, a2, 1.0, b1, b2};
    return out;
}
```

```rust
fn pade(c: &[f64]) -> Vec<f64> {
    // [2/2]: c3 + b1 c2 + b2 c1 = 0、c4 + b1 c3 + b2 c2 = 0
    let det = c[2] * c[2] - c[1] * c[3];
    let b1 = (-c[3] * c[2] + c[1] * c[4]) / det;
    let b2 = (-c[2] * c[4] + c[3] * c[3]) / det;
    let a0 = c[0];
    let a1 = c[1] + b1 * c[0];
    let a2 = c[2] + b1 * c[1] + b2 * c[0];
    let out = vec![a0, a1, a2, 1.0, b1, b2];
    out
}
```

```csharp
static List<double> Pade(List<double> c)
{
    // [2/2]: c3 + b1 c2 + b2 c1 = 0、c4 + b1 c3 + b2 c2 = 0
    double det = c[2] * c[2] - c[1] * c[3];
    double b1 = (-c[3] * c[2] + c[1] * c[4]) / det;
    double b2 = (-c[2] * c[4] + c[3] * c[3]) / det;
    double a0 = c[0];
    double a1 = c[1] + b1 * c[0];
    double a2 = c[2] + b1 * c[1] + b2 * c[0];
    var @out = new List<double> { a0, a1, a2, 1.0, b1, b2 };
    return @out;
}
```
