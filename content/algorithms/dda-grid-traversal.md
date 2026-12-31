---
name: 格子をたどる光線(DDA)
category: CG・3Dレンダリング
subcategory: 可視性・最適化
complexity: O(通るマスの数)
summary: 次の縦線と横線のどちらに早くぶつかるかだけを比べ、光線の通るマスを 1 つも飛ばさずにたどる。
---

## 概要

少しずつ進んで調べると、マスの角をかすめる所を見落とす。1987 年、アマナティデスとウーは、足し算と大小の比較だけで、通るマスを順番通りに全部たどる短い方法を示した。四角い箱でできた世界を描くゲームや、光線の計算を速くする格子で、いまもそのまま使われている。

## 仕組み

1. 次の縦線・横線までの光線の長さを求める
2. 短い方へ 1 マス進み、その分の長さを足す
3. 壁に着くか、外へ出るまでくり返す

## 特性・トレードオフ

- **計算量**: 1 マスに足し算と比較が 1 回ずつ
- **長所**: 角をかすめるマスも見落とさない

## 実装例

`gridRay([1.3,0.6],[0.8,0.6],[[8,6],[3,4],[5,1]],10,8)` の結果は `[[1,0],[1,1],[2,1],[3,1],[3,2],[4,2],[4,3],[5,3],[5,4],[6,4],[7,4],[7,5],[8,5],[8,6]]`(図と同じ入力)。

```python
import math

def grid_ray(start: list[float], dir: list[float], walls: list[list[int]], w: int, h: int) -> list[list[int]]:
    x = math.floor(start[0])
    y = math.floor(start[1])
    dx = 1 / dir[0]
    dy = 1 / dir[1]
    tx = (x + 1 - start[0]) * dx
    ty = (y + 1 - start[1]) * dy
    out = [[x, y]]
    hit = False
    while x < w and y < h and not hit:
        if tx < ty:
            x += 1
            tx += dx
        else:
            y += 1
            ty += dy
        if x >= w or y >= h:
            break
        out.append([x, y])
        for c in walls:
            if c[0] == x and c[1] == y:
                hit = True
    return out
```

```typescript
function gridRay(start: number[], dir: number[], walls: number[][], w: number, h: number): number[][] {
  let x = Math.floor(start[0]);
  let y = Math.floor(start[1]);
  const dx = 1 / dir[0];
  const dy = 1 / dir[1];
  let tx = (x + 1 - start[0]) * dx;
  let ty = (y + 1 - start[1]) * dy;
  const out = [[x, y]];
  let hit = false;
  while (x < w && y < h && !hit) {
    if (tx < ty) {
      x++;
      tx += dx;
    } else {
      y++;
      ty += dy;
    }
    if (x >= w || y >= h) {
      break;
    }
    out.push([x, y]);
    for (const c of walls) {
      if (c[0] === x && c[1] === y) {
        hit = true;
      }
    }
  }
  return out;
}
```

```cpp
#include <cmath>
#include <vector>

std::vector<std::vector<int>> gridRay(const std::vector<double>& start, const std::vector<double>& dir, const std::vector<std::vector<int>>& walls, int w, int h) {
    int x = (int)std::floor(start[0]);
    int y = (int)std::floor(start[1]);
    double dx = 1 / dir[0];
    double dy = 1 / dir[1];
    double tx = (x + 1 - start[0]) * dx;
    double ty = (y + 1 - start[1]) * dy;
    std::vector<std::vector<int>> out = {std::vector<int>{x, y}};
    bool hit = false;
    while (x < w && y < h && !hit) {
        if (tx < ty) {
            x++;
            tx += dx;
        } else {
            y++;
            ty += dy;
        }
        if (x >= w || y >= h) {
            break;
        }
        out.push_back(std::vector<int>{x, y});
        for (const std::vector<int>& c : walls) {
            if (c[0] == x && c[1] == y) {
                hit = true;
            }
        }
    }
    return out;
}
```

```rust
fn grid_ray(start: &[f64], dir: &[f64], walls: &[Vec<i32>], w: i32, h: i32) -> Vec<Vec<i32>> {
    let mut x = start[0].floor() as i32;
    let mut y = start[1].floor() as i32;
    let dx = 1.0 / dir[0];
    let dy = 1.0 / dir[1];
    let mut tx = ((x + 1) as f64 - start[0]) * dx;
    let mut ty = ((y + 1) as f64 - start[1]) * dy;
    let mut out = vec![vec![x, y]];
    let mut hit = false;
    while x < w && y < h && !hit {
        if tx < ty {
            x += 1;
            tx += dx;
        } else {
            y += 1;
            ty += dy;
        }
        if x >= w || y >= h {
            break;
        }
        out.push(vec![x, y]);
        for c in walls {
            if c[0] == x && c[1] == y {
                hit = true;
            }
        }
    }
    out
}
```

```csharp
static List<List<int>> GridRay(List<double> start, List<double> dir, List<List<int>> walls, int w, int h)
{
    int x = (int)Math.Floor(start[0]);
    int y = (int)Math.Floor(start[1]);
    double dx = 1 / dir[0];
    double dy = 1 / dir[1];
    double tx = (x + 1 - start[0]) * dx;
    double ty = (y + 1 - start[1]) * dy;
    var @out = new List<List<int>> { new List<int> { x, y } };
    bool hit = false;
    while (x < w && y < h && !hit)
    {
        if (tx < ty)
        {
            x++;
            tx += dx;
        }
        else
        {
            y++;
            ty += dy;
        }
        if (x >= w || y >= h)
        {
            break;
        }
        @out.Add(new List<int> { x, y });
        foreach (List<int> c in walls)
        {
            if (c[0] == x && c[1] == y)
            {
                hit = true;
            }
        }
    }
    return @out;
}
```
