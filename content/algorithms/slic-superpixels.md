---
name: SLIC スーパーピクセル
category: コンピュータビジョン
subcategory: セグメンテーション・追跡
complexity: O(画素数 × 回数)
summary: 画像を、色のそろった同じくらいの大きさの粒に分け、後の処理を軽くする。
---

## 概要

1 画素ずつ考えるには、画像は大きすぎる。色の似た近くの画素をまとめて数百個の粒にすれば、輪郭を守ったまま計算を減らせる。2010 年の SLIC は、k-means 法で「近くだけを探す」ことにして、画素の数に比例する速さを実現した。

## 仕組み

1. 中心を等間隔に置く
2. 各画素を、色と場所の両方が近い中心に割り当てる(近くの中心だけ調べる)
3. 中心を平均に動かして、くり返す

## 特性・トレードオフ

- **計算量**: 中心の数によらず、画素数に比例
- **調整**: 場所の重みを大きくすると、粒が四角に近づく

## 実装例

`slic([[1,1,2,8,8,9,8,8],[1,2,1,8,9,8,8,9],[2,1,1,1,8,8,9,8],[1,1,2,1,2,8,8,8],[5,5,4,5,5,5,8,9],[5,4,5,5,4,5,5,8],[4,5,5,4,5,5,4,5],[5,5,4,5,5,4,5,5]],4,5)` の結果は `[[0,0,0,1,1,1,1,1],[0,0,0,1,1,1,1,1],[0,0,0,0,1,1,1,1],[0,0,0,0,0,1,1,1],[2,2,2,2,3,3,1,1],[2,2,2,2,3,3,3,1],[2,2,2,2,3,3,3,3],[2,2,2,2,3,3,3,3]]`(図と同じ入力)。

```python
def slic(img: list[list[int]], step: int, rounds: int) -> list[list[int]]:
    n = len(img)
    label = [[0] * n for _ in range(n)]
    center: list[list[float]] = []
    for y in range(step // 2, n, step):
        for x in range(step // 2, n, step):
            center.append([y + 0.0, x + 0.0, img[y][x] + 0.0])
    for t in range(rounds):
        moved = 0
        for y in range(n):
            for x in range(n):
                best = 0
                low = 1e18
                for k in range(len(center)):
                    dy = y - center[k][0]
                    dx = x - center[k][1]
                    dc = img[y][x] - center[k][2]
                    if abs(dy) > 2 * step or abs(dx) > 2 * step:
                        continue
                    d = dc * dc + (dy * dy + dx * dx) * 2 / step
                    if d < low:
                        low = d
                        best = k
                if label[y][x] != best:
                    moved += 1
                label[y][x] = best
        if moved == 0:
            break
        for k in range(len(center)):
            a = 0
            b = 0
            c = 0
            m = 0
            for y in range(n):
                for x in range(n):
                    if label[y][x] != k:
                        continue
                    a += y
                    b += x
                    c += img[y][x]
                    m += 1
            if m > 0:
                center[k] = [a / m, b / m, c / m]
    return label
```

```typescript
function slic(img: number[][], step: number, rounds: number): number[][] {
  const n = img.length;
  const label = Array.from({ length: n }, () => Array<number>(n).fill(0));
  const center: number[][] = [];
  for (let y = Math.floor(step / 2); y < n; y += step) {
    for (let x = Math.floor(step / 2); x < n; x += step) {
      center.push([y + 0.0, x + 0.0, img[y][x] + 0.0]);
    }
  }
  for (let t = 0; t < rounds; t++) {
    let moved = 0;
    for (let y = 0; y < n; y++) {
      for (let x = 0; x < n; x++) {
        let best = 0;
        let low = 1e18;
        for (let k = 0; k < center.length; k++) {
          const dy = y - center[k][0];
          const dx = x - center[k][1];
          const dc = img[y][x] - center[k][2];
          if (Math.abs(dy) > 2 * step || Math.abs(dx) > 2 * step) {
            continue;
          }
          const d = dc * dc + (dy * dy + dx * dx) * 2 / step;
          if (d < low) {
            low = d;
            best = k;
          }
        }
        if (label[y][x] !== best) {
          moved++;
        }
        label[y][x] = best;
      }
    }
    if (moved === 0) {
      break;
    }
    for (let k = 0; k < center.length; k++) {
      let a = 0;
      let b = 0;
      let c = 0;
      let m = 0;
      for (let y = 0; y < n; y++) {
        for (let x = 0; x < n; x++) {
          if (label[y][x] !== k) {
            continue;
          }
          a += y;
          b += x;
          c += img[y][x];
          m++;
        }
      }
      if (m > 0) {
        center[k] = [a / m, b / m, c / m];
      }
    }
  }
  return label;
}
```

