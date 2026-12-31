---
name: ヴァマナの枝刈り(遠い道も残す)
category: 情報検索・ランキング
subcategory: 近似検索
complexity: "1 点が O(候補の数²)"
summary: 近い点へつないだら、「その点を通れば十分近づける」相手を消し、近い道と遠い道の両方を少ない本数で残す。
---

## 概要

何十億もの点の近くを探すとき、網をメモリーに置ききれず、ディスクを読む回数を減らしたい。2019 年、スブラマニヤたちの DiskANN は、枝を α 倍だけ甘く残す枝刈りで、一気に近づける長い枝を混ぜた網を作り、少ない読みで正確に探せるようにした。

## 仕組み

1. 候補を近い順に並べる
2. いちばん近い点 a へつなぐ
3. α × (a からの距離) が、自分からの距離以下になる候補を消す
4. つなぐ数が上限になるまでくり返す

## 特性・トレードオフ

- **α = 1**: 近い枝ばかりが残る
- **α = 1.2〜1.4**: 長い枝が残り、少ない歩数で届く

## 実装例

`robustPrune([[0,0],[1,0.4],[1.6,0.8],[2.6,1],[-0.6,1.2],[-1.2,2.2],[0.4,-1.4],[0.8,-2.6],[-1.8,-0.6],[-3,-1.2],[3.4,-1.6]],1.3,6)` の結果は `[1,4,6,8,10]`(図と同じ入力)。

```python
import math

def robust_prune(pts: list[list[float]], alpha: float, limit: int) -> list[int]:
    left: list[int] = []
    for i in range(1, len(pts)):
        left.append(i)
    left.sort(key=lambda i: math.hypot(pts[i][0], pts[i][1]))
    out: list[int] = []
    while len(left) > 0 and len(out) < limit:
        a = left[0]
        keep: list[int] = []
        out.append(a)
        for i in left:
            if i == a:
                continue
            via = math.hypot(pts[a][0] - pts[i][0], pts[a][1] - pts[i][1])
            own = math.hypot(pts[i][0], pts[i][1])
            if alpha * via > own:
                keep.append(i)
        left = keep
    return out
```

```typescript
function robustPrune(pts: number[][], alpha: number, limit: number): number[] {
  let left: number[] = [];
  for (let i = 1; i < pts.length; i++) {
    left.push(i);
  }
  left.sort((x, y) => Math.hypot(pts[x][0], pts[x][1]) - Math.hypot(pts[y][0], pts[y][1]));
  const out: number[] = [];
  while (left.length > 0 && out.length < limit) {
    const a = left[0];
    const keep: number[] = [];
    out.push(a);
    for (const i of left) {
      if (i === a) {
        continue;
      }
      const via = Math.hypot(pts[a][0] - pts[i][0], pts[a][1] - pts[i][1]);
      const own = Math.hypot(pts[i][0], pts[i][1]);
      if (alpha * via > own) {
        keep.push(i);
      }
    }
    left = keep;
  }
  return out;
}
```

```cpp
#include <algorithm>
#include <cmath>
#include <vector>

std::vector<int> robustPrune(const std::vector<std::vector<double>>& pts, double alpha, int limit) {
    std::vector<int> left;
    for (int i = 1; i < (int)pts.size(); i++) {
        left.push_back(i);
    }
    std::stable_sort(left.begin(), left.end(), [&](const auto& x, const auto& y) { return std::hypot(pts[x][0], pts[x][1]) < std::hypot(pts[y][0], pts[y][1]); });
    std::vector<int> out;
    while ((int)left.size() > 0 && (int)out.size() < limit) {
        int a = left[0];
        std::vector<int> keep;
        out.push_back(a);
        for (int i : left) {
            if (i == a) {
                continue;
            }
            double via = std::hypot(pts[a][0] - pts[i][0], pts[a][1] - pts[i][1]);
            double own = std::hypot(pts[i][0], pts[i][1]);
            if (alpha * via > own) {
                keep.push_back(i);
            }
        }
        left = keep;
    }
    return out;
}
```

```rust
fn robust_prune(pts: &[Vec<f64>], alpha: f64, limit: i32) -> Vec<i32> {
    let mut left: Vec<i32> = vec![];
    for i in 1..pts.len() as i32 {
        left.push(i);
    }
    left.sort_by(|&x, &y| pts[x as usize][0].hypot(pts[x as usize][1]).partial_cmp(&pts[y as usize][0].hypot(pts[y as usize][1])).unwrap());
    let mut out: Vec<i32> = vec![];
    while left.len() as i32 > 0 && (out.len() as i32) < limit {
        let a = left[0];
        let mut keep: Vec<i32> = vec![];
        out.push(a);
        for &i in &left {
            if i == a {
                continue;
            }
            let via = (pts[a as usize][0] - pts[i as usize][0]).hypot(pts[a as usize][1] - pts[i as usize][1]);
            let own = pts[i as usize][0].hypot(pts[i as usize][1]);
            if alpha * via > own {
                keep.push(i);
            }
        }
        left = keep.clone();
    }
    out
}
```

```csharp
static List<int> RobustPrune(List<List<double>> pts, double alpha, int limit)
{
    var left = new List<int>();
    for (int i = 1; i < pts.Count; i++)
    {
        left.Add(i);
    }
    left = left.OrderBy(i => Math.Sqrt(pts[i][0] * pts[i][0] + pts[i][1] * pts[i][1])).ToList();
    var @out = new List<int>();
    while (left.Count > 0 && @out.Count < limit)
    {
        int a = left[0];
        var keep = new List<int>();
        @out.Add(a);
        foreach (int i in left)
        {
            if (i == a)
            {
                continue;
            }
            double via = Math.Sqrt((pts[a][0] - pts[i][0]) * (pts[a][0] - pts[i][0]) + (pts[a][1] - pts[i][1]) * (pts[a][1] - pts[i][1]));
            double own = Math.Sqrt(pts[i][0] * pts[i][0] + pts[i][1] * pts[i][1]);
            if (alpha * via > own)
            {
                keep.Add(i);
            }
        }
        left = keep;
    }
    return @out;
}
```
