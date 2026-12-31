---
name: ブレンドシェイプ
category: CG・3Dレンダリング
subcategory: アニメーション
complexity: O(頂点の数 × 形の数)
summary: 「ふつうの顔との差」を表情ごとに持ち、割合を掛けて足すだけで、笑いながら驚く顔も作れるようにする。
---

## 概要

顔は骨で動かしにくい。1972 年ごろ、パークは、いくつかの表情の形を作っておき、頂点の場所を混ぜて顔を動かした。差だけを持って足す形にすると、口と目を別々に動かせる。1988 年の短編から映画に使われ、いまも表情の作り方の中心にある。

## 仕組み

1. ふつうの顔と、表情ごとの差を用意する
2. 差に割合を掛けて、全部を足す
3. 時間に合わせて割合を動かす

## 特性・トレードオフ

- **計算量**: 動く頂点だけを持てば、ぐっと軽くなる
- **注意**: 差を足しすぎると、形が崩れる組もある

## 実装例

`blendShape([[1,6],[2,6.4],[3,6],[6,6],[7,6.4],[8,6],[2.5,2],[3.7,1.6],[4.5,1.5],[5.3,1.6],[6.5,2],[4.5,2.2]],16)` の結果は `[[1,6],[2,7.3],[3,6],[6,6],[7,7.3],[8,6],[1.9,3],[3.5,0.7],[4.5,0.4],[5.5,0.7],[7.1,3],[4.5,2.2]]`(図と同じ入力)。

```python
import math

def blend_shape(face: list[list[float]], steps: int) -> list[list[float]]:
    # 差は [どの点, 横, 縦]
    smile = [[6, -0.6, 1.0], [7, -0.2, 0.0], [9, 0.2, 0.0], [10, 0.6, 1.0]]
    wow = [[1, 0.0, 0.9], [4, 0.0, 0.9], [7, 0.0, -0.9], [8, 0.0, -1.1], [9, 0.0, -0.9]]
    now: list[list[float]] = []
    for t in range(steps + 1):
        a = min(1.0, 2 * t / steps)
        b = max(0.0, 2 * t / steps - 1)
        now = []
        for p in face:
            now.append(p[:])
        for i, x, y in smile:
            now[math.floor(i)][0] += a * x
            now[math.floor(i)][1] += a * y
        for i, x, y in wow:
            now[math.floor(i)][0] += b * x
            now[math.floor(i)][1] += b * y
    return now
```

```typescript
function blendShape(face: number[][], steps: number): number[][] {
  // 差は [どの点, 横, 縦]
  const smile = [[6, -0.6, 1.0], [7, -0.2, 0.0], [9, 0.2, 0.0], [10, 0.6, 1.0]];
  const wow = [[1, 0.0, 0.9], [4, 0.0, 0.9], [7, 0.0, -0.9], [8, 0.0, -1.1], [9, 0.0, -0.9]];
  let now: number[][] = [];
  for (let t = 0; t <= steps; t++) {
    const a = Math.min(1.0, 2 * t / steps);
    const b = Math.max(0.0, 2 * t / steps - 1);
    now = [];
    for (const p of face) {
      now.push([...p]);
    }
    for (const [i, x, y] of smile) {
      now[Math.floor(i)][0] += a * x;
      now[Math.floor(i)][1] += a * y;
    }
    for (const [i, x, y] of wow) {
      now[Math.floor(i)][0] += b * x;
      now[Math.floor(i)][1] += b * y;
    }
  }
  return now;
}
```

