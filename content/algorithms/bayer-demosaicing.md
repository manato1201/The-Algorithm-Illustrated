---
name: ベイヤー配列の補間(色を埋める)
category: コンピュータビジョン
subcategory: 画像変換
complexity: O(画素数)
summary: カメラの 1 画素は赤・緑・青のどれか 1 色しか測っていない。足りない 2 色を、となりの画素の平均で埋める。
---

## 概要

色ごとに撮像素子を 3 枚使うカメラは、大きくて高かった。1976 年、コダックのベイヤーは、1 枚の素子の画素に赤・緑・青の小さなふるいを市松のように並べる方法で特許を取った。人の目が明るさに敏感なので、緑を 2 倍にしている。いまのほとんどのカメラが、この並びと補間を使っている。

## 仕組み

1. 画素ごとに、測った色を決める(緑は 2 つに 1 つ)
2. 測っていない色を探す
3. まわり 8 画素の中で、その色を測った画素を平均する
4. 3 色そろえて、色の写真にする

## 特性・トレードオフ

- **困り事**: 細かなしまの所に、にせの色が出る。境目の向きを見て直す

## 実装例

`demosaicRed([[9,6,9,6,8],[6,2,6,2,5],[9,6,8,5,7],[6,2,5,1,4],[8,5,7,4,6]])` の結果は `[[9,9,9,8.5,8],[9,8.75,8.5,8,7.5],[9,8.5,8,7.5,7],[8.5,8,7.5,7,6.5],[8,7.5,7,6.5,6]]`(図と同じ入力)。

```python
def demosaic_red(raw: list[list[int]]) -> list[list[float]]:
    # 赤は偶数行・偶数列、青は奇数行・奇数列、ほかは緑
    n = len(raw)
    red = [[0.0] * n for _ in range(n)]
    for r in range(n):
        for c in range(n):
            s = 0.0
            k = 0
            if r % 2 == 0 and c % 2 == 0:
                s = raw[r][c]
                k = 1
            else:
                for y in range(max(0, r - 1), min(n - 1, r + 1) + 1):
                    for x in range(max(0, c - 1), min(n - 1, c + 1) + 1):
                        if y % 2 == 0 and x % 2 == 0:
                            s += raw[y][x]
                            k += 1
            red[r][c] = s / k
    return red
```

```typescript
function demosaicRed(raw: number[][]): number[][] {
  // 赤は偶数行・偶数列、青は奇数行・奇数列、ほかは緑
  const n = raw.length;
  const red = Array.from({ length: n }, () => Array<number>(n).fill(0.0));
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      let s = 0.0;
      let k = 0;
      if (r % 2 === 0 && c % 2 === 0) {
        s = raw[r][c];
        k = 1;
      } else {
        for (let y = Math.max(0, r - 1); y <= Math.min(n - 1, r + 1); y++) {
          for (let x = Math.max(0, c - 1); x <= Math.min(n - 1, c + 1); x++) {
            if (y % 2 === 0 && x % 2 === 0) {
              s += raw[y][x];
              k++;
            }
          }
        }
      }
      red[r][c] = s / k;
    }
  }
  return red;
}
```

```cpp
#include <algorithm>
#include <vector>

std::vector<std::vector<double>> demosaicRed(const std::vector<std::vector<int>>& raw) {
    // 赤は偶数行・偶数列、青は奇数行・奇数列、ほかは緑
    int n = (int)raw.size();
    std::vector<std::vector<double>> red(n, std::vector<double>(n, 0.0));
    for (int r = 0; r < n; r++) {
        for (int c = 0; c < n; c++) {
            double s = 0.0;
            int k = 0;
            if (r % 2 == 0 && c % 2 == 0) {
                s = raw[r][c];
                k = 1;
            } else {
                for (int y = std::max(0, r - 1); y <= std::min(n - 1, r + 1); y++) {
                    for (int x = std::max(0, c - 1); x <= std::min(n - 1, c + 1); x++) {
                        if (y % 2 == 0 && x % 2 == 0) {
                            s += raw[y][x];
                            k++;
                        }
                    }
                }
            }
            red[r][c] = s / k;
        }
    }
    return red;
}
```

```rust
fn demosaic_red(raw: &[Vec<i32>]) -> Vec<Vec<f64>> {
    // 赤は偶数行・偶数列、青は奇数行・奇数列、ほかは緑
    let n = raw.len() as i32;
    let mut red = vec![vec![0.0_f64; n as usize]; n as usize];
    for r in 0..n {
        for c in 0..n {
            let mut s: f64 = 0.0;
            let mut k: i32 = 0;
            if r % 2 == 0 && c % 2 == 0 {
                s = raw[r as usize][c as usize] as f64;
                k = 1;
            } else {
                for y in 0_i32.max(r - 1)..=(n - 1).min(r + 1) {
                    for x in 0_i32.max(c - 1)..=(n - 1).min(c + 1) {
                        if y % 2 == 0 && x % 2 == 0 {
                            s += raw[y as usize][x as usize] as f64;
                            k += 1;
                        }
                    }
                }
            }
            red[r as usize][c as usize] = s / k as f64;
        }
    }
    red
}
```

```csharp
static List<List<double>> DemosaicRed(List<List<int>> raw)
{
    // 赤は偶数行・偶数列、青は奇数行・奇数列、ほかは緑
    int n = raw.Count;
    List<List<double>> red = Enumerable.Range(0, n).Select(_ => Enumerable.Repeat(0.0, n).ToList()).ToList();
    for (int r = 0; r < n; r++)
    {
        for (int c = 0; c < n; c++)
        {
            double s = 0.0;
            int k = 0;
            if (r % 2 == 0 && c % 2 == 0)
            {
                s = raw[r][c];
                k = 1;
            }
            else
            {
                for (int y = Math.Max(0, r - 1); y <= Math.Min(n - 1, r + 1); y++)
                {
                    for (int x = Math.Max(0, c - 1); x <= Math.Min(n - 1, c + 1); x++)
                    {
                        if (y % 2 == 0 && x % 2 == 0)
                        {
                            s += raw[y][x];
                            k++;
                        }
                    }
                }
            }
            red[r][c] = s / k;
        }
    }
    return red;
}
```
