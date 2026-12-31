---
name: 画像モーメント
category: コンピュータビジョン
subcategory: エッジ・特徴検出
complexity: O(画素数)
summary: 画素の座標を掛けて足した合計から、図形の広さ・重心・傾きを求める。
---

## 概要

工場で部品をつかむロボットは、部品の場所と向きを知りたい。画素を「重さ」と考えると、物理の重心や慣性の式がそのまま使える。1962 年にフーは、位置や大きさや回転によらない組み合わせも見つけた。

## 仕組み

1. 値の合計が広さ、座標を掛けた合計から重心を求める
2. 重心からの離れ方の 2 乗の合計を求める
3. その 3 つの値から、長い向きの角度を計算する

## 特性・トレードオフ

- **計算量**: 画像を 1 回か 2 回見るだけ
- **発展**: フーの 7 つの不変モーメント

## 実装例

`moments([[0,0,0,0,0,0,0,0],[0,1,1,0,0,0,0,0],[0,1,1,1,0,0,0,0],[0,0,1,1,1,0,0,0],[0,0,0,1,1,1,0,0],[0,0,0,0,1,1,1,0],[0,0,0,0,0,1,1,0],[0,0,0,0,0,0,0,0]])` の結果は `[3.5,3.5,45]`(図と同じ入力)。

```python
import math

def moments(img: list[list[int]]) -> list[float]:
    m = 0
    mx = 0
    my = 0
    for y in range(len(img)):
        for x in range(len(img[0])):
            m += img[y][x]
            mx += img[y][x] * x
            my += img[y][x] * y
    cx = mx / m
    cy = my / m
    a = 0.0
    b = 0.0
    c = 0.0
    for y in range(len(img)):
        for x in range(len(img[0])):
            a += img[y][x] * (x - cx) * (x - cx)
            b += img[y][x] * (x - cx) * (y - cy)
            c += img[y][x] * (y - cy) * (y - cy)
    angle = math.atan2(2 * b, a - c) / 2 * (180 / math.pi)
    return [cx, cy, angle]
```

```typescript
function moments(img: number[][]): number[] {
  let m = 0;
  let mx = 0;
  let my = 0;
  for (let y = 0; y < img.length; y++) {
    for (let x = 0; x < img[0].length; x++) {
      m += img[y][x];
      mx += img[y][x] * x;
      my += img[y][x] * y;
    }
  }
  const cx = mx / m;
  const cy = my / m;
  let a = 0.0;
  let b = 0.0;
  let c = 0.0;
  for (let y = 0; y < img.length; y++) {
    for (let x = 0; x < img[0].length; x++) {
      a += img[y][x] * (x - cx) * (x - cx);
      b += img[y][x] * (x - cx) * (y - cy);
      c += img[y][x] * (y - cy) * (y - cy);
    }
  }
  const angle = Math.atan2(2 * b, a - c) / 2 * (180 / Math.PI);
  return [cx, cy, angle];
}
```

```cpp
#include <cmath>
#include <numbers>
#include <vector>

std::vector<double> moments(const std::vector<std::vector<int>>& img) {
    int m = 0;
    int mx = 0;
    int my = 0;
    for (int y = 0; y < (int)img.size(); y++) {
        for (int x = 0; x < (int)img[0].size(); x++) {
            m += img[y][x];
            mx += img[y][x] * x;
            my += img[y][x] * y;
        }
    }
    double cx = (double)mx / m;
    double cy = (double)my / m;
    double a = 0.0;
    double b = 0.0;
    double c = 0.0;
    for (int y = 0; y < (int)img.size(); y++) {
        for (int x = 0; x < (int)img[0].size(); x++) {
            a += img[y][x] * (x - cx) * (x - cx);
            b += img[y][x] * (x - cx) * (y - cy);
            c += img[y][x] * (y - cy) * (y - cy);
        }
    }
    double angle = std::atan2(2 * b, a - c) / 2 * (180 / std::numbers::pi);
    return std::vector<double>{cx, cy, angle};
}
```

```rust
fn moments(img: &[Vec<i32>]) -> Vec<f64> {
    let mut m: i32 = 0;
    let mut mx: i32 = 0;
    let mut my: i32 = 0;
    for y in 0..img.len() as i32 {
        for x in 0..img[0].len() as i32 {
            m += img[y as usize][x as usize];
            mx += img[y as usize][x as usize] * x;
            my += img[y as usize][x as usize] * y;
        }
    }
    let cx = mx as f64 / m as f64;
    let cy = my as f64 / m as f64;
    let mut a: f64 = 0.0;
    let mut b: f64 = 0.0;
    let mut c: f64 = 0.0;
    for y in 0..img.len() as i32 {
        for x in 0..img[0].len() as i32 {
            a += img[y as usize][x as usize] as f64 * (x as f64 - cx) * (x as f64 - cx);
            b += img[y as usize][x as usize] as f64 * (x as f64 - cx) * (y as f64 - cy);
            c += img[y as usize][x as usize] as f64 * (y as f64 - cy) * (y as f64 - cy);
        }
    }
    let angle = (2.0 * b).atan2(a - c) / 2.0 * (180.0 / std::f64::consts::PI);
    vec![cx, cy, angle]
}
```

```csharp
static List<double> Moments(List<List<int>> img)
{
    int m = 0;
    int mx = 0;
    int my = 0;
    for (int y = 0; y < img.Count; y++)
    {
        for (int x = 0; x < img[0].Count; x++)
        {
            m += img[y][x];
            mx += img[y][x] * x;
            my += img[y][x] * y;
        }
    }
    double cx = (double)mx / m;
    double cy = (double)my / m;
    double a = 0.0;
    double b = 0.0;
    double c = 0.0;
    for (int y = 0; y < img.Count; y++)
    {
        for (int x = 0; x < img[0].Count; x++)
        {
            a += img[y][x] * (x - cx) * (x - cx);
            b += img[y][x] * (x - cx) * (y - cy);
            c += img[y][x] * (y - cy) * (y - cy);
        }
    }
    double angle = Math.Atan2(2 * b, a - c) / 2 * (180 / Math.PI);
    return new List<double> { cx, cy, angle };
}
```
