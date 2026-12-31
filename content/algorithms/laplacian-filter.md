---
name: ラプラシアンフィルタ
category: コンピュータビジョン
subcategory: エッジ・特徴検出
complexity: O(画素数)
summary: 上下左右の平均とのちがいを計算し、向きに関係なく輪郭と点を見つける。
---

## 概要

横と縦の差を別々に取ると、斜めの輪郭の強さが変わってしまう。「まわりの平均と、自分とのちがい」を計算すれば、どの向きの輪郭にも同じように反応する。輪郭をはさんで符号が入れ替わるので、境目の場所を細かく決められる。

## 仕組み

1. 上下左右の値を足し、自分の 4 倍を引く
2. 平らな所では 0、輪郭をはさんで + と − が並ぶ
3. 符号の変わり目が輪郭の位置

## 特性・トレードオフ

- **計算量**: 1 画素に 5 回の計算
- **弱点**: ノイズに弱いので、先にぼかしてから使うことが多い

## 実装例

`laplacian([[2,2,2,2,2,2,2],[2,2,2,8,2,2,2],[2,2,8,8,8,2,2],[2,8,8,8,8,8,2],[2,2,8,8,8,2,2],[2,2,2,8,2,2,2],[2,2,2,2,2,2,2]])` の結果は `[[0,0,0,0,0,0,0],[0,0,12,-18,12,0,0],[0,12,-12,0,-12,12,0],[0,-18,0,0,0,-18,0],[0,12,-12,0,-12,12,0],[0,0,12,-18,12,0,0],[0,0,0,0,0,0,0]]`(図と同じ入力)。

```python
def laplacian(img: list[list[int]]) -> list[list[int]]:
    h = len(img)
    w = len(img[0])
    out = [[0] * w for _ in range(h)]
    for y in range(1, h - 1):
        for x in range(1, w - 1):
            out[y][x] = img[y - 1][x] + img[y + 1][x] + img[y][x - 1] + img[y][x + 1] - 4 * img[y][x]
    return out
```

```typescript
function laplacian(img: number[][]): number[][] {
  const h = img.length;
  const w = img[0].length;
  const out = Array.from({ length: h }, () => Array<number>(w).fill(0));
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      out[y][x] = img[y - 1][x] + img[y + 1][x] + img[y][x - 1] + img[y][x + 1] - 4 * img[y][x];
    }
  }
  return out;
}
```

```cpp
#include <vector>

std::vector<std::vector<int>> laplacian(const std::vector<std::vector<int>>& img) {
    int h = (int)img.size();
    int w = (int)img[0].size();
    std::vector<std::vector<int>> out(h, std::vector<int>(w, 0));
    for (int y = 1; y < h - 1; y++) {
        for (int x = 1; x < w - 1; x++) {
            out[y][x] = img[y - 1][x] + img[y + 1][x] + img[y][x - 1] + img[y][x + 1] - 4 * img[y][x];
        }
    }
    return out;
}
```

```rust
fn laplacian(img: &[Vec<i32>]) -> Vec<Vec<i32>> {
    let h = img.len() as i32;
    let w = img[0].len() as i32;
    let mut out = vec![vec![0; w as usize]; h as usize];
    for y in 1..h - 1 {
        for x in 1..w - 1 {
            out[y as usize][x as usize] = img[(y - 1) as usize][x as usize] + img[(y + 1) as usize][x as usize] + img[y as usize][(x - 1) as usize] + img[y as usize][(x + 1) as usize] - 4 * img[y as usize][x as usize];
        }
    }
    out
}
```

```csharp
static List<List<int>> Laplacian(List<List<int>> img)
{
    int h = img.Count;
    int w = img[0].Count;
    List<List<int>> @out = Enumerable.Range(0, h).Select(_ => Enumerable.Repeat(0, w).ToList()).ToList();
    for (int y = 1; y < h - 1; y++)
    {
        for (int x = 1; x < w - 1; x++)
        {
            @out[y][x] = img[y - 1][x] + img[y + 1][x] + img[y][x - 1] + img[y][x + 1] - 4 * img[y][x];
        }
    }
    return @out;
}
```