```cpp
#include <algorithm>
#include <cmath>
#include <vector>

std::vector<std::vector<double>> blendShape(const std::vector<std::vector<double>>& face, int steps) {
    // 差は [どの点, 横, 縦]
    std::vector<std::vector<double>> smile = {std::vector<double>{6.0, -0.6, 1.0}, std::vector<double>{7.0, -0.2, 0.0}, std::vector<double>{9.0, 0.2, 0.0}, std::vector<double>{10.0, 0.6, 1.0}};
    std::vector<std::vector<double>> wow = {std::vector<double>{1.0, 0.0, 0.9}, std::vector<double>{4.0, 0.0, 0.9}, std::vector<double>{7.0, 0.0, -0.9}, std::vector<double>{8.0, 0.0, -1.1}, std::vector<double>{9.0, 0.0, -0.9}};
    std::vector<std::vector<double>> now;
    for (int t = 0; t <= steps; t++) {
        double a = std::min(1.0, (double)(2 * t) / steps);
        double b = std::max(0.0, (double)(2 * t) / steps - 1);
        now = std::vector<std::vector<double>>{};
        for (const std::vector<double>& p : face) {
            now.push_back(p);
        }
        for (const auto& item : smile) {
            double i = item[0], x = item[1], y = item[2];
            now[(int)std::floor(i)][0] += a * x;
            now[(int)std::floor(i)][1] += a * y;
        }
        for (const auto& item2 : wow) {
            double i = item2[0], x = item2[1], y = item2[2];
            now[(int)std::floor(i)][0] += b * x;
            now[(int)std::floor(i)][1] += b * y;
        }
    }
    return now;
}
```

```rust
fn blend_shape(face: &[Vec<f64>], steps: i32) -> Vec<Vec<f64>> {
    // 差は [どの点, 横, 縦]
    let smile: Vec<Vec<f64>> = vec![vec![6.0, -0.6, 1.0], vec![7.0, -0.2, 0.0], vec![9.0, 0.2, 0.0], vec![10.0, 0.6, 1.0]];
    let wow: Vec<Vec<f64>> = vec![vec![1.0, 0.0, 0.9], vec![4.0, 0.0, 0.9], vec![7.0, 0.0, -0.9], vec![8.0, 0.0, -1.1], vec![9.0, 0.0, -0.9]];
    let mut now: Vec<Vec<f64>> = vec![];
    for t in 0..=steps {
        let a = 1.0_f64.min((2 * t) as f64 / steps as f64);
        let b = 0.0_f64.max((2 * t) as f64 / steps as f64 - 1.0);
        now = vec![];
        for p in face {
            now.push(p.clone());
        }
        for item in &smile {
            let (i, x, y) = (item[0], item[1], item[2]);
            now[(i.floor() as i32) as usize][0] += a * x;
            now[(i.floor() as i32) as usize][1] += a * y;
        }
        for item in &wow {
            let (i, x, y) = (item[0], item[1], item[2]);
            now[(i.floor() as i32) as usize][0] += b * x;
            now[(i.floor() as i32) as usize][1] += b * y;
        }
    }
    now
}
```

```csharp
static List<List<double>> BlendShape(List<List<double>> face, int steps)
{
    // 差は [どの点, 横, 縦]
    var smile = new List<List<double>> { new List<double> { 6.0, -0.6, 1.0 }, new List<double> { 7.0, -0.2, 0.0 }, new List<double> { 9.0, 0.2, 0.0 }, new List<double> { 10.0, 0.6, 1.0 } };
    var wow = new List<List<double>> { new List<double> { 1.0, 0.0, 0.9 }, new List<double> { 4.0, 0.0, 0.9 }, new List<double> { 7.0, 0.0, -0.9 }, new List<double> { 8.0, 0.0, -1.1 }, new List<double> { 9.0, 0.0, -0.9 } };
    var now = new List<List<double>>();
    for (int t = 0; t <= steps; t++)
    {
        double a = Math.Min(1.0, (double)(2 * t) / steps);
        double b = Math.Max(0.0, (double)(2 * t) / steps - 1);
        now = new List<List<double>>();
        foreach (List<double> p in face)
        {
            now.Add(new List<double>(p));
        }
        foreach (var item in smile)
        {
            double i = item[0], x = item[1], y = item[2];
            now[(int)Math.Floor(i)][0] += a * x;
            now[(int)Math.Floor(i)][1] += a * y;
        }
        foreach (var item2 in wow)
        {
            double i = item2[0], x = item2[1], y = item2[2];
            now[(int)Math.Floor(i)][0] += b * x;
            now[(int)Math.Floor(i)][1] += b * y;
        }
    }
    return now;
}
```
