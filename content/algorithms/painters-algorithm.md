---
name: 画家のアルゴリズム
category: CG・3Dレンダリング
subcategory: 可視性・最適化
complexity: O(n log n)
summary: 遠い面から順に塗り、近い面を上に重ねることで、隠れた所を自然に消す。
---

## 概要

風景画を描く人は、空、山、木の順に塗り重ねる。奥行きの表を持てなかった 1970 年代の計算機でも、並べ替えて塗るだけなら動いた。3 枚の面が互いに少しずつ重なり合うと順番が決められない弱点があり、いまは透き通った物を描くときに主に使われている。

## 仕組み

1. 面を、遠い順に並べる
2. 順に塗り、前の色の上に重ねる
3. 最後に残った色が、見える面

## 特性・トレードオフ

- **弱点**: 三すくみに重なる面や、突き抜けた面
- **むだ**: 隠れる所も塗るので、重なりが多いと遅い

## 実装例

`painter([[1,1,5,5,8],[3,0,8,4,3],[4,3,9,7,5],[0,4,3,7,2]],8,10)` の結果は `[[0,0,0,2,2,2,2,2,0,0],[0,1,1,2,2,2,2,2,0,0],[0,1,1,2,2,2,2,2,0,0],[0,1,1,2,2,2,2,2,3,0],[4,4,4,1,3,3,3,3,3,0],[4,4,4,0,3,3,3,3,3,0],[4,4,4,0,3,3,3,3,…`(図と同じ入力)。

```python
def painter(rects: list[list[int]], h: int, w: int) -> list[list[int]]:
    img = [[0] * w for _ in range(h)]
    order = list(range(len(rects)))
    order.sort(key=lambda i: -rects[i][4])
    for i in order:
        x1, y1, x2, y2, depth = rects[i]
        hidden = 0
        for y in range(y1, y2):
            for x in range(x1, x2):
                if img[y][x] > 0:
                    hidden += 1
                if depth > 0:
                    img[y][x] = i + 1
    return img
```

```typescript
function painter(rects: number[][], h: number, w: number): number[][] {
  const img = Array.from({ length: h }, () => Array<number>(w).fill(0));
  const order = Array.from({ length: rects.length }, (_, i) => i);
  order.sort((x, y) => -rects[x][4] - -rects[y][4]);
  for (const i of order) {
    const [x1, y1, x2, y2, depth] = rects[i];
    let hidden = 0;
    for (let y = y1; y < y2; y++) {
      for (let x = x1; x < x2; x++) {
        if (img[y][x] > 0) {
          hidden++;
        }
        if (depth > 0) {
          img[y][x] = i + 1;
        }
      }
    }
  }
  return img;
}
```

```cpp
#include <algorithm>
#include <numeric>
#include <vector>

// 0, 1, …, n-1
std::vector<int> range(int n) {
    std::vector<int> v(n);
    std::iota(v.begin(), v.end(), 0);
    return v;
}

std::vector<std::vector<int>> painter(const std::vector<std::vector<int>>& rects, int h, int w) {
    std::vector<std::vector<int>> img(h, std::vector<int>(w, 0));
    std::vector<int> order = range((int)rects.size());
    std::stable_sort(order.begin(), order.end(), [&](const auto& x, const auto& y) { return -rects[x][4] < -rects[y][4]; });
    for (int i : order) {
        std::vector<int> item = rects[i];
        int x1 = item[0], y1_ = item[1], x2 = item[2], y2 = item[3], depth = item[4];
        int hidden = 0;
        for (int y = y1_; y < y2; y++) {
            for (int x = x1; x < x2; x++) {
                if (img[y][x] > 0) {
                    hidden++;
                }
                if (depth > 0) {
                    img[y][x] = i + 1;
                }
            }
        }
    }
    return img;
}
```

```rust
fn painter(rects: &[Vec<i32>], h: i32, w: i32) -> Vec<Vec<i32>> {
    let mut img = vec![vec![0; w as usize]; h as usize];
    let mut order = (0..rects.len() as i32).collect::<Vec<i32>>();
    order.sort_by_key(|&i| -rects[i as usize][4]);
    for &i in &order {
        let (x1, y1, x2, y2, depth) = (rects[i as usize][0], rects[i as usize][1], rects[i as usize][2], rects[i as usize][3], rects[i as usize][4]);
        let mut hidden: i32 = 0;
        for y in y1..y2 {
            for x in x1..x2 {
                if img[y as usize][x as usize] > 0 {
                    hidden += 1;
                }
                if depth > 0 {
                    img[y as usize][x as usize] = i + 1;
                }
            }
        }
    }
    img
}
```

```csharp
static List<List<int>> Painter(List<List<int>> rects, int h, int w)
{
    List<List<int>> img = Enumerable.Range(0, h).Select(_ => Enumerable.Repeat(0, w).ToList()).ToList();
    List<int> order = Enumerable.Range(0, rects.Count).ToList();
    order = order.OrderBy(i => -rects[i][4]).ToList();
    foreach (int i in order)
    {
        var item = rects[i];
        int x1 = item[0], y1 = item[1], x2 = item[2], y2 = item[3], depth = item[4];
        int hidden = 0;
        for (int y = y1; y < y2; y++)
        {
            for (int x = x1; x < x2; x++)
            {
                if (img[y][x] > 0)
                {
                    hidden++;
                }
                if (depth > 0)
                {
                    img[y][x] = i + 1;
                }
            }
        }
    }
    return img;
}
```
