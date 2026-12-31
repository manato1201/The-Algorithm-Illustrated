---
name: 八分木でボクセルにする(平面の図)
category: CG・3Dレンダリング
subcategory: ジオメトリ処理
complexity: O(表面のマスの数 × 段数)
summary: 形の境目を含むマスだけを細かく分けていき、中や外の広い所は、大きなマスのまま覚える。
---

## 概要

立体を同じ大きさの細かいマスで表すと、1 辺を 2 倍細かくするたびに 8 倍の場所が要る。だが本当に細かさが要るのは表面だけだ。1980 年ごろ、ミーガーたちは、境目だけを 8 つに分け続ける木で表すと、場所が表面の広さに比例するだけで済むことを示した。

## 仕組み

1. 全体を 1 つのマスとする
2. 全部が中、または全部が外なら、そこで止める
3. 境目が通るなら、分けて調べ直す(立体では 8 つ、図では 4 つ)
4. 決めた細かさで止める

## 特性・トレードオフ

- **使い道**: 当たり判定、光の計算、医療の立体の画像

## 実装例

`voxelize([[3.3,3.6,2.4],[5.8,5.2,1.5]],4)` の結果は `[23.75,124]`(図と同じ入力)。

```python
def voxelize(shapes: list[list[float]], deep: int) -> list[float]:
    work = [[0.0, 0.0, 8.0, 0.0]]
    at = 0
    full = 0.0
    cells = 0.0
    while at < len(work):
        x, y, s, level = work[at]
        at += 1
        # マスの中で、円の中心にいちばん近い点と、いちばん遠い角までの距離
        inside = False
        touch = False
        for a, b, r in shapes:
            nx = max(x, min(x + s, a)) - a
            ny = max(y, min(y + s, b)) - b
            fx = max(abs(x - a), abs(x + s - a))
            fy = max(abs(y - b), abs(y + s - b))
            if fx * fx + fy * fy <= r * r:
                inside = True
            if nx * nx + ny * ny < r * r:
                touch = True
        if inside:
            full += s * s
            cells += 1.0
        elif not touch:
            cells += 1.0
        elif level + 1 > deep:
            cells += 1.0
            full += s * s / 2
        else:
            for k in range(4):
                work.append([x + k % 2 * s / 2, y + k // 2 * s / 2, s / 2, level + 1])
    return [full, cells]
```

```typescript
function voxelize(shapes: number[][], deep: number): number[] {
  const work = [[0.0, 0.0, 8.0, 0.0]];
  let at = 0;
  let full = 0.0;
  let cells = 0.0;
  while (at < work.length) {
    const [x, y, s, level] = work[at];
    at++;
    // マスの中で、円の中心にいちばん近い点と、いちばん遠い角までの距離
    let inside = false;
    let touch = false;
    for (const [a, b, r] of shapes) {
      const nx = Math.max(x, Math.min(x + s, a)) - a;
      const ny = Math.max(y, Math.min(y + s, b)) - b;
      const fx = Math.max(Math.abs(x - a), Math.abs(x + s - a));
      const fy = Math.max(Math.abs(y - b), Math.abs(y + s - b));
      if (fx * fx + fy * fy <= r * r) {
        inside = true;
      }
      if (nx * nx + ny * ny < r * r) {
        touch = true;
      }
    }
    if (inside) {
      full += s * s;
      cells += 1.0;
    } else if (!touch) {
      cells += 1.0;
    } else if (level + 1 > deep) {
      cells += 1.0;
      full += s * s / 2;
    } else {
      for (let k = 0; k < 4; k++) {
        work.push([x + k % 2 * s / 2, y + Math.floor(k / 2) * s / 2, s / 2, level + 1]);
      }
    }
  }
  return [full, cells];
}
```

