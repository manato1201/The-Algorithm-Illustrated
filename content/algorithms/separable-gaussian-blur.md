---
name: 分離型ガウスぼかし
category: コンピュータビジョン
subcategory: 画像変換
complexity: O(画素数 × 幅)
summary: "2 次元のぼかしを、横だけのぼかしと縦だけのぼかしに分けて、計算を大きく減らす。"
---

## 概要

釣りがね形のぼかしは自然で美しいが、21×21 のぼかしなら 1 画素に 441 回も掛け算がいる。釣りがね形は「横の形 × 縦の形」に分けられるので、横に 21 回、縦に 21 回で同じ結果になる。画面のぼかし効果の基本になっている。

## 仕組み

1. 1 次元の重みを用意する(1, 2, 1 など)
2. まず、行ごとに横だけぼかす
3. その結果を、列ごとに縦だけぼかす

## 特性・トレードオフ

- **計算量**: 幅 k なら、k² 回が 2k 回に減る
- **条件**: 分けられる形のフィルタだけ。円の形のぼかしは分けられない

## 実装例

`separableBlur([[0,0,0,0,0,0,0],[0,0,0,0,0,0,0],[0,0,0,0,0,0,0],[0,0,0,16,0,0,0],[0,0,0,0,0,0,0],[0,0,0,0,0,16,0],[0,0,0,0,0,0,0]])` の結果は `[[0,0,0,0,0,0,0],[0,0,0,0,0,0,0],[0,0,1,2,1,0,0],[0,0,2,4,2,0,0],[0,0,1,2,2,2,1],[0,0,0,0,2,4,2],[0,0,0,0,1,2,1]]`(図と同じ入力)。

```python
def separable_blur(img: list[list[int]]) -> list[list[float]]:
    h = len(img)
    w = len(img[0])
    weight = [1, 2, 1]
    mid = [[0.0] * w for _ in range(h)]
    out = [[0.0] * w for _ in range(h)]
    for y in range(h):
        for x in range(w):
            for k in range(3):
                u = min(w - 1, max(0, x + k - 1))
                mid[y][x] += weight[k] * img[y][u] / 4
    for x in range(w):
        for y in range(h):
            for k in range(3):
                v = min(h - 1, max(0, y + k - 1))
                out[y][x] += weight[k] * mid[v][x] / 4
    return out
```

```typescript
function separableBlur(img: number[][]): number[][] {
  const h = img.length;
  const w = img[0].length;
  const weight = [1, 2, 1];
  const mid = Array.from({ length: h }, () => Array<number>(w).fill(0.0));
  const out = Array.from({ length: h }, () => Array<number>(w).fill(0.0));
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      for (let k = 0; k < 3; k++) {
        const u = Math.min(w - 1, Math.max(0, x + k - 1));
        mid[y][x] += weight[k] * img[y][u] / 4;
      }
    }
  }
  for (let x = 0; x < w; x++) {
    for (let y = 0; y < h; y++) {
      for (let k = 0; k < 3; k++) {
        const v = Math.min(h - 1, Math.max(0, y + k - 1));
        out[y][x] += weight[k] * mid[v][x] / 4;
      }
    }
  }
  return out;
}
```

```cpp
#include <algorithm>
#include <vector>

std::vector<std::vector<double>> separableBlur(const std::vector<std::vector<int>>& img) {
    int h = (int)img.size();
    int w = (int)img[0].size();
    std::vector<int> weight = {1, 2, 1};
    std::vector<std::vector<double>> mid(h, std::vector<double>(w, 0.0));
    std::vector<std::vector<double>> out(h, std::vector<double>(w, 0.0));
    for (int y = 0; y < h; y++) {
        for (int x = 0; x < w; x++) {
            for (int k = 0; k < 3; k++) {
                int u = std::min(w - 1, std::max(0, x + k - 1));
                mid[y][x] += weight[k] * img[y][u] / 4.0;
            }
        }
    }
    for (int x = 0; x < w; x++) {
        for (int y = 0; y < h; y++) {
            for (int k = 0; k < 3; k++) {
                int v = std::min(h - 1, std::max(0, y + k - 1));
                out[y][x] += weight[k] * mid[v][x] / 4;
            }
        }
    }
    return out;
}
```

```rust
fn separable_blur(img: &[Vec<i32>]) -> Vec<Vec<f64>> {
    let h = img.len() as i32;
    let w = img[0].len() as i32;
    let weight = vec![1, 2, 1];
    let mut mid = vec![vec![0.0_f64; w as usize]; h as usize];
    let mut out = vec![vec![0.0_f64; w as usize]; h as usize];
    for y in 0..h {
        for x in 0..w {
            for k in 0..3 {
                let u = (w - 1).min(0_i32.max(x + k - 1));
                mid[y as usize][x as usize] += (weight[k as usize] * img[y as usize][u as usize]) as f64 / 4.0;
            }
        }
    }
    for x in 0..w {
        for y in 0..h {
            for k in 0..3 {
                let v = (h - 1).min(0_i32.max(y + k - 1));
                out[y as usize][x as usize] += weight[k as usize] as f64 * mid[v as usize][x as usize] / 4.0;
            }
        }
    }
    out
}
```

```csharp
static List<List<double>> SeparableBlur(List<List<int>> img)
{
    int h = img.Count;
    int w = img[0].Count;
    var weight = new List<int> { 1, 2, 1 };
    List<List<double>> mid = Enumerable.Range(0, h).Select(_ => Enumerable.Repeat(0.0, w).ToList()).ToList();
    List<List<double>> @out = Enumerable.Range(0, h).Select(_ => Enumerable.Repeat(0.0, w).ToList()).ToList();
    for (int y = 0; y < h; y++)
    {
        for (int x = 0; x < w; x++)
        {
            for (int k = 0; k < 3; k++)
            {
                int u = Math.Min(w - 1, Math.Max(0, x + k - 1));
                mid[y][x] += weight[k] * img[y][u] / 4.0;
            }
        }
    }
    for (int x = 0; x < w; x++)
    {
        for (int y = 0; y < h; y++)
        {
            for (int k = 0; k < 3; k++)
            {
                int v = Math.Min(h - 1, Math.Max(0, y + k - 1));
                @out[y][x] += weight[k] * mid[v][x] / 4;
            }
        }
    }
    return @out;
}
```
