---
name: アークボール(球をつかんで回す)
category: CG・3Dレンダリング
subcategory: アニメーション
complexity: O(1)
summary: 画面の上のドラッグを、見えない球の表面を転がす動きとみなし、始めの点と終わりの点から回す軸と角度を決める。
---

## 概要

立体の向きをマウスで変えるのは、2 つの動きで 3 つの回転を決める難しい問題だった。縦と横を別々の回転にすると、思った向きに回らない。1992 年、シューメイクは、画面に透明な球が浮いていると考え、その表面をつかんで回す方法を示した。いまの 3D の道具の多くが、これに近い操作になっている。

## 仕組み

1. 画面の点を、球の表面に持ち上げる: z = √(1 − x² − y²)
2. 始めの点 a と、いまの点 b を求める
3. 軸 = a × b、角度の 2 倍だけ回す
4. 四元数にすると (a · b, a × b) で済む

## 特性・トレードオフ

- **球の外をつかんだとき**: 画面に垂直な軸で回る

## 実装例

`arcball([[-0.5,-0.2],[-0.3,-0.1],[-0.1,0],[0.1,0.1],[0.3,0.2],[0.5,0.3]])` の結果は `[[1,0,0,0],[0.9694,-0.1055,0.2216,-0.01],[0.8884,-0.199,0.4132,-0.02],[0.7641,-0.2823,0.5792,-0.03],[0.5959,-0.3551,0.7192,-0.04],[0.3745,-0.4153,0.8275,-0.05]]`(図と同じ入力)。

```python
import math

def arcball(drag: list[list[float]]) -> list[list[float]]:
    out: list[list[float]] = []
    x0 = drag[0][0]
    y0 = drag[0][1]
    z0 = math.sqrt(max(0, 1 - x0 * x0 - y0 * y0))
    for x, y in drag:
        z = math.sqrt(max(0, 1 - x * x - y * y))
        w = x0 * x + y0 * y + z0 * z
        a = y0 * z - z0 * y
        b = z0 * x - x0 * z
        c = x0 * y - y0 * x
        out.append([w, a, b, c])
    return out
```

```typescript
function arcball(drag: number[][]): number[][] {
  const out: number[][] = [];
  const x0 = drag[0][0];
  const y0 = drag[0][1];
  const z0 = Math.sqrt(Math.max(0, 1 - x0 * x0 - y0 * y0));
  for (const [x, y] of drag) {
    const z = Math.sqrt(Math.max(0, 1 - x * x - y * y));
    const w = x0 * x + y0 * y + z0 * z;
    const a = y0 * z - z0 * y;
    const b = z0 * x - x0 * z;
    const c = x0 * y - y0 * x;
    out.push([w, a, b, c]);
  }
  return out;
}
```

```cpp
#include <algorithm>
#include <cmath>
#include <vector>

std::vector<std::vector<double>> arcball(const std::vector<std::vector<double>>& drag) {
    std::vector<std::vector<double>> out;
    double x0 = drag[0][0];
    double y0_ = drag[0][1];
    double z0 = std::sqrt(std::max<double>(0.0, 1 - x0 * x0 - y0_ * y0_));
    for (const auto& item : drag) {
        double x = item[0], y = item[1];
        double z = std::sqrt(std::max<double>(0.0, 1 - x * x - y * y));
        double w = x0 * x + y0_ * y + z0 * z;
        double a = y0_ * z - z0 * y;
        double b = z0 * x - x0 * z;
        double c = x0 * y - y0_ * x;
        out.push_back(std::vector<double>{w, a, b, c});
    }
    return out;
}
```

```rust
fn arcball(drag: &[Vec<f64>]) -> Vec<Vec<f64>> {
    let mut out: Vec<Vec<f64>> = vec![];
    let x0 = drag[0][0];
    let y0 = drag[0][1];
    let z0 = 0.0_f64.max(1.0 - x0 * x0 - y0 * y0).sqrt();
    for item in drag {
        let (x, y) = (item[0], item[1]);
        let z = 0.0_f64.max(1.0 - x * x - y * y).sqrt();
        let w = x0 * x + y0 * y + z0 * z;
        let a = y0 * z - z0 * y;
        let b = z0 * x - x0 * z;
        let c = x0 * y - y0 * x;
        out.push(vec![w, a, b, c]);
    }
    out
}
```

```csharp
static List<List<double>> Arcball(List<List<double>> drag)
{
    var @out = new List<List<double>>();
    double x0 = drag[0][0];
    double y0 = drag[0][1];
    double z0 = Math.Sqrt(Math.Max(0.0, 1 - x0 * x0 - y0 * y0));
    foreach (var item in drag)
    {
        double x = item[0], y = item[1];
        double z = Math.Sqrt(Math.Max(0.0, 1 - x * x - y * y));
        double w = x0 * x + y0 * y + z0 * z;
        double a = y0 * z - z0 * y;
        double b = z0 * x - x0 * z;
        double c = x0 * y - y0 * x;
        @out.Add(new List<double> { w, a, b, c });
    }
    return @out;
}
```