```cpp
#include <algorithm>
#include <cmath>
#include <vector>

std::vector<double> voxelize(const std::vector<std::vector<double>>& shapes, int deep) {
    std::vector<std::vector<double>> work = {std::vector<double>{0.0, 0.0, 8.0, 0.0}};
    int at = 0;
    double full = 0.0;
    double cells = 0.0;
    while (at < (int)work.size()) {
        std::vector<double> item = work[at];
        double x = item[0], y = item[1], s = item[2], level = item[3];
        at++;
        // マスの中で、円の中心にいちばん近い点と、いちばん遠い角までの距離
        bool inside = false;
        bool touch = false;
        for (const auto& item2 : shapes) {
            double a = item2[0], b = item2[1], r = item2[2];
            double nx = std::max(x, std::min(x + s, a)) - a;
            double ny = std::max(y, std::min(y + s, b)) - b;
            double fx = std::max(std::abs(x - a), std::abs(x + s - a));
            double fy = std::max(std::abs(y - b), std::abs(y + s - b));
            if (fx * fx + fy * fy <= r * r) {
                inside = true;
            }
            if (nx * nx + ny * ny < r * r) {
                touch = true;
            }
        }
        if (inside) {
            full += s * s;
            cells += 1.0;
        } else if (!touch) {
            cells += 1.0;
        } else if (level + 1 > deep) {
            cells += 1.0;
            full += s * s / 2;
        } else {
            for (int k = 0; k < 4; k++) {
                work.push_back(std::vector<double>{x + k % 2 * s / 2, y + k / 2 * s / 2, s / 2, level + 1});
            }
        }
    }
    return std::vector<double>{full, cells};
}
```

```rust
fn voxelize(shapes: &[Vec<f64>], deep: i32) -> Vec<f64> {
    let mut work: Vec<Vec<f64>> = vec![vec![0.0, 0.0, 8.0, 0.0]];
    let mut at: i32 = 0;
    let mut full: f64 = 0.0;
    let mut cells: f64 = 0.0;
    while at < work.len() as i32 {
        let (x, y, s, level) = (work[at as usize][0], work[at as usize][1], work[at as usize][2], work[at as usize][3]);
        at += 1;
        // マスの中で、円の中心にいちばん近い点と、いちばん遠い角までの距離
        let mut inside = false;
        let mut touch = false;
        for item in shapes {
            let (a, b, r) = (item[0], item[1], item[2]);
            let nx = x.max((x + s).min(a)) - a;
            let ny = y.max((y + s).min(b)) - b;
            let fx = (x - a).abs().max((x + s - a).abs());
            let fy = (y - b).abs().max((y + s - b).abs());
            if fx * fx + fy * fy <= r * r {
                inside = true;
            }
            if nx * nx + ny * ny < r * r {
                touch = true;
            }
        }
        if inside {
            full += s * s;
            cells += 1.0;
        } else if !touch {
            cells += 1.0;
        } else if level + 1.0 > deep as f64 {
            cells += 1.0;
            full += s * s / 2.0;
        } else {
            for k in 0..4 {
                work.push(vec![x + (k % 2) as f64 * s / 2.0, y + (k / 2) as f64 * s / 2.0, s / 2.0, level + 1.0]);
            }
        }
    }
    vec![full, cells]
}
```

```csharp
static List<double> Voxelize(List<List<double>> shapes, int deep)
{
    var work = new List<List<double>> { new List<double> { 0.0, 0.0, 8.0, 0.0 } };
    int at = 0;
    double full = 0.0;
    double cells = 0.0;
    while (at < work.Count)
    {
        var item = work[at];
        double x = item[0], y = item[1], s = item[2], level = item[3];
        at++;
        // マスの中で、円の中心にいちばん近い点と、いちばん遠い角までの距離
        bool inside = false;
        bool touch = false;
        foreach (var item2 in shapes)
        {
            double a = item2[0], b = item2[1], r = item2[2];
            double nx = Math.Max(x, Math.Min(x + s, a)) - a;
            double ny = Math.Max(y, Math.Min(y + s, b)) - b;
            double fx = Math.Max(Math.Abs(x - a), Math.Abs(x + s - a));
            double fy = Math.Max(Math.Abs(y - b), Math.Abs(y + s - b));
            if (fx * fx + fy * fy <= r * r)
            {
                inside = true;
            }
            if (nx * nx + ny * ny < r * r)
            {
                touch = true;
            }
        }
        if (inside)
        {
            full += s * s;
            cells += 1.0;
        }
        else if (!touch)
        {
            cells += 1.0;
        }
        else if (level + 1 > deep)
        {
            cells += 1.0;
            full += s * s / 2;
        }
        else
        {
            for (int k = 0; k < 4; k++)
            {
                work.Add(new List<double> { x + k % 2 * s / 2, y + k / 2 * s / 2, s / 2, level + 1 });
            }
        }
    }
    return new List<double> { full, cells };
}
```