```cpp
#include <cmath>
#include <vector>

std::vector<std::vector<int>> slic(const std::vector<std::vector<int>>& img, int step, int rounds) {
    int n = (int)img.size();
    std::vector<std::vector<int>> label(n, std::vector<int>(n, 0));
    std::vector<std::vector<double>> center;
    for (int y = step / 2; y < n; y += step) {
        for (int x = step / 2; x < n; x += step) {
            center.push_back(std::vector<double>{y + 0.0, x + 0.0, img[y][x] + 0.0});
        }
    }
    for (int t = 0; t < rounds; t++) {
        int moved = 0;
        for (int y = 0; y < n; y++) {
            for (int x = 0; x < n; x++) {
                int best = 0;
                double low = 1e18;
                for (int k = 0; k < (int)center.size(); k++) {
                    double dy = y - center[k][0];
                    double dx = x - center[k][1];
                    double dc = img[y][x] - center[k][2];
                    if (std::abs(dy) > 2 * step || std::abs(dx) > 2 * step) {
                        continue;
                    }
                    double d = dc * dc + (dy * dy + dx * dx) * 2 / step;
                    if (d < low) {
                        low = d;
                        best = k;
                    }
                }
                if (label[y][x] != best) {
                    moved++;
                }
                label[y][x] = best;
            }
        }
        if (moved == 0) {
            break;
        }
        for (int k = 0; k < (int)center.size(); k++) {
            int a = 0;
            int b = 0;
            int c = 0;
            int m = 0;
            for (int y = 0; y < n; y++) {
                for (int x = 0; x < n; x++) {
                    if (label[y][x] != k) {
                        continue;
                    }
                    a += y;
                    b += x;
                    c += img[y][x];
                    m++;
                }
            }
            if (m > 0) {
                center[k] = std::vector<double>{(double)a / m, (double)b / m, (double)c / m};
            }
        }
    }
    return label;
}
```

```rust
fn slic(img: &[Vec<i32>], step: i32, rounds: i32) -> Vec<Vec<i32>> {
    let n = img.len() as i32;
    let mut label = vec![vec![0; n as usize]; n as usize];
    let mut center: Vec<Vec<f64>> = vec![];
    for y in (step / 2..n).step_by(step as usize) {
        for x in (step / 2..n).step_by(step as usize) {
            center.push(vec![y as f64 + 0.0, x as f64 + 0.0, img[y as usize][x as usize] as f64 + 0.0]);
        }
    }
    for t in 0..rounds {
        let mut moved: i32 = 0;
        for y in 0..n {
            for x in 0..n {
                let mut best: i32 = 0;
                let mut low: f64 = 1e18;
                for k in 0..center.len() as i32 {
                    let dy = y as f64 - center[k as usize][0];
                    let dx = x as f64 - center[k as usize][1];
                    let dc = img[y as usize][x as usize] as f64 - center[k as usize][2];
                    if dy.abs() > (2 * step) as f64 || dx.abs() > (2 * step) as f64 {
                        continue;
                    }
                    let d = dc * dc + (dy * dy + dx * dx) * 2.0 / step as f64;
                    if d < low {
                        low = d;
                        best = k;
                    }
                }
                if label[y as usize][x as usize] != best {
                    moved += 1;
                }
                label[y as usize][x as usize] = best;
            }
        }
        if moved == 0 {
            break;
        }
        for k in 0..center.len() as i32 {
            let mut a: i32 = 0;
            let mut b: i32 = 0;
            let mut c: i32 = 0;
            let mut m: i32 = 0;
            for y in 0..n {
                for x in 0..n {
                    if label[y as usize][x as usize] != k {
                        continue;
                    }
                    a += y;
                    b += x;
                    c += img[y as usize][x as usize];
                    m += 1;
                }
            }
            if m > 0 {
                center[k as usize] = vec![a as f64 / m as f64, b as f64 / m as f64, c as f64 / m as f64];
            }
        }
    }
    label
}
```

```csharp
static List<List<int>> Slic(List<List<int>> img, int step, int rounds)
{
    int n = img.Count;
    List<List<int>> label = Enumerable.Range(0, n).Select(_ => Enumerable.Repeat(0, n).ToList()).ToList();
    var center = new List<List<double>>();
    for (int y = step / 2; y < n; y += step)
    {
        for (int x = step / 2; x < n; x += step)
        {
            center.Add(new List<double> { y + 0.0, x + 0.0, img[y][x] + 0.0 });
        }
    }
    for (int t = 0; t < rounds; t++)
    {
        int moved = 0;
        for (int y = 0; y < n; y++)
        {
            for (int x = 0; x < n; x++)
            {
                int best = 0;
                double low = 1e18;
                for (int k = 0; k < center.Count; k++)
                {
                    double dy = y - center[k][0];
                    double dx = x - center[k][1];
                    double dc = img[y][x] - center[k][2];
                    if (Math.Abs(dy) > 2 * step || Math.Abs(dx) > 2 * step)
                    {
                        continue;
                    }
                    double d = dc * dc + (dy * dy + dx * dx) * 2 / step;
                    if (d < low)
                    {
                        low = d;
                        best = k;
                    }
                }
                if (label[y][x] != best)
                {
                    moved++;
                }
                label[y][x] = best;
            }
        }
        if (moved == 0)
        {
            break;
        }
        for (int k = 0; k < center.Count; k++)
        {
            int a = 0;
            int b = 0;
            int c = 0;
            int m = 0;
            for (int y = 0; y < n; y++)
            {
                for (int x = 0; x < n; x++)
                {
                    if (label[y][x] != k)
                    {
                        continue;
                    }
                    a += y;
                    b += x;
                    c += img[y][x];
                    m++;
                }
            }
            if (m > 0)
            {
                center[k] = new List<double> { (double)a / m, (double)b / m, (double)c / m };
            }
        }
    }
    return label;
}
```
