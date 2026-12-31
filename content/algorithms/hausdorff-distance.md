---
name: ハウスドルフ距離
category: 計算幾何
subcategory: 分割統治・走査
complexity: O(nm)
summary: "2 つの点の集まりが、いちばん離れているところでどれだけ違うかを測る。"
---

## 概要

2 つの形が似ているかを 1 つの数で表したい。「A の点のうち、B から最も遠いもの」の距離と、その逆の、大きい方を取る。どちらか一方だけだと、片方にしかない飛び出しを見逃す。形の比較や、画像の型合わせに使われる。

## 仕組み

1. A の点ごとに、B のいちばん近い点までの距離を求める
2. その中の最大が、A から B への距離
3. 逆向きも求め、大きい方を答えにする

## 特性・トレードオフ

- **計算量**: 素朴には O(nm)。空間の木を使えば速くなる
- **弱点**: 1 つの外れた点で大きくなる(平均や上位 k 番目を使う形もある)

## 実装例

`hausdorff([[1,1],[3,6],[5,2],[7,5]],[[2,2],[4,5],[6,3],[9,8]])` の結果は `3.6056`(図と同じ入力)。

```python
import math

def hausdorff(a: list[list[int]], b: list[list[int]]) -> float:
    worst = 0
    for side in range(2):
        from_ = a if side == 0 else b
        to = b if side == 0 else a
        for p in from_:
            near2 = 10**9
            for q in to:
                d = (p[0] - q[0]) * (p[0] - q[0]) + (p[1] - q[1]) * (p[1] - q[1])
                near2 = min(near2, d)
            worst = max(worst, near2)
    return math.sqrt(worst)
```

```typescript
function hausdorff(a: number[][], b: number[][]): number {
  let worst = 0;
  for (let side = 0; side < 2; side++) {
    const from = side === 0 ? a : b;
    const to = side === 0 ? b : a;
    for (const p of from) {
      let near2 = 1e9;
      for (const q of to) {
        const d = (p[0] - q[0]) * (p[0] - q[0]) + (p[1] - q[1]) * (p[1] - q[1]);
        near2 = Math.min(near2, d);
      }
      worst = Math.max(worst, near2);
    }
  }
  return Math.sqrt(worst);
}
```

```cpp
#include <algorithm>
#include <cmath>
#include <vector>

double hausdorff(const std::vector<std::vector<int>>& a, const std::vector<std::vector<int>>& b) {
    int worst = 0;
    for (int side = 0; side < 2; side++) {
        std::vector<std::vector<int>> from = side == 0 ? a : b;
        std::vector<std::vector<int>> to = side == 0 ? b : a;
        for (const std::vector<int>& p : from) {
            int near2 = 1000000000;
            for (const std::vector<int>& q : to) {
                int d = (p[0] - q[0]) * (p[0] - q[0]) + (p[1] - q[1]) * (p[1] - q[1]);
                near2 = std::min(near2, d);
            }
            worst = std::max(worst, near2);
        }
    }
    return std::sqrt(worst);
}
```

```rust
fn hausdorff(a: &[Vec<i32>], b: &[Vec<i32>]) -> f64 {
    let mut worst: i32 = 0;
    for side in 0..2 {
        let from = if side == 0 { a.to_vec() } else { b.to_vec() };
        let to = if side == 0 { b.to_vec() } else { a.to_vec() };
        for p in &from {
            let mut near2 = 1_000_000_000;
            for q in &to {
                let d = (p[0] - q[0]) * (p[0] - q[0]) + (p[1] - q[1]) * (p[1] - q[1]);
                near2 = near2.min(d);
            }
            worst = worst.max(near2);
        }
    }
    (worst as f64).sqrt()
}
```

```csharp
static double Hausdorff(List<List<int>> a, List<List<int>> b)
{
    int worst = 0;
    for (int side = 0; side < 2; side++)
    {
        List<List<int>> from = side == 0 ? a : b;
        List<List<int>> to = side == 0 ? b : a;
        foreach (List<int> p in from)
        {
            int near2 = 1_000_000_000;
            foreach (List<int> q in to)
            {
                int d = (p[0] - q[0]) * (p[0] - q[0]) + (p[1] - q[1]) * (p[1] - q[1]);
                near2 = Math.Min(near2, d);
            }
            worst = Math.Max(worst, near2);
        }
    }
    return Math.Sqrt(worst);
}
```
