---
name: 逆反復法
category: 数値計算
subcategory: 線形代数計算
complexity: "1 回が O(n²)"
summary: 知りたい値の近くにある固有値と、その固有ベクトルだけを素早く求める。
---

## 概要

べき乗法は、いちばん大きい固有値しか求められない。「行列 − 見当の値」の逆を掛け続ければ、見当に近い固有値の成分だけが、何十倍にもふくらむ。固有値のだいたいの値が分かっているとき、固有ベクトルを求める決め手になる。

## 仕組み

1. 行列の対角から、見当の値を引く
2. その行列で連立方程式を解き、長さを 1 にそろえる
3. 向きが変わらなくなるまでくり返す

## 特性・トレードオフ

- **速さ**: 見当が近いほど速い
- **発展**: 見当を毎回直すのがレイリー商反復

## 実装例

`inverseIteration([[2,1],[1,3]],1.2,6)` の結果は `1.382`(図と同じ入力)。

```python
import math

def inverse_iteration(a: list[list[int]], guess: float, rounds: int) -> float:
    p = a[0][0] - guess
    q = a[0][1]
    r = a[1][0]
    s = a[1][1] - guess
    det = p * s - q * r
    x = 0.6
    y = 0.8
    value = 0.0
    for t in range(rounds):
        u = (s * x - q * y) / det
        v = (p * y - r * x) / det
        len_ = math.sqrt(u * u + v * v)
        x = u / len_
        y = v / len_
        value = x * (a[0][0] * x + a[0][1] * y) + y * (a[1][0] * x + a[1][1] * y)
    return value
```

```typescript
function inverseIteration(a: number[][], guess: number, rounds: number): number {
  const p = a[0][0] - guess;
  const q = a[0][1];
  const r = a[1][0];
  const s = a[1][1] - guess;
  const det = p * s - q * r;
  let x = 0.6;
  let y = 0.8;
  let value = 0.0;
  for (let t = 0; t < rounds; t++) {
    const u = (s * x - q * y) / det;
    const v = (p * y - r * x) / det;
    const len = Math.sqrt(u * u + v * v);
    x = u / len;
    y = v / len;
    value = x * (a[0][0] * x + a[0][1] * y) + y * (a[1][0] * x + a[1][1] * y);
  }
  return value;
}
```

```cpp
#include <cmath>
#include <vector>

double inverseIteration(const std::vector<std::vector<int>>& a, double guess, int rounds) {
    double p = a[0][0] - guess;
    int q = a[0][1];
    int r = a[1][0];
    double s = a[1][1] - guess;
    double det = p * s - q * r;
    double x = 0.6;
    double y = 0.8;
    double value = 0.0;
    for (int t = 0; t < rounds; t++) {
        double u = (s * x - q * y) / det;
        double v = (p * y - r * x) / det;
        double len = std::sqrt(u * u + v * v);
        x = u / len;
        y = v / len;
        value = x * (a[0][0] * x + a[0][1] * y) + y * (a[1][0] * x + a[1][1] * y);
    }
    return value;
}
```

```rust
fn inverse_iteration(a: &[Vec<i32>], guess: f64, rounds: i32) -> f64 {
    let p = a[0][0] as f64 - guess;
    let q = a[0][1];
    let r = a[1][0];
    let s = a[1][1] as f64 - guess;
    let det = p * s - (q * r) as f64;
    let mut x: f64 = 0.6;
    let mut y: f64 = 0.8;
    let mut value: f64 = 0.0;
    for t in 0..rounds {
        let u = (s * x - q as f64 * y) / det;
        let v = (p * y - r as f64 * x) / det;
        let len = (u * u + v * v).sqrt();
        x = u / len;
        y = v / len;
        value = x * (a[0][0] as f64 * x + a[0][1] as f64 * y) + y * (a[1][0] as f64 * x + a[1][1] as f64 * y);
    }
    value
}
```

```csharp
static double InverseIteration(List<List<int>> a, double guess, int rounds)
{
    double p = a[0][0] - guess;
    int q = a[0][1];
    int r = a[1][0];
    double s = a[1][1] - guess;
    double det = p * s - q * r;
    double x = 0.6;
    double y = 0.8;
    double value = 0.0;
    for (int t = 0; t < rounds; t++)
    {
        double u = (s * x - q * y) / det;
        double v = (p * y - r * x) / det;
        double len = Math.Sqrt(u * u + v * v);
        x = u / len;
        y = v / len;
        value = x * (a[0][0] * x + a[0][1] * y) + y * (a[1][0] * x + a[1][1] * y);
    }
    return value;
}
```
