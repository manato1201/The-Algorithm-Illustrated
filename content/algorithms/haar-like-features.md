---
name: ハール風特徴
category: コンピュータビジョン
subcategory: エッジ・特徴検出
complexity: "1 つが O(1)"
summary: 白と黒の長方形の合計の差だけで、「目のあたりは暗い」といった特徴を一瞬で計算する。
---

## 概要

2001 年、ヴィオラとジョーンズは、ふつうのパソコンで動画の中の顔をその場で見つけてみせた。長方形の合計の差という、とても粗い特徴を使い、積分画像で大きさに関係なく数回の足し引きで計算する。カメラの顔検出が、これで身近になった。

## 仕組み

1. 左上からの合計を並べた「積分画像」を作る
2. 長方形の合計を、4 すみの足し引きで求める
3. 明るい部分と暗い部分の差を、特徴の値にする

## 特性・トレードオフ

- **計算量**: 積分画像を作った後は、大きさによらず一定
- **組み合わせ**: たくさんの特徴を、アダブーストで選んで使う

## 実装例

`haarFeature([[8,8,8,8,8,8,8],[8,7,8,8,8,7,8],[8,2,1,7,1,2,8],[8,7,8,7,8,8,8],[8,8,8,6,8,8,8],[8,8,3,3,3,8,8],[8,8,8,8,8,8,8]])` の結果は `1`(図と同じ入力)。

```python
def haar_feature(img: list[list[int]]) -> int:
    h = len(img)
    w = len(img[0])
    s = [[0] * (w + 1) for _ in range(h + 1)]
    for y in range(h):
        for x in range(w):
            s[y + 1][x + 1] = img[y][x] + s[y][x + 1] + s[y + 1][x] - s[y][x]
    best = 0
    top = -10**9
    y = 0
    while y + 2 <= h:
        # 上の 1 行(明るいはず)と、下の 1 行(目は暗いはず)を比べる
        light = s[y + 1][w - 1] - s[y][w - 1] - s[y + 1][1] + s[y][1]
        dark = s[y + 2][w - 1] - s[y + 1][w - 1] - s[y + 2][1] + s[y + 1][1]
        if light - dark > top:
            top = light - dark
            best = y
        y += 1
    return best
```

```typescript
function haarFeature(img: number[][]): number {
  const h = img.length;
  const w = img[0].length;
  const s = Array.from({ length: h + 1 }, () => Array<number>(w + 1).fill(0));
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      s[y + 1][x + 1] = img[y][x] + s[y][x + 1] + s[y + 1][x] - s[y][x];
    }
  }
  let best = 0;
  let top = -1e9;
  for (let y = 0; y + 2 <= h; y++) {
    // 上の 1 行(明るいはず)と、下の 1 行(目は暗いはず)を比べる
    const light = s[y + 1][w - 1] - s[y][w - 1] - s[y + 1][1] + s[y][1];
    const dark = s[y + 2][w - 1] - s[y + 1][w - 1] - s[y + 2][1] + s[y + 1][1];
    if (light - dark > top) {
      top = light - dark;
      best = y;
    }
  }
  return best;
}
```

```cpp
#include <vector>

int haarFeature(const std::vector<std::vector<int>>& img) {
    int h = (int)img.size();
    int w = (int)img[0].size();
    std::vector<std::vector<int>> s(h + 1, std::vector<int>(w + 1, 0));
    for (int y = 0; y < h; y++) {
        for (int x = 0; x < w; x++) {
            s[y + 1][x + 1] = img[y][x] + s[y][x + 1] + s[y + 1][x] - s[y][x];
        }
    }
    int best = 0;
    int top = -1000000000;
    for (int y = 0; y + 2 <= h; y++) {
        // 上の 1 行(明るいはず)と、下の 1 行(目は暗いはず)を比べる
        int light = s[y + 1][w - 1] - s[y][w - 1] - s[y + 1][1] + s[y][1];
        int dark = s[y + 2][w - 1] - s[y + 1][w - 1] - s[y + 2][1] + s[y + 1][1];
        if (light - dark > top) {
            top = light - dark;
            best = y;
        }
    }
    return best;
}
```

```rust
fn haar_feature(img: &[Vec<i32>]) -> i32 {
    let h = img.len() as i32;
    let w = img[0].len() as i32;
    let mut s = vec![vec![0; (w + 1) as usize]; (h + 1) as usize];
    for y in 0..h {
        for x in 0..w {
            s[(y + 1) as usize][(x + 1) as usize] = img[y as usize][x as usize] + s[y as usize][(x + 1) as usize] + s[(y + 1) as usize][x as usize] - s[y as usize][x as usize];
        }
    }
    let mut best: i32 = 0;
    let mut top = -1_000_000_000;
    let mut y: i32 = 0;
    while y + 2 <= h {
        // 上の 1 行(明るいはず)と、下の 1 行(目は暗いはず)を比べる
        let light = s[(y + 1) as usize][(w - 1) as usize] - s[y as usize][(w - 1) as usize] - s[(y + 1) as usize][1] + s[y as usize][1];
        let dark = s[(y + 2) as usize][(w - 1) as usize] - s[(y + 1) as usize][(w - 1) as usize] - s[(y + 2) as usize][1] + s[(y + 1) as usize][1];
        if light - dark > top {
            top = light - dark;
            best = y;
        }
        y += 1;
    }
    best
}
```

```csharp
static int HaarFeature(List<List<int>> img)
{
    int h = img.Count;
    int w = img[0].Count;
    List<List<int>> s = Enumerable.Range(0, h + 1).Select(_ => Enumerable.Repeat(0, w + 1).ToList()).ToList();
    for (int y = 0; y < h; y++)
    {
        for (int x = 0; x < w; x++)
        {
            s[y + 1][x + 1] = img[y][x] + s[y][x + 1] + s[y + 1][x] - s[y][x];
        }
    }
    int best = 0;
    int top = -1_000_000_000;
    for (int y = 0; y + 2 <= h; y++)
    {
        // 上の 1 行(明るいはず)と、下の 1 行(目は暗いはず)を比べる
        int light = s[y + 1][w - 1] - s[y][w - 1] - s[y + 1][1] + s[y][1];
        int dark = s[y + 2][w - 1] - s[y + 1][w - 1] - s[y + 2][1] + s[y + 1][1];
        if (light - dark > top)
        {
            top = light - dark;
            best = y;
        }
    }
    return best;
}
```
