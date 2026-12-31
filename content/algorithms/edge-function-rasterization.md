---
name: エッジ関数による三角形の塗り
category: CG・3Dレンダリング
subcategory: ジオメトリ処理
complexity: O(囲む箱の画素数)
summary: 画素が 3 つの辺の「同じ側」にあるかを外積の符号で調べ、三角形の内側だけを塗る。画像処理の回路の中身。
---

## 概要

1988 年、パイネダは、三角形の中かどうかを「3 本の辺それぞれのどちら側か」で決める方法を示した。1 画素ずつ独立に判定できるので、何百もの画素を同時に計算する機械にぴったり合う。同じ値を面積で割ると、色を混ぜる割合まで一緒に求まる。いまの GPU は、どれもこの形で動いている。

## 仕組み

1. 三角形を囲む箱を求める
2. 箱の中の画素の中心で、3 つの外積を計算する
3. 全部が 0 以上なら塗る。値 ÷ 面積が、3 頂点の割合になる

## 特性・トレードオフ

- **計算量**: 1 画素が掛け算 6 回(足し算だけにもできる)
- **長所**: 画素ごとに独立なので、並列にしやすい

## 実装例

`rasterize([[1,1],[11,3],[4,9]],10,13)` の結果は `38`(図と同じ入力)。

```python
def rasterize(t: list[list[int]], h: int, w: int) -> int:
    count = 0
    area = (t[1][0] - t[0][0]) * (t[2][1] - t[0][1]) - (t[1][1] - t[0][1]) * (t[2][0] - t[0][0])
    x1 = min(t[0][0], min(t[1][0], t[2][0]))
    x2 = max(t[0][0], max(t[1][0], t[2][0]))
    y1 = min(t[0][1], min(t[1][1], t[2][1]))
    y2 = max(t[0][1], max(t[1][1], t[2][1]))
    for y in range(y1, y2):
        for x in range(x1, x2):
            px = x + 0.5
            py = y + 0.5
            inside = True
            for k in range(3):
                a = t[k]
                b = t[(k + 1) % 3]
                e = (b[0] - a[0]) * (py - a[1]) - (b[1] - a[1]) * (px - a[0])
                if e < 0:
                    inside = False
            if inside:
                count += 1
    return count
```

```typescript
function rasterize(t: number[][], h: number, w: number): number {
  let count = 0;
  const area = (t[1][0] - t[0][0]) * (t[2][1] - t[0][1]) - (t[1][1] - t[0][1]) * (t[2][0] - t[0][0]);
  const x1 = Math.min(t[0][0], Math.min(t[1][0], t[2][0]));
  const x2 = Math.max(t[0][0], Math.max(t[1][0], t[2][0]));
  const y1 = Math.min(t[0][1], Math.min(t[1][1], t[2][1]));
  const y2 = Math.max(t[0][1], Math.max(t[1][1], t[2][1]));
  for (let y = y1; y < y2; y++) {
    for (let x = x1; x < x2; x++) {
      const px = x + 0.5;
      const py = y + 0.5;
      let inside = true;
      for (let k = 0; k < 3; k++) {
        const a = t[k];
        const b = t[(k + 1) % 3];
        const e = (b[0] - a[0]) * (py - a[1]) - (b[1] - a[1]) * (px - a[0]);
        if (e < 0) {
          inside = false;
        }
      }
      if (inside) {
        count++;
      }
    }
  }
  return count;
}
```

```cpp
#include <algorithm>
#include <vector>

int rasterize(const std::vector<std::vector<int>>& t, int h, int w) {
    int count = 0;
    int area = (t[1][0] - t[0][0]) * (t[2][1] - t[0][1]) - (t[1][1] - t[0][1]) * (t[2][0] - t[0][0]);
    int x1 = std::min(t[0][0], std::min(t[1][0], t[2][0]));
    int x2 = std::max(t[0][0], std::max(t[1][0], t[2][0]));
    int y1_ = std::min(t[0][1], std::min(t[1][1], t[2][1]));
    int y2 = std::max(t[0][1], std::max(t[1][1], t[2][1]));
    for (int y = y1_; y < y2; y++) {
        for (int x = x1; x < x2; x++) {
            double px = x + 0.5;
            double py = y + 0.5;
            bool inside = true;
            for (int k = 0; k < 3; k++) {
                std::vector<int> a = t[k];
                std::vector<int> b = t[(k + 1) % 3];
                double e = (b[0] - a[0]) * (py - a[1]) - (b[1] - a[1]) * (px - a[0]);
                if (e < 0) {
                    inside = false;
                }
            }
            if (inside) {
                count++;
            }
        }
    }
    return count;
}
```

```rust
fn rasterize(t: &[Vec<i32>], h: i32, w: i32) -> i32 {
    let mut count: i32 = 0;
    let area = (t[1][0] - t[0][0]) * (t[2][1] - t[0][1]) - (t[1][1] - t[0][1]) * (t[2][0] - t[0][0]);
    let x1 = t[0][0].min(t[1][0].min(t[2][0]));
    let x2 = t[0][0].max(t[1][0].max(t[2][0]));
    let y1 = t[0][1].min(t[1][1].min(t[2][1]));
    let y2 = t[0][1].max(t[1][1].max(t[2][1]));
    for y in y1..y2 {
        for x in x1..x2 {
            let px = x as f64 + 0.5;
            let py = y as f64 + 0.5;
            let mut inside = true;
            for k in 0..3 {
                let a = t[k as usize].clone();
                let b = t[((k + 1) % 3) as usize].clone();
                let e = (b[0] - a[0]) as f64 * (py - a[1] as f64) - (b[1] - a[1]) as f64 * (px - a[0] as f64);
                if e < 0.0 {
                    inside = false;
                }
            }
            if inside {
                count += 1;
            }
        }
    }
    count
}
```

```csharp
static int Rasterize(List<List<int>> t, int h, int w)
{
    int count = 0;
    int area = (t[1][0] - t[0][0]) * (t[2][1] - t[0][1]) - (t[1][1] - t[0][1]) * (t[2][0] - t[0][0]);
    int x1 = Math.Min(t[0][0], Math.Min(t[1][0], t[2][0]));
    int x2 = Math.Max(t[0][0], Math.Max(t[1][0], t[2][0]));
    int y1 = Math.Min(t[0][1], Math.Min(t[1][1], t[2][1]));
    int y2 = Math.Max(t[0][1], Math.Max(t[1][1], t[2][1]));
    for (int y = y1; y < y2; y++)
    {
        for (int x = x1; x < x2; x++)
        {
            double px = x + 0.5;
            double py = y + 0.5;
            bool inside = true;
            for (int k = 0; k < 3; k++)
            {
                List<int> a = t[k];
                List<int> b = t[(k + 1) % 3];
                double e = (b[0] - a[0]) * (py - a[1]) - (b[1] - a[1]) * (px - a[0]);
                if (e < 0)
                {
                    inside = false;
                }
            }
            if (inside)
            {
                count++;
            }
        }
    }
    return count;
}
```
