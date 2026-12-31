---
name: 多角形の重心
category: 計算幾何
subcategory: 凸包・多角形
complexity: O(n)
summary: 板として見た多角形が、1 点でつり合う場所を求める。
---

## 概要

頂点の平均は、重心とは違う。頂点が多い側に寄ってしまうからだ。原点と 1 辺でできる三角形ごとに「重心 × 符号つき面積」を足し、全体の面積で割れば、へこんだ形でも正しく求まる。

## 仕組み

1. 辺ごとに、原点とでできる三角形の符号つき面積を求める
2. 三角形の重心(頂点の平均)に面積を掛けて足す
3. 面積の合計で割る

## 特性・トレードオフ

- **計算量**: 頂点の数だけ
- **面積の計算と一緒に求まる**: 靴ひも公式の続き
- **使いどころ**: 物理の計算、文字や地名を置く場所

## 実装例

`centroid([[1,1],[9,1],[9,4],[4,4],[4,9],[1,9]])` の結果は `[4.0385,4.0385]`(図と同じ入力)。

```python
def centroid(p: list[list[int]]) -> list[float]:
    n = len(p)
    area = 0.0
    x = 0.0
    y = 0.0
    for i in range(n):
        a = p[i]
        b = p[(i + 1) % n]
        w = (a[0] * b[1] - a[1] * b[0]) / 2
        area += w
        x += w * (a[0] + b[0]) / 3
        y += w * (a[1] + b[1]) / 3
    return [x / area, y / area]
```

```typescript
function centroid(p: number[][]): number[] {
  const n = p.length;
  let area = 0.0;
  let x = 0.0;
  let y = 0.0;
  for (let i = 0; i < n; i++) {
    const a = p[i];
    const b = p[(i + 1) % n];
    const w = (a[0] * b[1] - a[1] * b[0]) / 2;
    area += w;
    x += w * (a[0] + b[0]) / 3;
    y += w * (a[1] + b[1]) / 3;
  }
  return [x / area, y / area];
}
```

```cpp
#include <vector>

std::vector<double> centroid(const std::vector<std::vector<int>>& p) {
    int n = (int)p.size();
    double area = 0.0;
    double x = 0.0;
    double y = 0.0;
    for (int i = 0; i < n; i++) {
        std::vector<int> a = p[i];
        std::vector<int> b = p[(i + 1) % n];
        double w = (a[0] * b[1] - a[1] * b[0]) / 2.0;
        area += w;
        x += w * (a[0] + b[0]) / 3;
        y += w * (a[1] + b[1]) / 3;
    }
    return std::vector<double>{x / area, y / area};
}
```

```rust
fn centroid(p: &[Vec<i32>]) -> Vec<f64> {
    let n = p.len() as i32;
    let mut area: f64 = 0.0;
    let mut x: f64 = 0.0;
    let mut y: f64 = 0.0;
    for i in 0..n {
        let a = p[i as usize].clone();
        let b = p[((i + 1) % n) as usize].clone();
        let w = (a[0] * b[1] - a[1] * b[0]) as f64 / 2.0;
        area += w;
        x += w * (a[0] + b[0]) as f64 / 3.0;
        y += w * (a[1] + b[1]) as f64 / 3.0;
    }
    vec![x / area, y / area]
}
```

```csharp
static List<double> Centroid(List<List<int>> p)
{
    int n = p.Count;
    double area = 0.0;
    double x = 0.0;
    double y = 0.0;
    for (int i = 0; i < n; i++)
    {
        List<int> a = p[i];
        List<int> b = p[(i + 1) % n];
        double w = (a[0] * b[1] - a[1] * b[0]) / 2.0;
        area += w;
        x += w * (a[0] + b[0]) / 3;
        y += w * (a[1] + b[1]) / 3;
    }
    return new List<double> { x / area, y / area };
}
```
