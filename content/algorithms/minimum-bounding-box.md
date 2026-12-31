---
name: 最小の外接長方形
category: 計算幾何
subcategory: 凸包・多角形
complexity: O(n) (凸包の後)
summary: 点の集まりを囲む、面積が最も小さい(傾いてもよい)長方形を求める。
---

## 概要

まっすぐな長方形で囲むと、傾いた形では無駄が多い。1975 年に「最小の長方形の 1 辺は、必ず凸包の辺に重なる」と証明されたので、辺の向きだけを試せばよい。部品の切り出しや、傾いた荷物の箱に使われる。

## 仕組み

1. 凸包の辺を 1 つ選び、その向きを長方形の横とする
2. 全部の点を、その向きと垂直な向きに投影して、幅と高さを求める
3. 面積が最小の向きを覚える

## 特性・トレードオフ

- **計算量**: 回転キャリパー法を使うと全体で O(n)
- **3 次元**: ずっと難しく、近似で求めることが多い

## 実装例

`smallestBox([[2,0],[9,3],[10,6],[5,8],[1,4]])` の結果は `59.9655`(図と同じ入力)。

```python
def smallest_box(hull: list[list[int]]) -> float:
    n = len(hull)
    best = 1e18
    for i in range(n):
        a = hull[i]
        b = hull[(i + 1) % n]
        dx = b[0] - a[0]
        dy = b[1] - a[1]
        len2 = dx * dx + dy * dy
        x0 = 10**9
        x1 = -10**9
        y0 = 10**9
        y1 = -10**9
        for q in hull:
            u = q[0] * dx + q[1] * dy
            v = q[1] * dx - q[0] * dy
            x0 = min(x0, u)
            x1 = max(x1, u)
            y0 = min(y0, v)
            y1 = max(y1, v)
        area = (x1 - x0) * (y1 - y0) / len2
        best = min(best, area)
    return best
```

```typescript
function smallestBox(hull: number[][]): number {
  const n = hull.length;
  let best = 1e18;
  for (let i = 0; i < n; i++) {
    const a = hull[i];
    const b = hull[(i + 1) % n];
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    const len2 = dx * dx + dy * dy;
    let x0 = 1e9;
    let x1 = -1e9;
    let y0 = 1e9;
    let y1 = -1e9;
    for (const q of hull) {
      const u = q[0] * dx + q[1] * dy;
      const v = q[1] * dx - q[0] * dy;
      x0 = Math.min(x0, u);
      x1 = Math.max(x1, u);
      y0 = Math.min(y0, v);
      y1 = Math.max(y1, v);
    }
    const area = (x1 - x0) * (y1 - y0) / len2;
    best = Math.min(best, area);
  }
  return best;
}
```

```cpp
#include <algorithm>
#include <vector>

double smallestBox(const std::vector<std::vector<int>>& hull) {
    int n = (int)hull.size();
    double best = 1e18;
    for (int i = 0; i < n; i++) {
        std::vector<int> a = hull[i];
        std::vector<int> b = hull[(i + 1) % n];
        int dx = b[0] - a[0];
        int dy = b[1] - a[1];
        int len2 = dx * dx + dy * dy;
        int x0 = 1000000000;
        int x1 = -1000000000;
        int y0_ = 1000000000;
        int y1_ = -1000000000;
        for (const std::vector<int>& q : hull) {
            int u = q[0] * dx + q[1] * dy;
            int v = q[1] * dx - q[0] * dy;
            x0 = std::min(x0, u);
            x1 = std::max(x1, u);
            y0_ = std::min(y0_, v);
            y1_ = std::max(y1_, v);
        }
        double area = (double)((x1 - x0) * (y1_ - y0_)) / len2;
        best = std::min(best, area);
    }
    return best;
}
```

```rust
fn smallest_box(hull: &[Vec<i32>]) -> f64 {
    let n = hull.len() as i32;
    let mut best: f64 = 1e18;
    for i in 0..n {
        let a = hull[i as usize].clone();
        let b = hull[((i + 1) % n) as usize].clone();
        let dx = b[0] - a[0];
        let dy = b[1] - a[1];
        let len2 = dx * dx + dy * dy;
        let mut x0 = 1_000_000_000;
        let mut x1 = -1_000_000_000;
        let mut y0 = 1_000_000_000;
        let mut y1 = -1_000_000_000;
        for q in hull {
            let u = q[0] * dx + q[1] * dy;
            let v = q[1] * dx - q[0] * dy;
            x0 = x0.min(u);
            x1 = x1.max(u);
            y0 = y0.min(v);
            y1 = y1.max(v);
        }
        let area = ((x1 - x0) * (y1 - y0)) as f64 / len2 as f64;
        best = best.min(area);
    }
    best
}
```

```csharp
static double SmallestBox(List<List<int>> hull)
{
    int n = hull.Count;
    double best = 1e18;
    for (int i = 0; i < n; i++)
    {
        List<int> a = hull[i];
        List<int> b = hull[(i + 1) % n];
        int dx = b[0] - a[0];
        int dy = b[1] - a[1];
        int len2 = dx * dx + dy * dy;
        int x0 = 1_000_000_000;
        int x1 = -1_000_000_000;
        int y0 = 1_000_000_000;
        int y1 = -1_000_000_000;
        foreach (List<int> q in hull)
        {
            int u = q[0] * dx + q[1] * dy;
            int v = q[1] * dx - q[0] * dy;
            x0 = Math.Min(x0, u);
            x1 = Math.Max(x1, u);
            y0 = Math.Min(y0, v);
            y1 = Math.Max(y1, v);
        }
        double area = (double)((x1 - x0) * (y1 - y0)) / len2;
        best = Math.Min(best, area);
    }
    return best;
}
```
