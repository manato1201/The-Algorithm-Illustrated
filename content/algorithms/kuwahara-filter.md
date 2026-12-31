---
name: 桑原フィルタ
category: コンピュータビジョン
subcategory: 画像変換
complexity: O(画素数 × 窓の大きさ)
summary: まわりを 4 つの区画に分け、いちばんばらつきの小さい区画の平均を使って、輪郭を残したままなめらかにする。
---

## 概要

1976 年、桑原道義たちは心臓の画像を見やすくするために、輪郭をぼかさずにノイズだけを消す方法を考えた。4 つの区画のうち、輪郭をまたがない区画はばらつきが小さいので、それを選べばよい。仕上がりが油絵のように見えるため、今は絵画風の効果にも使われる。

## 仕組み

1. 画素のまわりを、左上・右上・左下・右下の 4 つの区画に分ける
2. それぞれの平均と、ばらつきを求める
3. ばらつきが最も小さい区画の平均を、新しい値にする

## 特性・トレードオフ

- **長所**: 輪郭がぼけない。油絵のような面になる
- **発展**: 区画を円やだ円にした改良版がある

## 実装例

`kuwahara([[2,3,2,8,9,8],[3,2,4,9,8,9],[2,3,2,8,7,8],[3,1,3,9,8,9],[2,3,2,8,9,8],[2,2,3,8,8,9]])` の結果は `[[2.5,2.5,2.75,8.5,8.5,8.5],[2.5,2.5,2.75,8.5,8.5,8.5],[2.5,2.5,2.75,8,8,8],[2.25,2.25,2.25,8.5,8.5,8.5],[2.25,2.25,2.5,8.25,8.25,8.5],[2.25,2.25,2.5,…`(図と同じ入力)。

```python
def kuwahara(img: list[list[int]]) -> list[list[float]]:
    n = len(img)
    out = [[0.0] * n for _ in range(n)]
    for y in range(n):
        for x in range(n):
            best = 1e18
            for k in range(4):
                top = y - 1 if k < 2 else y
                left = x - 1 if k % 2 == 0 else x
                s = 0
                t = 0
                count = 0
                for v in range(max(0, top), min(n, top + 2)):
                    for u in range(max(0, left), min(n, left + 2)):
                        s += img[v][u]
                        t += img[v][u] * img[v][u]
                        count += 1
                spread = t / count - s / count * (s / count)
                # 1〜2 画素だけの区画は当てにならないので、少し不利にする
                score = spread + (0.5 if count < 4 else 0.0)
                if score < best:
                    best = score
                    out[y][x] = s / count
    return out
```

```typescript
function kuwahara(img: number[][]): number[][] {
  const n = img.length;
  const out = Array.from({ length: n }, () => Array<number>(n).fill(0.0));
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      let best = 1e18;
      for (let k = 0; k < 4; k++) {
        const top = k < 2 ? y - 1 : y;
        const left = k % 2 === 0 ? x - 1 : x;
        let s = 0;
        let t = 0;
        let count = 0;
        for (let v = Math.max(0, top); v < Math.min(n, top + 2); v++) {
          for (let u = Math.max(0, left); u < Math.min(n, left + 2); u++) {
            s += img[v][u];
            t += img[v][u] * img[v][u];
            count++;
          }
        }
        const spread = t / count - s / count * (s / count);
        // 1〜2 画素だけの区画は当てにならないので、少し不利にする
        const score = spread + (count < 4 ? 0.5 : 0.0);
        if (score < best) {
          best = score;
          out[y][x] = s / count;
        }
      }
    }
  }
  return out;
}
```

```cpp
#include <algorithm>
#include <vector>

std::vector<std::vector<double>> kuwahara(const std::vector<std::vector<int>>& img) {
    int n = (int)img.size();
    std::vector<std::vector<double>> out(n, std::vector<double>(n, 0.0));
    for (int y = 0; y < n; y++) {
        for (int x = 0; x < n; x++) {
            double best = 1e18;
            for (int k = 0; k < 4; k++) {
                int top = k < 2 ? y - 1 : y;
                int left = k % 2 == 0 ? x - 1 : x;
                int s = 0;
                int t = 0;
                int count = 0;
                for (int v = std::max(0, top); v < std::min(n, top + 2); v++) {
                    for (int u = std::max(0, left); u < std::min(n, left + 2); u++) {
                        s += img[v][u];
                        t += img[v][u] * img[v][u];
                        count++;
                    }
                }
                double spread = (double)t / count - (double)s / count * ((double)s / count);
                // 1〜2 画素だけの区画は当てにならないので、少し不利にする
                double score = spread + (count < 4 ? 0.5 : 0.0);
                if (score < best) {
                    best = score;
                    out[y][x] = (double)s / count;
                }
            }
        }
    }
    return out;
}
```

```rust
fn kuwahara(img: &[Vec<i32>]) -> Vec<Vec<f64>> {
    let n = img.len() as i32;
    let mut out = vec![vec![0.0_f64; n as usize]; n as usize];
    for y in 0..n {
        for x in 0..n {
            let mut best: f64 = 1e18;
            for k in 0..4 {
                let top = if k < 2 { y - 1 } else { y };
                let left = if k % 2 == 0 { x - 1 } else { x };
                let mut s: i32 = 0;
                let mut t: i32 = 0;
                let mut count: i32 = 0;
                for v in 0_i32.max(top)..n.min(top + 2) {
                    for u in 0_i32.max(left)..n.min(left + 2) {
                        s += img[v as usize][u as usize];
                        t += img[v as usize][u as usize] * img[v as usize][u as usize];
                        count += 1;
                    }
                }
                let spread = t as f64 / count as f64 - s as f64 / count as f64 * (s as f64 / count as f64);
                // 1〜2 画素だけの区画は当てにならないので、少し不利にする
                let score = spread + (if count < 4 { 0.5 } else { 0.0 });
                if score < best {
                    best = score;
                    out[y as usize][x as usize] = s as f64 / count as f64;
                }
            }
        }
    }
    out
}
```

```csharp
static List<List<double>> Kuwahara(List<List<int>> img)
{
    int n = img.Count;
    List<List<double>> @out = Enumerable.Range(0, n).Select(_ => Enumerable.Repeat(0.0, n).ToList()).ToList();
    for (int y = 0; y < n; y++)
    {
        for (int x = 0; x < n; x++)
        {
            double best = 1e18;
            for (int k = 0; k < 4; k++)
            {
                int top = k < 2 ? y - 1 : y;
                int left = k % 2 == 0 ? x - 1 : x;
                int s = 0;
                int t = 0;
                int count = 0;
                for (int v = Math.Max(0, top); v < Math.Min(n, top + 2); v++)
                {
                    for (int u = Math.Max(0, left); u < Math.Min(n, left + 2); u++)
                    {
                        s += img[v][u];
                        t += img[v][u] * img[v][u];
                        count++;
                    }
                }
                double spread = (double)t / count - (double)s / count * ((double)s / count);
                // 1〜2 画素だけの区画は当てにならないので、少し不利にする
                double score = spread + (count < 4 ? 0.5 : 0.0);
                if (score < best)
                {
                    best = score;
                    @out[y][x] = (double)s / count;
                }
            }
        }
    }
    return @out;
}
```
