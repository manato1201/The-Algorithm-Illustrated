---
name: ハフ変換で円を探す
category: コンピュータビジョン
subcategory: エッジ・特徴検出
complexity: O(輪郭の点 × 角度)
summary: 輪郭の点のそれぞれが「自分から半径 r だけ離れた所」に投票すると、本当の円の中心に票が集まる。
---

## 概要

1962 年にハフが特許を取った、直線を投票で探す方法は、式で書ける形なら何にでも使える。円の場合は、輪郭の点から半径の分だけ離れた輪を描いて投票する。輪郭が途切れていたり、よけいな点が混ざっていたりしても、票の多さで見つけられるのが強み。硬貨や目の検出に使われる。

## 仕組み

1. 輪郭の点を集める
2. 点ごとに、半径 r の輪の上のマスへ 1 票ずつ入れる
3. 票のいちばん多いマスが中心
4. 半径が分からなければ、r を変えてくり返す

## 特性・トレードオフ

- **強み**: 輪郭が欠けていても見つかる
- **速くするには**: 輪郭の向きを使い、輪の代わりに 2 点だけに投票する

## 実装例

`houghCircle([[2,5],[8,5],[5,2],[5,8],[3,3],[7,7],[3,7],[1,9],[9,1]],3,11)` の結果は `[5,5]`(図と同じ入力)。

```python
import math

def hough_circle(edge: list[list[int]], radius: int, n: int) -> list[int]:
    vote = [[0] * n for _ in range(n)]
    br = 0
    bc = 0
    for r, c in edge:
        for y in range(n):
            for x in range(n):
                d = math.hypot(y - r, x - c)
                if abs(d - radius) < 0.5:
                    vote[y][x] += 1
                    if vote[y][x] > vote[br][bc]:
                        br = y
                        bc = x
    return [br, bc]
```

```typescript
function houghCircle(edge: number[][], radius: number, n: number): number[] {
  const vote = Array.from({ length: n }, () => Array<number>(n).fill(0));
  let br = 0;
  let bc = 0;
  for (const [r, c] of edge) {
    for (let y = 0; y < n; y++) {
      for (let x = 0; x < n; x++) {
        const d = Math.hypot(y - r, x - c);
        if (Math.abs(d - radius) < 0.5) {
          vote[y][x]++;
          if (vote[y][x] > vote[br][bc]) {
            br = y;
            bc = x;
          }
        }
      }
    }
  }
  return [br, bc];
}
```

```cpp
#include <cmath>
#include <vector>

std::vector<int> houghCircle(const std::vector<std::vector<int>>& edge, int radius, int n) {
    std::vector<std::vector<int>> vote(n, std::vector<int>(n, 0));
    int br = 0;
    int bc = 0;
    for (const auto& item : edge) {
        int r = item[0], c = item[1];
        for (int y = 0; y < n; y++) {
            for (int x = 0; x < n; x++) {
                double d = std::hypot(y - r, x - c);
                if (std::abs(d - radius) < 0.5) {
                    vote[y][x]++;
                    if (vote[y][x] > vote[br][bc]) {
                        br = y;
                        bc = x;
                    }
                }
            }
        }
    }
    return std::vector<int>{br, bc};
}
```

```rust
fn hough_circle(edge: &[Vec<i32>], radius: i32, n: i32) -> Vec<i32> {
    let mut vote = vec![vec![0; n as usize]; n as usize];
    let mut br: i32 = 0;
    let mut bc: i32 = 0;
    for item in edge {
        let (r, c) = (item[0], item[1]);
        for y in 0..n {
            for x in 0..n {
                let d = ((y - r) as f64).hypot((x - c) as f64);
                if (d - radius as f64).abs() < 0.5 {
                    vote[y as usize][x as usize] += 1;
                    if vote[y as usize][x as usize] > vote[br as usize][bc as usize] {
                        br = y;
                        bc = x;
                    }
                }
            }
        }
    }
    vec![br, bc]
}
```

```csharp
static List<int> HoughCircle(List<List<int>> edge, int radius, int n)
{
    List<List<int>> vote = Enumerable.Range(0, n).Select(_ => Enumerable.Repeat(0, n).ToList()).ToList();
    int br = 0;
    int bc = 0;
    foreach (var item in edge)
    {
        int r = item[0], c = item[1];
        for (int y = 0; y < n; y++)
        {
            for (int x = 0; x < n; x++)
            {
                double d = Math.Sqrt((y - r) * (y - r) + (x - c) * (x - c));
                if (Math.Abs(d - radius) < 0.5)
                {
                    vote[y][x]++;
                    if (vote[y][x] > vote[br][bc])
                    {
                        br = y;
                        bc = x;
                    }
                }
            }
        }
    }
    return new List<int> { br, bc };
}
```
