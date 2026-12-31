---
name: 最急降下法(連立方程式)
category: 数値計算
subcategory: 線形代数計算
complexity: "1 回が O(n²)"
summary: 連立方程式を「谷底を探す問題」に変え、残りのずれの向きへちょうどよい距離だけ下る。
---

## 概要

対称で正の行列なら、連立方程式の答えは、おわんの形をした関数の底と同じ場所になる。いまのずれ(残差)がそのまま下る向きになり、どこまで進むかも式で決まる。ただ細長い谷ではじぐざぐに進むので、共役勾配法が生まれた。

## 仕組み

1. 残差 r = b − Ax を求める
2. r の向きに、いちばん低くなる距離 (r·r) ÷ (r·Ar) だけ進む
3. 残差が小さくなるまでくり返す

## 特性・トレードオフ

- **弱点**: 谷が細長いと、直角に曲がりながら少しずつしか進まない
- **改良**: 前の向きと重ならないようにするのが共役勾配法

## 実装例

`steepest([[1,0],[0,6]],[2,6],18)` の結果は `[1.9879,1.0024]`(図と同じ入力)。

```python
def steepest(a: list[list[int]], b: list[int], rounds: int) -> list[float]:
    x = -4.0
    y = 2.2
    for t in range(rounds):
        r = b[0] - a[0][0] * x - a[0][1] * y
        s = b[1] - a[1][0] * x - a[1][1] * y
        step = (r * r + s * s) / (r * (a[0][0] * r + a[0][1] * s) + s * (a[1][0] * r + a[1][1] * s))
        x += step * r
        y += step * s
    return [x, y]
```

```typescript
function steepest(a: number[][], b: number[], rounds: number): number[] {
  let x = -4.0;
  let y = 2.2;
  for (let t = 0; t < rounds; t++) {
    const r = b[0] - a[0][0] * x - a[0][1] * y;
    const s = b[1] - a[1][0] * x - a[1][1] * y;
    const step = (r * r + s * s) / (r * (a[0][0] * r + a[0][1] * s) + s * (a[1][0] * r + a[1][1] * s));
    x += step * r;
    y += step * s;
  }
  return [x, y];
}
```

```cpp
#include <vector>

std::vector<double> steepest(const std::vector<std::vector<int>>& a, const std::vector<int>& b, int rounds) {
    double x = -4.0;
    double y = 2.2;
    for (int t = 0; t < rounds; t++) {
        double r = b[0] - a[0][0] * x - a[0][1] * y;
        double s = b[1] - a[1][0] * x - a[1][1] * y;
        double step = (r * r + s * s) / (r * (a[0][0] * r + a[0][1] * s) + s * (a[1][0] * r + a[1][1] * s));
        x += step * r;
        y += step * s;
    }
    return std::vector<double>{x, y};
}
```

```rust
fn steepest(a: &[Vec<i32>], b: &[i32], rounds: i32) -> Vec<f64> {
    let mut x: f64 = -4.0;
    let mut y: f64 = 2.2;
    for t in 0..rounds {
        let r = b[0] as f64 - a[0][0] as f64 * x - a[0][1] as f64 * y;
        let s = b[1] as f64 - a[1][0] as f64 * x - a[1][1] as f64 * y;
        let step = (r * r + s * s) / (r * (a[0][0] as f64 * r + a[0][1] as f64 * s) + s * (a[1][0] as f64 * r + a[1][1] as f64 * s));
        x += step * r;
        y += step * s;
    }
    vec![x, y]
}
```

```csharp
static List<double> Steepest(List<List<int>> a, List<int> b, int rounds)
{
    double x = -4.0;
    double y = 2.2;
    for (int t = 0; t < rounds; t++)
    {
        double r = b[0] - a[0][0] * x - a[0][1] * y;
        double s = b[1] - a[1][0] * x - a[1][1] * y;
        double step = (r * r + s * s) / (r * (a[0][0] * r + a[0][1] * s) + s * (a[1][0] * r + a[1][1] * s));
        x += step * r;
        y += step * s;
    }
    return new List<double> { x, y };
}
```
