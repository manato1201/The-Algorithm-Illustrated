---
name: プレウィットフィルタ
category: コンピュータビジョン
subcategory: エッジ・特徴検出
complexity: O(画素数)
summary: となり合う 3 画素ずつの差を取り、明るさが急に変わる境目を見つける。
---

## 概要

物の輪郭は、明るさが急に変わる所にある。となりとの差を取ればよいが、1 画素だけの差ではノイズにも反応する。1970 年にプレウィットは、3 画素の平均どうしの差を取ることで、ノイズに強い簡単な輪郭検出を作った。

## 仕組み

1. 右の 3 画素の合計から、左の 3 画素の合計を引く(横の変化)
2. 下の 3 画素から、上の 3 画素を引く(縦の変化)
3. 2 つを合わせた大きさが、輪郭の強さ

## 特性・トレードオフ

- **計算量**: 1 画素に足し引き 12 回
- **仲間**: 真ん中を 2 倍にしたのがソーベルフィルタ

## 実装例

`prewitt([[1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1],[1,1,9,9,9,9,1,1],[1,1,9,9,9,9,1,1],[1,1,9,9,9,9,1,1],[1,1,9,9,9,9,1,1],[1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1]])` の結果は `[[0,0,0,0,0,0,0,0],[0,16,24,24,24,24,16,0],[0,24,32,24,24,32,24,0],[0,24,24,0,0,24,24,0],[0,24,24,0,0,24,24,0],[0,24,32,24,24,32,24,0],[0,16,24,24,24,…`(図と同じ入力)。

```python
def prewitt(img: list[list[int]]) -> list[list[int]]:
    h = len(img)
    w = len(img[0])
    out = [[0] * w for _ in range(h)]
    for y in range(1, h - 1):
        for x in range(1, w - 1):
            gx = 0
            gy = 0
            for k in range(-1, 2):
                gx += img[y + k][x + 1] - img[y + k][x - 1]
                gy += img[y + 1][x + k] - img[y - 1][x + k]
            out[y][x] = abs(gx) + abs(gy)
    return out
```

```typescript
function prewitt(img: number[][]): number[][] {
  const h = img.length;
  const w = img[0].length;
  const out = Array.from({ length: h }, () => Array<number>(w).fill(0));
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      let gx = 0;
      let gy = 0;
      for (let k = -1; k <= 1; k++) {
        gx += img[y + k][x + 1] - img[y + k][x - 1];
        gy += img[y + 1][x + k] - img[y - 1][x + k];
      }
      out[y][x] = Math.abs(gx) + Math.abs(gy);
    }
  }
  return out;
}
```

```cpp
#include <cmath>
#include <vector>

std::vector<std::vector<int>> prewitt(const std::vector<std::vector<int>>& img) {
    int h = (int)img.size();
    int w = (int)img[0].size();
    std::vector<std::vector<int>> out(h, std::vector<int>(w, 0));
    for (int y = 1; y < h - 1; y++) {
        for (int x = 1; x < w - 1; x++) {
            int gx = 0;
            int gy = 0;
            for (int k = -1; k <= 1; k++) {
                gx += img[y + k][x + 1] - img[y + k][x - 1];
                gy += img[y + 1][x + k] - img[y - 1][x + k];
            }
            out[y][x] = std::abs(gx) + std::abs(gy);
        }
    }
    return out;
}
```

```rust
fn prewitt(img: &[Vec<i32>]) -> Vec<Vec<i32>> {
    let h = img.len() as i32;
    let w = img[0].len() as i32;
    let mut out = vec![vec![0; w as usize]; h as usize];
    for y in 1..h - 1 {
        for x in 1..w - 1 {
            let mut gx: i32 = 0;
            let mut gy: i32 = 0;
            for k in -1..=1 {
                gx += img[(y + k) as usize][(x + 1) as usize] - img[(y + k) as usize][(x - 1) as usize];
                gy += img[(y + 1) as usize][(x + k) as usize] - img[(y - 1) as usize][(x + k) as usize];
            }
            out[y as usize][x as usize] = gx.abs() + gy.abs();
        }
    }
    out
}
```

```csharp
static List<List<int>> Prewitt(List<List<int>> img)
{
    int h = img.Count;
    int w = img[0].Count;
    List<List<int>> @out = Enumerable.Range(0, h).Select(_ => Enumerable.Repeat(0, w).ToList()).ToList();
    for (int y = 1; y < h - 1; y++)
    {
        for (int x = 1; x < w - 1; x++)
        {
            int gx = 0;
            int gy = 0;
            for (int k = -1; k <= 1; k++)
            {
                gx += img[y + k][x + 1] - img[y + k][x - 1];
                gy += img[y + 1][x + k] - img[y - 1][x + k];
            }
            @out[y][x] = Math.Abs(gx) + Math.Abs(gy);
        }
    }
    return @out;
}
```
