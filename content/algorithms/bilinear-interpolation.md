---
name: 双線形補間
category: コンピュータビジョン
subcategory: 画像変換
complexity: O(出力の画素数)
summary: 近い 4 つの画素を距離で混ぜ合わせ、画像をなめらかに拡大する。
---

## 概要

画像を大きくすると、もとにはない場所の色が必要になる。いちばん近い画素をそのまま使うと、階段のようなぎざぎざになる。横に 2 回、縦に 1 回、まっすぐな線でつなぐだけで、なめらかな色が得られる。GPU は、これを回路で行っている。

## 仕組み

1. 新しい画素が、もとの画像のどこに当たるかを求める
2. 囲んでいる 4 画素を、横方向に混ぜる
3. その 2 つを、縦方向に混ぜる

## 特性・トレードオフ

- **計算量**: 1 画素に 3 回の混ぜ合わせ
- **弱点**: 大きく拡大するとぼやける。もっとくっきりさせるには双三次補間

## 実装例

`bilinear([[1,9,4],[5,3,8],[9,2,6]],7)` の結果は `[[1,3.6667,6.3333,9,7.3333,5.6667,4],[2.3333,3.8889,5.4444,7,6.4444,5.8889,5.3333],[3.6667,4.1111,4.5556,5,5.5556,6.1111,6.6667],[5,4.3333,3.6667,3,4.…`(図と同じ入力)。

```python
import math

def bilinear(img: list[list[int]], n: int) -> list[list[float]]:
    m = len(img)
    out = [[0.0] * n for _ in range(n)]
    for y in range(n):
        for x in range(n):
            v = y * (m - 1) / (n - 1)
            u = x * (m - 1) / (n - 1)
            j = min(m - 2, math.floor(v))
            i = min(m - 2, math.floor(u))
            a = v - j
            b = u - i
            up = img[j][i] * (1 - b) + img[j][i + 1] * b
            down = img[j + 1][i] * (1 - b) + img[j + 1][i + 1] * b
            out[y][x] = up * (1 - a) + down * a
    return out
```

```typescript
function bilinear(img: number[][], n: number): number[][] {
  const m = img.length;
  const out = Array.from({ length: n }, () => Array<number>(n).fill(0.0));
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const v = y * (m - 1) / (n - 1);
      const u = x * (m - 1) / (n - 1);
      const j = Math.min(m - 2, Math.floor(v));
      const i = Math.min(m - 2, Math.floor(u));
      const a = v - j;
      const b = u - i;
      const up = img[j][i] * (1 - b) + img[j][i + 1] * b;
      const down = img[j + 1][i] * (1 - b) + img[j + 1][i + 1] * b;
      out[y][x] = up * (1 - a) + down * a;
    }
  }
  return out;
}
```

```cpp
#include <algorithm>
#include <cmath>
#include <vector>

std::vector<std::vector<double>> bilinear(const std::vector<std::vector<int>>& img, int n) {
    int m = (int)img.size();
    std::vector<std::vector<double>> out(n, std::vector<double>(n, 0.0));
    for (int y = 0; y < n; y++) {
        for (int x = 0; x < n; x++) {
            double v = (double)(y * (m - 1)) / (n - 1);
            double u = (double)(x * (m - 1)) / (n - 1);
            int j = std::min(m - 2, (int)std::floor(v));
            int i = std::min(m - 2, (int)std::floor(u));
            double a = v - j;
            double b = u - i;
            double up = img[j][i] * (1 - b) + img[j][i + 1] * b;
            double down = img[j + 1][i] * (1 - b) + img[j + 1][i + 1] * b;
            out[y][x] = up * (1 - a) + down * a;
        }
    }
    return out;
}
```

```rust
fn bilinear(img: &[Vec<i32>], n: i32) -> Vec<Vec<f64>> {
    let m = img.len() as i32;
    let mut out = vec![vec![0.0_f64; n as usize]; n as usize];
    for y in 0..n {
        for x in 0..n {
            let v = (y * (m - 1)) as f64 / (n - 1) as f64;
            let u = (x * (m - 1)) as f64 / (n - 1) as f64;
            let j = (m - 2).min(v.floor() as i32);
            let i = (m - 2).min(u.floor() as i32);
            let a = v - j as f64;
            let b = u - i as f64;
            let up = img[j as usize][i as usize] as f64 * (1.0 - b) + img[j as usize][(i + 1) as usize] as f64 * b;
            let down = img[(j + 1) as usize][i as usize] as f64 * (1.0 - b) + img[(j + 1) as usize][(i + 1) as usize] as f64 * b;
            out[y as usize][x as usize] = up * (1.0 - a) + down * a;
        }
    }
    out
}
```

```csharp
static List<List<double>> Bilinear(List<List<int>> img, int n)
{
    int m = img.Count;
    List<List<double>> @out = Enumerable.Range(0, n).Select(_ => Enumerable.Repeat(0.0, n).ToList()).ToList();
    for (int y = 0; y < n; y++)
    {
        for (int x = 0; x < n; x++)
        {
            double v = (double)(y * (m - 1)) / (n - 1);
            double u = (double)(x * (m - 1)) / (n - 1);
            int j = Math.Min(m - 2, (int)Math.Floor(v));
            int i = Math.Min(m - 2, (int)Math.Floor(u));
            double a = v - j;
            double b = u - i;
            double up = img[j][i] * (1 - b) + img[j][i + 1] * b;
            double down = img[j + 1][i] * (1 - b) + img[j + 1][i + 1] * b;
            @out[y][x] = up * (1 - a) + down * a;
        }
    }
    return @out;
}
```
