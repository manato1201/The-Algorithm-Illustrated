---
name: ヒット・オア・ミス変換
category: コンピュータビジョン
subcategory: エッジ・特徴検出
complexity: O(画素数 × 型の大きさ)
summary: 「ここは白、ここは黒」という型を当て、ぴったり合う場所だけを見つける。
---

## 概要

膨張や収縮は、白い画素の形だけを見る。白と黒の両方の条件を持った型を使えば、角や線の端のような、決まった形の場所を正確に取り出せる。1960 年代に、鉱石の断面を調べる研究から生まれた数理形態学の道具。

## 仕組み

1. 型に「白」「黒」「どちらでもよい」を書く
2. 全部の場所に型を重ねる
3. 条件がすべて合った場所だけに印を付ける

## 特性・トレードオフ

- **計算量**: 画素数 × 型の大きさ
- **発展**: 型を変えてくり返すと、線を細くできる

## 実装例

`hitOrMiss([[0,0,0,0,0,0,0],[0,1,1,1,1,0,0],[0,1,1,1,1,0,0],[0,1,1,1,1,1,0],[0,1,1,1,1,1,0],[0,0,0,0,0,0,0]],[[0,0,2],[0,1,1],[2,1,2]])` の結果は `[[1,1]]`(図と同じ入力)。

```python
def hit_or_miss(img: list[list[int]], mask: list[list[int]]) -> list[list[int]]:
    out: list[list[int]] = []
    for y in range(1, len(img) - 1):
        for x in range(1, len(img[0]) - 1):
            miss = 0
            for j in range(3):
                for i in range(3):
                    if mask[j][i] < 2 and mask[j][i] != img[y + j - 1][x + i - 1]:
                        miss += 1
            if miss == 0:
                out.append([y, x])
    return out
```

```typescript
function hitOrMiss(img: number[][], mask: number[][]): number[][] {
  const out: number[][] = [];
  for (let y = 1; y < img.length - 1; y++) {
    for (let x = 1; x < img[0].length - 1; x++) {
      let miss = 0;
      for (let j = 0; j < 3; j++) {
        for (let i = 0; i < 3; i++) {
          if (mask[j][i] < 2 && mask[j][i] !== img[y + j - 1][x + i - 1]) {
            miss++;
          }
        }
      }
      if (miss === 0) {
        out.push([y, x]);
      }
    }
  }
  return out;
}
```

```cpp
#include <vector>

std::vector<std::vector<int>> hitOrMiss(const std::vector<std::vector<int>>& img, const std::vector<std::vector<int>>& mask) {
    std::vector<std::vector<int>> out;
    for (int y = 1; y < (int)img.size() - 1; y++) {
        for (int x = 1; x < (int)img[0].size() - 1; x++) {
            int miss = 0;
            for (int j = 0; j < 3; j++) {
                for (int i = 0; i < 3; i++) {
                    if (mask[j][i] < 2 && mask[j][i] != img[y + j - 1][x + i - 1]) {
                        miss++;
                    }
                }
            }
            if (miss == 0) {
                out.push_back(std::vector<int>{y, x});
            }
        }
    }
    return out;
}
```

```rust
fn hit_or_miss(img: &[Vec<i32>], mask: &[Vec<i32>]) -> Vec<Vec<i32>> {
    let mut out: Vec<Vec<i32>> = vec![];
    for y in 1..img.len() as i32 - 1 {
        for x in 1..img[0].len() as i32 - 1 {
            let mut miss: i32 = 0;
            for j in 0..3 {
                for i in 0..3 {
                    if mask[j as usize][i as usize] < 2 && mask[j as usize][i as usize] != img[(y + j - 1) as usize][(x + i - 1) as usize] {
                        miss += 1;
                    }
                }
            }
            if miss == 0 {
                out.push(vec![y, x]);
            }
        }
    }
    out
}
```

```csharp
static List<List<int>> HitOrMiss(List<List<int>> img, List<List<int>> mask)
{
    var @out = new List<List<int>>();
    for (int y = 1; y < img.Count - 1; y++)
    {
        for (int x = 1; x < img[0].Count - 1; x++)
        {
            int miss = 0;
            for (int j = 0; j < 3; j++)
            {
                for (int i = 0; i < 3; i++)
                {
                    if (mask[j][i] < 2 && mask[j][i] != img[y + j - 1][x + i - 1])
                    {
                        miss++;
                    }
                }
            }
            if (miss == 0)
            {
                @out.Add(new List<int> { y, x });
            }
        }
    }
    return @out;
}
```
