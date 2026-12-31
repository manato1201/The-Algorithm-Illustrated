---
name: フロイド・スタインバーグ法
category: コンピュータビジョン
subcategory: 画像変換
complexity: O(画素数)
summary: 白か黒に決めたときの誤差をとなりへ配り、白黒だけで灰色に見せる。
---

## 概要

白と黒しか出せない印刷機や画面で、写真を見せたい。ただ半分で切ると、のっぺりしてしまう。1976 年、フロイドとスタインバーグは、丸めた分のずれをまだ決めていないとなりに配ることで、全体の明るさを保つ方法を見つけた。

## 仕組み

1. 左上から順に、画素を白か黒の近い方に決める
2. もとの値との差(誤差)を求める
3. 誤差を、右に 7/16、左下に 3/16、下に 5/16、右下に 1/16 配る

## 特性・トレードオフ

- **長所**: 平均の明るさがほぼ保たれる
- **弱点**: 順番に決めるので並列にしにくい。横縞が出ることもある

## 実装例

`dither([[2,3,4,5,6,7,8,9],[2,3,4,5,6,7,8,9],[2,3,4,5,6,7,8,9],[2,3,4,5,6,7,8,9],[2,3,4,5,6,7,8,9],[2,3,4,5,6,7,8,9]],10)` の結果は `[[0,0,10,0,10,10,10,10],[0,0,10,0,10,0,10,10],[0,10,0,10,0,10,10,10],[0,0,0,10,10,0,10,10],[0,10,0,0,10,10,10,10],[0,0,10,10,0,10,0,10]]`(図と同じ入力)。

```python
def dither(img: list[list[int]], top: int) -> list[list[int]]:
    h = len(img)
    w = len(img[0])
    a = [[0.0] * w for _ in range(h)]
    out = [[0] * w for _ in range(h)]
    for y in range(h):
        for x in range(w):
            a[y][x] = img[y][x] + 0.0
    for y in range(h):
        for x in range(w):
            old = a[y][x]
            out[y][x] = top if old * 2 >= top else 0
            e = old - out[y][x]
            if x + 1 < w:
                a[y][x + 1] += e * 7 / 16
            if y + 1 < h:
                if x > 0:
                    a[y + 1][x - 1] += e * 3 / 16
                a[y + 1][x] += e * 5 / 16
                if x + 1 < w:
                    a[y + 1][x + 1] += e / 16
    return out
```

```typescript
function dither(img: number[][], top: number): number[][] {
  const h = img.length;
  const w = img[0].length;
  const a = Array.from({ length: h }, () => Array<number>(w).fill(0.0));
  const out = Array.from({ length: h }, () => Array<number>(w).fill(0));
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      a[y][x] = img[y][x] + 0.0;
    }
  }
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const old = a[y][x];
      out[y][x] = old * 2 >= top ? top : 0;
      const e = old - out[y][x];
      if (x + 1 < w) {
        a[y][x + 1] += e * 7 / 16;
      }
      if (y + 1 < h) {
        if (x > 0) {
          a[y + 1][x - 1] += e * 3 / 16;
        }
        a[y + 1][x] += e * 5 / 16;
        if (x + 1 < w) {
          a[y + 1][x + 1] += e / 16;
        }
      }
    }
  }
  return out;
}
```

```cpp
#include <vector>

std::vector<std::vector<int>> dither(const std::vector<std::vector<int>>& img, int top) {
    int h = (int)img.size();
    int w = (int)img[0].size();
    std::vector<std::vector<double>> a(h, std::vector<double>(w, 0.0));
    std::vector<std::vector<int>> out(h, std::vector<int>(w, 0));
    for (int y = 0; y < h; y++) {
        for (int x = 0; x < w; x++) {
            a[y][x] = img[y][x] + 0.0;
        }
    }
    for (int y = 0; y < h; y++) {
        for (int x = 0; x < w; x++) {
            double old = a[y][x];
            out[y][x] = old * 2 >= top ? top : 0;
            double e = old - out[y][x];
            if (x + 1 < w) {
                a[y][x + 1] += e * 7 / 16;
            }
            if (y + 1 < h) {
                if (x > 0) {
                    a[y + 1][x - 1] += e * 3 / 16;
                }
                a[y + 1][x] += e * 5 / 16;
                if (x + 1 < w) {
                    a[y + 1][x + 1] += e / 16;
                }
            }
        }
    }
    return out;
}
```

```rust
fn dither(img: &[Vec<i32>], top: i32) -> Vec<Vec<i32>> {
    let h = img.len() as i32;
    let w = img[0].len() as i32;
    let mut a = vec![vec![0.0_f64; w as usize]; h as usize];
    let mut out = vec![vec![0; w as usize]; h as usize];
    for y in 0..h {
        for x in 0..w {
            a[y as usize][x as usize] = img[y as usize][x as usize] as f64 + 0.0;
        }
    }
    for y in 0..h {
        for x in 0..w {
            let old = a[y as usize][x as usize];
            out[y as usize][x as usize] = if old * 2.0 >= top as f64 { top } else { 0 };
            let e = old - out[y as usize][x as usize] as f64;
            if x + 1 < w {
                a[y as usize][(x + 1) as usize] += e * 7.0 / 16.0;
            }
            if y + 1 < h {
                if x > 0 {
                    a[(y + 1) as usize][(x - 1) as usize] += e * 3.0 / 16.0;
                }
                a[(y + 1) as usize][x as usize] += e * 5.0 / 16.0;
                if x + 1 < w {
                    a[(y + 1) as usize][(x + 1) as usize] += e / 16.0;
                }
            }
        }
    }
    out
}
```

```csharp
static List<List<int>> Dither(List<List<int>> img, int top)
{
    int h = img.Count;
    int w = img[0].Count;
    List<List<double>> a = Enumerable.Range(0, h).Select(_ => Enumerable.Repeat(0.0, w).ToList()).ToList();
    List<List<int>> @out = Enumerable.Range(0, h).Select(_ => Enumerable.Repeat(0, w).ToList()).ToList();
    for (int y = 0; y < h; y++)
    {
        for (int x = 0; x < w; x++)
        {
            a[y][x] = img[y][x] + 0.0;
        }
    }
    for (int y = 0; y < h; y++)
    {
        for (int x = 0; x < w; x++)
        {
            double old = a[y][x];
            @out[y][x] = old * 2 >= top ? top : 0;
            double e = old - @out[y][x];
            if (x + 1 < w)
            {
                a[y][x + 1] += e * 7 / 16;
            }
            if (y + 1 < h)
            {
                if (x > 0)
                {
                    a[y + 1][x - 1] += e * 3 / 16;
                }
                a[y + 1][x] += e * 5 / 16;
                if (x + 1 < w)
                {
                    a[y + 1][x + 1] += e / 16;
                }
            }
        }
    }
    return @out;
}
```
