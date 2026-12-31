---
name: 棚詰めによるテクスチャアトラス
category: CG・3Dレンダリング
subcategory: 可視性・最適化
complexity: O(n log n)
summary: 小さな絵を高い順に並べ、棚に左から並べていっぱいになったら次の棚を作り、1 枚の大きな絵にまとめる。
---

## 概要

絵を切り替えるたびに、描画の回路は少し止まる。文字や小さな絵を 1 枚にまとめておけば、切り替えずに何百個も描ける。高い順に並べてから詰めると、棚の上のすき間が小さくなる。1980 年に、必要な高さが最適の 1.7 倍と少しに収まることが証明された。

## 仕組み

1. 絵を、高い順に並べる
2. いまの棚の右に入れば置く
3. 入らなければ、上に新しい棚を作る

## 特性・トレードオフ

- **むだ**: 棚の上にすき間が残る
- **よりよく詰めるには**: 空いた四角を覚える方法、輪郭を覚える方法

## 実装例

`shelfPack([[3,2],[2,4],[4,3],[2,2],[3,4],[1,3],[5,2],[2,1],[3,3]],10)` の結果は `[9,66]`(図と同じ入力)。

```python
def shelf_pack(size: list[list[int]], width: int) -> list[int]:
    order = list(range(len(size)))
    order.sort(key=lambda i: -size[i][1])
    x = 0
    y = 0
    high = 0
    used = 0
    for i in order:
        w, h = size[i]
        wrap = x + w > width
        if wrap:
            x = 0
            y += high
            high = 0
        x += w
        high = max(high, h)
        used += w * h
    return [y + high, used]
```

```typescript
function shelfPack(size: number[][], width: number): number[] {
  const order = Array.from({ length: size.length }, (_, i) => i);
  order.sort((x, y) => -size[x][1] - -size[y][1]);
  let x = 0;
  let y = 0;
  let high = 0;
  let used = 0;
  for (const i of order) {
    const [w, h] = size[i];
    const wrap = x + w > width;
    if (wrap) {
      x = 0;
      y += high;
      high = 0;
    }
    x += w;
    high = Math.max(high, h);
    used += w * h;
  }
  return [y + high, used];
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

std::vector<int> shelfPack(const std::vector<std::vector<int>>& size, int width) {
    std::vector<int> order = range((int)size.size());
    std::stable_sort(order.begin(), order.end(), [&](const auto& x, const auto& y) { return -size[x][1] < -size[y][1]; });
    int x = 0;
    int y = 0;
    int high = 0;
    int used = 0;
    for (int i : order) {
        std::vector<int> item = size[i];
        int w = item[0], h = item[1];
        bool wrap = x + w > width;
        if (wrap) {
            x = 0;
            y += high;
            high = 0;
        }
        x += w;
        high = std::max(high, h);
        used += w * h;
    }
    return std::vector<int>{y + high, used};
}
```

```rust
fn shelf_pack(size: &[Vec<i32>], width: i32) -> Vec<i32> {
    let mut order = (0..size.len() as i32).collect::<Vec<i32>>();
    order.sort_by_key(|&i| -size[i as usize][1]);
    let mut x: i32 = 0;
    let mut y: i32 = 0;
    let mut high: i32 = 0;
    let mut used: i32 = 0;
    for &i in &order {
        let (w, h) = (size[i as usize][0], size[i as usize][1]);
        let wrap = x + w > width;
        if wrap {
            x = 0;
            y += high;
            high = 0;
        }
        x += w;
        high = high.max(h);
        used += w * h;
    }
    vec![y + high, used]
}
```

```csharp
static List<int> ShelfPack(List<List<int>> size, int width)
{
    List<int> order = Enumerable.Range(0, size.Count).ToList();
    order = order.OrderBy(i => -size[i][1]).ToList();
    int x = 0;
    int y = 0;
    int high = 0;
    int used = 0;
    foreach (int i in order)
    {
        var item = size[i];
        int w = item[0], h = item[1];
        bool wrap = x + w > width;
        if (wrap)
        {
            x = 0;
            y += high;
            high = 0;
        }
        x += w;
        high = Math.Max(high, h);
        used += w * h;
    }
    return new List<int> { y + high, used };
}
```
