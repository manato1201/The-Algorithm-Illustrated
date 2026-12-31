---
name: 外接円の計算
category: 計算幾何
subcategory: 三角形分割・分割図
complexity: O(1)
summary: "3 つの点を通るただ 1 つの円の、中心と半径を求める。"
---

## 概要

ドロネー三角形分割や最小包含円の中で、何度も呼ばれる小さな部品。中心は「2 辺の垂直二等分線の交点」なので、どの頂点からも同じ距離にある。連立方程式を解いた式を使えば、割り算 1 回で済む。

## 仕組み

1. 1 つの頂点を原点にずらす
2. 2 本の垂直二等分線の交点を、行列式で求める
3. 中心から頂点までの距離が半径

## 特性・トレードオフ

- **計算量**: 定数回の計算
- **一直線のとき**: 行列式が 0 になり、円は決まらない
- **仲間**: 内接円(3 辺に触れる円)

## 実装例

`circles([[[1,1],[7,1],[4,6]],[[2,1],[9,3],[3,7]],[[1,5],[5,1],[9,5]]])` の結果は `[[4,2.6,3.4],[5.05,3.575,3.9916],[5,5,4]]`(図と同じ入力)。

```python
import math

def circles(tri: list[list[list[int]]]) -> list[list[float]]:
    out: list[list[float]] = []
    for t in tri:
        bx = t[1][0] - t[0][0]
        by = t[1][1] - t[0][1]
        cx = t[2][0] - t[0][0]
        cy = t[2][1] - t[0][1]
        d = 2 * (bx * cy - by * cx)
        b2 = bx * bx + by * by
        c2 = cx * cx + cy * cy
        x = (cy * b2 - by * c2) / d
        y = (bx * c2 - cx * b2) / d
        r = math.sqrt(x * x + y * y)
        out.append([t[0][0] + x, t[0][1] + y, r])
    return out
```

```typescript
function circles(tri: number[][][]): number[][] {
  const out: number[][] = [];
  for (const t of tri) {
    const bx = t[1][0] - t[0][0];
    const by = t[1][1] - t[0][1];
    const cx = t[2][0] - t[0][0];
    const cy = t[2][1] - t[0][1];
    const d = 2 * (bx * cy - by * cx);
    const b2 = bx * bx + by * by;
    const c2 = cx * cx + cy * cy;
    const x = (cy * b2 - by * c2) / d;
    const y = (bx * c2 - cx * b2) / d;
    const r = Math.sqrt(x * x + y * y);
    out.push([t[0][0] + x, t[0][1] + y, r]);
  }
  return out;
}
```

```cpp
#include <cmath>
#include <vector>

std::vector<std::vector<double>> circles(const std::vector<std::vector<std::vector<int>>>& tri) {
    std::vector<std::vector<double>> out;
    for (const std::vector<std::vector<int>>& t : tri) {
        int bx = t[1][0] - t[0][0];
        int by = t[1][1] - t[0][1];
        int cx = t[2][0] - t[0][0];
        int cy = t[2][1] - t[0][1];
        int d = 2 * (bx * cy - by * cx);
        int b2 = bx * bx + by * by;
        int c2 = cx * cx + cy * cy;
        double x = (double)(cy * b2 - by * c2) / d;
        double y = (double)(bx * c2 - cx * b2) / d;
        double r = std::sqrt(x * x + y * y);
        out.push_back(std::vector<double>{t[0][0] + x, t[0][1] + y, r});
    }
    return out;
}
```

```rust
fn circles(tri: &[Vec<Vec<i32>>]) -> Vec<Vec<f64>> {
    let mut out: Vec<Vec<f64>> = vec![];
    for t in tri {
        let bx = t[1][0] - t[0][0];
        let by = t[1][1] - t[0][1];
        let cx = t[2][0] - t[0][0];
        let cy = t[2][1] - t[0][1];
        let d = 2 * (bx * cy - by * cx);
        let b2 = bx * bx + by * by;
        let c2 = cx * cx + cy * cy;
        let x = (cy * b2 - by * c2) as f64 / d as f64;
        let y = (bx * c2 - cx * b2) as f64 / d as f64;
        let r = (x * x + y * y).sqrt();
        out.push(vec![t[0][0] as f64 + x, t[0][1] as f64 + y, r]);
    }
    out
}
```

```csharp
static List<List<double>> Circles(List<List<List<int>>> tri)
{
    var @out = new List<List<double>>();
    foreach (List<List<int>> t in tri)
    {
        int bx = t[1][0] - t[0][0];
        int by = t[1][1] - t[0][1];
        int cx = t[2][0] - t[0][0];
        int cy = t[2][1] - t[0][1];
        int d = 2 * (bx * cy - by * cx);
        int b2 = bx * bx + by * by;
        int c2 = cx * cx + cy * cy;
        double x = (double)(cy * b2 - by * c2) / d;
        double y = (double)(bx * c2 - cx * b2) / d;
        double r = Math.Sqrt(x * x + y * y);
        @out.Add(new List<double> { t[0][0] + x, t[0][1] + y, r });
    }
    return @out;
}
```
