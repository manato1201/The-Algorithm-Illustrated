---
name: 収縮と膨張
category: コンピュータビジョン
subcategory: 画像変換
complexity: O(画素数 × 型の大きさ)
summary: 白い部分を 1 枚はがす「収縮」と、1 枚ふくらませる「膨張」。形を整える基本の操作。
---

## 概要

白黒の画像では、小さなごみを消したり、切れた線をつないだりしたい。1964 年、マトロンとセラは、鉱石の断面を調べる中で「小さな型を当てて、全部入るか」という考えで形を扱う数学を作った。すべての形の操作が、この 2 つから組み立てられる。

## 仕組み

1. 収縮: 型の中がすべて白のときだけ、白を残す
2. 膨張: 型の中に 1 つでも白があれば、白にする
3. 2 つを順に組み合わせて、形を整える

## 特性・トレードオフ

- **関係**: 白を収縮させるのは、黒を膨張させるのと同じこと
- **計算量**: 画素数 × 型の大きさ

## 実装例

`erodeDilate([[0,0,0,0,0,0,0,0],[0,1,1,1,1,0,0,0],[0,1,1,1,1,0,1,0],[0,1,1,1,1,0,0,0],[0,1,1,1,1,0,0,0],[0,0,0,0,0,0,0,0]])` の結果は `[[0,0,0,0,0,0,0,0],[0,0,1,1,0,0,0,0],[0,1,1,1,1,0,0,0],[0,1,1,1,1,0,0,0],[0,0,1,1,0,0,0,0],[0,0,0,0,0,0,0,0]]`(図と同じ入力)。

```python
def morph(img: list[list[int]], grow: bool) -> list[list[int]]:
    h = len(img)
    w = len(img[0])
    out = [[0] * w for _ in range(h)]
    for y in range(h):
        for x in range(w):
            count = img[y][x]
            if y > 0:
                count += img[y - 1][x]
            if y < h - 1:
                count += img[y + 1][x]
            if x > 0:
                count += img[y][x - 1]
            if x < w - 1:
                count += img[y][x + 1]
            out[y][x] = (1 if count > 0 else 0) if grow else 1 if count == 5 else 0
    return out


def erode_dilate(img: list[list[int]]) -> list[list[int]]:
    thin = morph(img, False)
    return morph(thin, True)
```

```typescript
function morph(img: number[][], grow: boolean): number[][] {
  const h = img.length;
  const w = img[0].length;
  const out = Array.from({ length: h }, () => Array<number>(w).fill(0));
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      let count = img[y][x];
      if (y > 0) {
        count += img[y - 1][x];
      }
      if (y < h - 1) {
        count += img[y + 1][x];
      }
      if (x > 0) {
        count += img[y][x - 1];
      }
      if (x < w - 1) {
        count += img[y][x + 1];
      }
      out[y][x] = grow ? (count > 0 ? 1 : 0) : count === 5 ? 1 : 0;
    }
  }
  return out;
}

function erodeDilate(img: number[][]): number[][] {
  const thin = morph(img, false);
  return morph(thin, true);
}
```

```cpp
#include <vector>

std::vector<std::vector<int>> morph(const std::vector<std::vector<int>>& img, bool grow) {
    int h = (int)img.size();
    int w = (int)img[0].size();
    std::vector<std::vector<int>> out(h, std::vector<int>(w, 0));
    for (int y = 0; y < h; y++) {
        for (int x = 0; x < w; x++) {
            int count = img[y][x];
            if (y > 0) {
                count += img[y - 1][x];
            }
            if (y < h - 1) {
                count += img[y + 1][x];
            }
            if (x > 0) {
                count += img[y][x - 1];
            }
            if (x < w - 1) {
                count += img[y][x + 1];
            }
            out[y][x] = grow ? (count > 0 ? 1 : 0) : count == 5 ? 1 : 0;
        }
    }
    return out;
}

std::vector<std::vector<int>> erodeDilate(const std::vector<std::vector<int>>& img) {
    std::vector<std::vector<int>> thin = morph(img, false);
    return morph(thin, true);
}
```

```rust
fn morph(img: &[Vec<i32>], grow: bool) -> Vec<Vec<i32>> {
    let h = img.len() as i32;
    let w = img[0].len() as i32;
    let mut out = vec![vec![0; w as usize]; h as usize];
    for y in 0..h {
        for x in 0..w {
            let mut count = img[y as usize][x as usize];
            if y > 0 {
                count += img[(y - 1) as usize][x as usize];
            }
            if y < h - 1 {
                count += img[(y + 1) as usize][x as usize];
            }
            if x > 0 {
                count += img[y as usize][(x - 1) as usize];
            }
            if x < w - 1 {
                count += img[y as usize][(x + 1) as usize];
            }
            out[y as usize][x as usize] = if grow { if count > 0 { 1 } else { 0 } } else { if count == 5 { 1 } else { 0 } };
        }
    }
    out
}

fn erode_dilate(img: &[Vec<i32>]) -> Vec<Vec<i32>> {
    let thin = morph(img, false);
    morph(&thin, true)
}
```

```csharp
static List<List<int>> Morph(List<List<int>> img, bool grow)
{
    int h = img.Count;
    int w = img[0].Count;
    List<List<int>> @out = Enumerable.Range(0, h).Select(_ => Enumerable.Repeat(0, w).ToList()).ToList();
    for (int y = 0; y < h; y++)
    {
        for (int x = 0; x < w; x++)
        {
            int count = img[y][x];
            if (y > 0)
            {
                count += img[y - 1][x];
            }
            if (y < h - 1)
            {
                count += img[y + 1][x];
            }
            if (x > 0)
            {
                count += img[y][x - 1];
            }
            if (x < w - 1)
            {
                count += img[y][x + 1];
            }
            @out[y][x] = grow ? (count > 0 ? 1 : 0) : count == 5 ? 1 : 0;
        }
    }
    return @out;
}

static List<List<int>> ErodeDilate(List<List<int>> img)
{
    List<List<int>> thin = Morph(img, false);
    return Morph(thin, true);
}
```
