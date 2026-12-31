---
name: 欠けた所の修復(まわりからしみこませる)
category: コンピュータビジョン
subcategory: 画像変換
complexity: O(回数 × 欠けた画素)
summary: 写真の傷や消したい文字の所を、まわりの画素の平均で何度も置きかえ、外側の色をなめらかにしみこませて埋める。
---

## 概要

絵の修復家は、傷の外側から内側へ向かって、色と線を延ばしていく。2000 年、ベルタルミオたちは、その手つきを、熱が広がるような式にして写真の修復に使った。いまの「消しゴム」機能の出発点。小さな傷にはこれで十分で、広い所には、似た模様を写してくる方法を使う。

## 仕組み

1. 欠けた画素に印を付ける
2. 欠けた画素を、上下左右の平均で置きかえる
3. 変わらなくなるまでくり返す

## 特性・トレードオフ

- **苦手**: 広い穴は、模様のない、ぼやけた色で埋まる

## 実装例

`inpaint([[2,2,3,4,5,6],[2,-1,-1,4,5,6],[2,3,-1,-1,5,6],[2,3,3,-1,-1,7],[3,3,4,5,-1,7],[3,4,4,5,6,7]],60)` の結果は `[[2,2,3,4,5,6],[2,2.5568,3.2284,4,5,6],[2,3,3.3572,4.2009,5,6],[2,3,3,4.4467,5.5858,7],[3,3,4,5,5.8964,7],[3,4,4,5,6,7]]`(図と同じ入力)。

```python
def inpaint(img: list[list[float]], rounds: int) -> list[list[float]]:
    n = len(img)
    a = [row[:] for row in img]
    hole: list[list[int]] = []
    for r in range(n):
        for c in range(n):
            if a[r][c] < 0:
                hole.append([r, c])
                a[r][c] = 0
    for t in range(1, rounds + 1):
        most = 0.0
        for r, c in hole:
            v = (a[r - 1][c] + a[r + 1][c] + a[r][c - 1] + a[r][c + 1]) / 4
            most = max(most, abs(v - a[r][c]))
            a[r][c] = v
        if most < 0.001:
            break
    return a
```

```typescript
function inpaint(img: number[][], rounds: number): number[][] {
  const n = img.length;
  const a = img.map((row) => [...row]);
  const hole: number[][] = [];
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      if (a[r][c] < 0) {
        hole.push([r, c]);
        a[r][c] = 0;
      }
    }
  }
  for (let t = 1; t <= rounds; t++) {
    let most = 0.0;
    for (const [r, c] of hole) {
      const v = (a[r - 1][c] + a[r + 1][c] + a[r][c - 1] + a[r][c + 1]) / 4;
      most = Math.max(most, Math.abs(v - a[r][c]));
      a[r][c] = v;
    }
    if (most < 0.001) {
      break;
    }
  }
  return a;
}
```

```cpp
#include <algorithm>
#include <cmath>
#include <vector>

std::vector<std::vector<double>> inpaint(const std::vector<std::vector<double>>& img, int rounds) {
    int n = (int)img.size();
    std::vector<std::vector<double>> a = img;
    std::vector<std::vector<int>> hole;
    for (int r = 0; r < n; r++) {
        for (int c = 0; c < n; c++) {
            if (a[r][c] < 0) {
                hole.push_back(std::vector<int>{r, c});
                a[r][c] = 0.0;
            }
        }
    }
    for (int t = 1; t <= rounds; t++) {
        double most = 0.0;
        for (const auto& item : hole) {
            int r = item[0], c = item[1];
            double v = (a[r - 1][c] + a[r + 1][c] + a[r][c - 1] + a[r][c + 1]) / 4;
            most = std::max(most, std::abs(v - a[r][c]));
            a[r][c] = v;
        }
        if (most < 0.001) {
            break;
        }
    }
    return a;
}
```

```rust
fn inpaint(img: &[Vec<f64>], rounds: i32) -> Vec<Vec<f64>> {
    let n = img.len() as i32;
    let mut a = img.to_vec();
    let mut hole: Vec<Vec<i32>> = vec![];
    for r in 0..n {
        for c in 0..n {
            if a[r as usize][c as usize] < 0.0 {
                hole.push(vec![r, c]);
                a[r as usize][c as usize] = 0.0;
            }
        }
    }
    for t in 1..=rounds {
        let mut most: f64 = 0.0;
        for item in &hole {
            let (r, c) = (item[0], item[1]);
            let v = (a[(r - 1) as usize][c as usize] + a[(r + 1) as usize][c as usize] + a[r as usize][(c - 1) as usize] + a[r as usize][(c + 1) as usize]) / 4.0;
            most = most.max((v - a[r as usize][c as usize]).abs());
            a[r as usize][c as usize] = v;
        }
        if most < 0.001 {
            break;
        }
    }
    a
}
```

```csharp
static List<List<double>> Inpaint(List<List<double>> img, int rounds)
{
    int n = img.Count;
    List<List<double>> a = img.Select(row => new List<double>(row)).ToList();
    var hole = new List<List<int>>();
    for (int r = 0; r < n; r++)
    {
        for (int c = 0; c < n; c++)
        {
            if (a[r][c] < 0)
            {
                hole.Add(new List<int> { r, c });
                a[r][c] = 0.0;
            }
        }
    }
    for (int t = 1; t <= rounds; t++)
    {
        double most = 0.0;
        foreach (var item in hole)
        {
            int r = item[0], c = item[1];
            double v = (a[r - 1][c] + a[r + 1][c] + a[r][c - 1] + a[r][c + 1]) / 4;
            most = Math.Max(most, Math.Abs(v - a[r][c]));
            a[r][c] = v;
        }
        if (most < 0.001)
        {
            break;
        }
    }
    return a;
}
```
