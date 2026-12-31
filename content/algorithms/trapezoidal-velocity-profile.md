---
name: 台形速度プロファイル
category: 制御・ロボティクス
subcategory: 姿勢・軌道生成
complexity: O(1)
summary: 一定の加速・一定の速さ・一定の減速の 3 つに分け、上限を守りながら最も早く目標に着く。
---

## 概要

機械には、出せる速さと加速の上限がある。最も早く着くには、限界まで加速し、上限の速さで進み、限界で減速すればよい。速さのグラフが台形になるので、この名がある。距離が短いと上限に届かず、三角形になる。工作機械や 3D プリンタの動きの基本。

## 仕組み

1. 上限の速さまで加速するのに必要な距離を求める
2. 加速と減速だけで距離を超えるなら、三角形にする
3. 残りの距離を、上限の速さで進む

## 特性・トレードオフ

- **計算量**: 式を計算するだけ
- **発展**: 加速の変わり方もなめらかにした S 字形

## 実装例

`trapezoid(10,2,1)` の結果は `7`(図と同じ入力)。

```python
import math

def trapezoid(dist: float, top: float, acc: float) -> float:
    up = top / acc
    high = top
    if acc * up * up > dist:
        up = math.sqrt(dist / acc)
        high = acc * up
    flat = (dist - acc * up * up) / high
    total = 2 * up + flat
    return total
```

```typescript
function trapezoid(dist: number, top: number, acc: number): number {
  let up = top / acc;
  let high = top;
  if (acc * up * up > dist) {
    up = Math.sqrt(dist / acc);
    high = acc * up;
  }
  const flat = (dist - acc * up * up) / high;
  const total = 2 * up + flat;
  return total;
}
```

```cpp
#include <cmath>

double trapezoid(double dist, double top, double acc) {
    double up = top / acc;
    double high = top;
    if (acc * up * up > dist) {
        up = std::sqrt(dist / acc);
        high = acc * up;
    }
    double flat = (dist - acc * up * up) / high;
    double total = 2 * up + flat;
    return total;
}
```

```rust
fn trapezoid(dist: f64, top: f64, acc: f64) -> f64 {
    let mut up = top / acc;
    let mut high = top;
    if acc * up * up > dist {
        up = (dist / acc).sqrt();
        high = acc * up;
    }
    let flat = (dist - acc * up * up) / high;
    let total = 2.0 * up + flat;
    total
}
```

```csharp
static double Trapezoid(double dist, double top, double acc)
{
    double up = top / acc;
    double high = top;
    if (acc * up * up > dist)
    {
        up = Math.Sqrt(dist / acc);
        high = acc * up;
    }
    double flat = (dist - acc * up * up) / high;
    double total = 2 * up + flat;
    return total;
}
```
