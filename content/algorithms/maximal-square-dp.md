---
name: いちばん大きな正方形
category: 動的計画法
subcategory: 数列・部分列
complexity: O(行 × 列)
summary: "1 だけでできた最大の正方形を、「左・上・左上の答えの最小 + 1」という 1 行の式だけで見つける。"
---

## 概要

マスの角と大きさを全部試すと、大きな図では時間が足りない。「このマスが右下の角になる正方形の大きさ」を覚えると、左・上・左上の 3 つの正方形が重なる所で、いちばん小さい物に 1 を足した大きさまで広げられる。基板の空き場所探しなどにも使える考え方。

## 仕組み

1. 1 のマスだけを見る
2. 左・上・左上の答えの、いちばん小さい数 + 1
3. 表の最大が、正方形の 1 辺

## 特性・トレードオフ

- **最小を取る理由**: 3 つのうち 1 つでも足りないと、欠けができる
- **おまけ**: 表の数を全部足すと、正方形の個数の合計になる

## 実装例

`maxSquare([[1,0,1,1,1],[1,1,1,1,1],[0,1,1,1,1],[1,1,1,1,0]])` の結果は `3`(図と同じ入力)。

```python
def max_square(a: list[list[int]]) -> int:
    h = len(a)
    w = len(a[0])
    size = [[0] * w for _ in range(h)]
    best = 0
    for y in range(h):
        for x in range(w):
            if a[y][x] == 0:
                continue
            size[y][x] = 1
            if y > 0 and x > 0:
                size[y][x] = min(size[y - 1][x - 1], min(size[y - 1][x], size[y][x - 1])) + 1
            if size[y][x] > best:
                best = size[y][x]
    return best
```

```typescript
function maxSquare(a: number[][]): number {
  const h = a.length;
  const w = a[0].length;
  const size = Array.from({ length: h }, () => Array<number>(w).fill(0));
  let best = 0;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (a[y][x] === 0) {
        continue;
      }
      size[y][x] = 1;
      if (y > 0 && x > 0) {
        size[y][x] = Math.min(size[y - 1][x - 1], Math.min(size[y - 1][x], size[y][x - 1])) + 1;
      }
      if (size[y][x] > best) {
        best = size[y][x];
      }
    }
  }
  return best;
}
```

```cpp
#include <algorithm>
#include <vector>

int maxSquare(const std::vector<std::vector<int>>& a) {
    int h = (int)a.size();
    int w = (int)a[0].size();
    std::vector<std::vector<int>> size(h, std::vector<int>(w, 0));
    int best = 0;
    for (int y = 0; y < h; y++) {
        for (int x = 0; x < w; x++) {
            if (a[y][x] == 0) {
                continue;
            }
            size[y][x] = 1;
            if (y > 0 && x > 0) {
                size[y][x] = std::min(size[y - 1][x - 1], std::min(size[y - 1][x], size[y][x - 1])) + 1;
            }
            if (size[y][x] > best) {
                best = size[y][x];
            }
        }
    }
    return best;
}
```

```rust
fn max_square(a: &[Vec<i32>]) -> i32 {
    let h = a.len() as i32;
    let w = a[0].len() as i32;
    let mut size = vec![vec![0; w as usize]; h as usize];
    let mut best: i32 = 0;
    for y in 0..h {
        for x in 0..w {
            if a[y as usize][x as usize] == 0 {
                continue;
            }
            size[y as usize][x as usize] = 1;
            if y > 0 && x > 0 {
                size[y as usize][x as usize] = size[(y - 1) as usize][(x - 1) as usize].min(size[(y - 1) as usize][x as usize].min(size[y as usize][(x - 1) as usize])) + 1;
            }
            if size[y as usize][x as usize] > best {
                best = size[y as usize][x as usize];
            }
        }
    }
    best
}
```

```csharp
static int MaxSquare(List<List<int>> a)
{
    int h = a.Count;
    int w = a[0].Count;
    List<List<int>> size = Enumerable.Range(0, h).Select(_ => Enumerable.Repeat(0, w).ToList()).ToList();
    int best = 0;
    for (int y = 0; y < h; y++)
    {
        for (int x = 0; x < w; x++)
        {
            if (a[y][x] == 0)
            {
                continue;
            }
            size[y][x] = 1;
            if (y > 0 && x > 0)
            {
                size[y][x] = Math.Min(size[y - 1][x - 1], Math.Min(size[y - 1][x], size[y][x - 1])) + 1;
            }
            if (size[y][x] > best)
            {
                best = size[y][x];
            }
        }
    }
    return best;
}
```
