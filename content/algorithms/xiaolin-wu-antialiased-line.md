---
name: ウーの滑らかな線
category: CG・3Dレンダリング
subcategory: ジオメトリ処理
complexity: O(線の長さ)
summary: 線の通る高さの小数部分を上下 2 つの画素の明るさに分け、ぎざぎざの目立たない線を描く。
---

## 概要

斜めの線を画素で描くと、階段のような段が見える。1991 年、ウーは、線が 2 つの画素の間を通るとき、近い方を明るく、遠い方を暗く塗るだけで、目には滑らかに見えることを示した。明るさの合計はいつも同じで、計算は小数の足し算だけなので、とても速い。

## 仕組み

1. x を 1 ずつ進め、線の高さ y を求める
2. y の小数部分が 0.3 なら、下に 0.7、上に 0.3 の明るさを塗る
3. y に傾きを足して次へ

## 特性・トレードオフ

- **計算量**: 1 列に 2 画素だけ
- **弱点**: 線の幅は 1 画素に限られる

## 実装例

`wuLine(12,5)` の結果は `[[1,0.5833,0.1667,0,0,0,0,0,0,0,0,0,0],[0,0.4167,0.8333,0.75,0.3333,0,0,0,0,0,0,0,0],[0,0,0,0.25,0.6667,0.9167,0.5,0.0833,0,0,0,0,0],[0,0,0,0,0,0.0833…`(図と同じ入力)。

```python
import math

def wu_line(x2: int, y2: int) -> list[list[float]]:
    img = [[0.0] * (x2 + 1) for _ in range(y2 + 2)]
    slope = y2 / x2
    y = 0.0
    for x in range(x2 + 1):
        low = min(y2, math.floor(y + 1e-9))
        part = max(0.0, y - low)
        img[low][x] += 1 - part
        img[low + 1][x] += part
        y += slope
    return img
```

```typescript
function wuLine(x2: number, y2: number): number[][] {
  const img = Array.from({ length: y2 + 2 }, () => Array<number>(x2 + 1).fill(0.0));
  const slope = y2 / x2;
  let y = 0.0;
  for (let x = 0; x <= x2; x++) {
    const low = Math.min(y2, Math.floor(y + 1e-9));
    const part = Math.max(0.0, y - low);
    img[low][x] += 1 - part;
    img[low + 1][x] += part;
    y += slope;
  }
  return img;
}
```

```cpp
#include <algorithm>
#include <cmath>
#include <vector>

std::vector<std::vector<double>> wuLine(int x2, int y2) {
    std::vector<std::vector<double>> img(y2 + 2, std::vector<double>(x2 + 1, 0.0));
    double slope = (double)y2 / x2;
    double y = 0.0;
    for (int x = 0; x <= x2; x++) {
        int low = std::min(y2, (int)std::floor(y + 1e-9));
        double part = std::max(0.0, y - low);
        img[low][x] += 1 - part;
        img[low + 1][x] += part;
        y += slope;
    }
    return img;
}
```

```rust
fn wu_line(x2: i32, y2: i32) -> Vec<Vec<f64>> {
    let mut img = vec![vec![0.0_f64; (x2 + 1) as usize]; (y2 + 2) as usize];
    let slope = y2 as f64 / x2 as f64;
    let mut y: f64 = 0.0;
    for x in 0..=x2 {
        let low = y2.min((y + 1e-9).floor() as i32);
        let part = 0.0_f64.max(y - low as f64);
        img[low as usize][x as usize] += 1.0 - part;
        img[(low + 1) as usize][x as usize] += part;
        y += slope;
    }
    img
}
```

```csharp
static List<List<double>> WuLine(int x2, int y2)
{
    List<List<double>> img = Enumerable.Range(0, y2 + 2).Select(_ => Enumerable.Repeat(0.0, x2 + 1).ToList()).ToList();
    double slope = (double)y2 / x2;
    double y = 0.0;
    for (int x = 0; x <= x2; x++)
    {
        int low = Math.Min(y2, (int)Math.Floor(y + 1e-9));
        double part = Math.Max(0.0, y - low);
        img[low][x] += 1 - part;
        img[low + 1][x] += part;
        y += slope;
    }
    return img;
}
```
