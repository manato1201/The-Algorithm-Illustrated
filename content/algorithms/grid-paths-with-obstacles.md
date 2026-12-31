---
name: 障害物のあるマス目の道の数
category: 動的計画法
subcategory: 数列・部分列
complexity: O(行 × 列)
summary: 右か下へだけ進むとき、通れないマスをよけて角から角まで行く道が何通りあるかを、上と左の数を足すだけで求める。
---

## 概要

マス目の道順を 1 本ずつ書き出すと、10 × 10 でも何万本にもなる。だが「このマスへ来るには、上か左から来るしかない」と気づけば、足し算 1 回で済む。障害物がなければ組み合わせの式 1 つで出るが、よける所があると、この数え方が強い。

## 仕組み

1. 出発のマスを 1 通りとする
2. 通れないマスは 0 通り
3. ほかのマスは、上の数 + 左の数

## 特性・トレードオフ

- **省メモリー**: 1 行分だけ覚えればよい
- **広げると**: 斜めの移動や、通るときの費用にも同じ形で使える

## 実装例

`gridPaths([[0,0,0,0,0],[0,0,1,0,0],[0,0,0,0,1],[1,0,0,0,0]])` の結果は `10`(図と同じ入力)。

```python
def grid_paths(wall: list[list[int]]) -> int:
    h = len(wall)
    w = len(wall[0])
    ways = [[0] * w for _ in range(h)]
    for y in range(h):
        for x in range(w):
            if wall[y][x] == 1:
                continue
            if y == 0 and x == 0:
                ways[y][x] = 1
            if y > 0:
                ways[y][x] += ways[y - 1][x]
            if x > 0:
                ways[y][x] += ways[y][x - 1]
    return ways[h - 1][w - 1]
```

```typescript
function gridPaths(wall: number[][]): number {
  const h = wall.length;
  const w = wall[0].length;
  const ways = Array.from({ length: h }, () => Array<number>(w).fill(0));
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (wall[y][x] === 1) {
        continue;
      }
      if (y === 0 && x === 0) {
        ways[y][x] = 1;
      }
      if (y > 0) {
        ways[y][x] += ways[y - 1][x];
      }
      if (x > 0) {
        ways[y][x] += ways[y][x - 1];
      }
    }
  }
  return ways[h - 1][w - 1];
}
```

```cpp
#include <vector>

int gridPaths(const std::vector<std::vector<int>>& wall) {
    int h = (int)wall.size();
    int w = (int)wall[0].size();
    std::vector<std::vector<int>> ways(h, std::vector<int>(w, 0));
    for (int y = 0; y < h; y++) {
        for (int x = 0; x < w; x++) {
            if (wall[y][x] == 1) {
                continue;
            }
            if (y == 0 && x == 0) {
                ways[y][x] = 1;
            }
            if (y > 0) {
                ways[y][x] += ways[y - 1][x];
            }
            if (x > 0) {
                ways[y][x] += ways[y][x - 1];
            }
        }
    }
    return ways[h - 1][w - 1];
}
```

```rust
fn grid_paths(wall: &[Vec<i32>]) -> i32 {
    let h = wall.len() as i32;
    let w = wall[0].len() as i32;
    let mut ways = vec![vec![0; w as usize]; h as usize];
    for y in 0..h {
        for x in 0..w {
            if wall[y as usize][x as usize] == 1 {
                continue;
            }
            if y == 0 && x == 0 {
                ways[y as usize][x as usize] = 1;
            }
            if y > 0 {
                ways[y as usize][x as usize] += ways[(y - 1) as usize][x as usize];
            }
            if x > 0 {
                ways[y as usize][x as usize] += ways[y as usize][(x - 1) as usize];
            }
        }
    }
    ways[(h - 1) as usize][(w - 1) as usize]
}
```

```csharp
static int GridPaths(List<List<int>> wall)
{
    int h = wall.Count;
    int w = wall[0].Count;
    List<List<int>> ways = Enumerable.Range(0, h).Select(_ => Enumerable.Repeat(0, w).ToList()).ToList();
    for (int y = 0; y < h; y++)
    {
        for (int x = 0; x < w; x++)
        {
            if (wall[y][x] == 1)
            {
                continue;
            }
            if (y == 0 && x == 0)
            {
                ways[y][x] = 1;
            }
            if (y > 0)
            {
                ways[y][x] += ways[y - 1][x];
            }
            if (x > 0)
            {
                ways[y][x] += ways[y][x - 1];
            }
        }
    }
    return ways[h - 1][w - 1];
}
```
