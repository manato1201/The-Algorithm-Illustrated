---
name: SMOTE(少ない種類を補う)
category: 機械学習
subcategory: 教師なし学習
complexity: O(増やす数 × 少ない種類の数)
summary: 数の少ない種類の点と、その近くの仲間を結ぶ線の上に新しい点を作り、片寄ったデータを補う。
---

## 概要

不正な取引は全体の 0.1% もないので、「全部正常」と答えるだけで 99.9% 当たってしまう。同じ点を写して増やすと、その点だけを覚えこむ。2002 年、チャウラたちは、近い仲間との間に新しい点を作れば、少ない種類の広がりを自然に太らせられることを示した。

## 仕組み

1. 少ない種類から 1 点を選ぶ
2. 同じ種類の中の、近い k 点から 1 つをくじで選ぶ
3. 2 点を結ぶ線の上のどこかに、新しい点を置く

## 特性・トレードオフ

- **長所**: 同じ点の写しより、境目が広がる
- **注意**: 別の種類が混じる所にも点を作ってしまう。試験用のデータには使わない

## 実装例

`smote(6,14,3,8)` の結果は `20`(図と同じ入力)。

```python
import math

def smote(few: int, make: int, k: int, seed: int) -> int:
    pts: list[list[float]] = []
    s = seed
    for i in range(24):
        s = s * 16807 % 2147483647
        x = 0.4 + s / 2147483647 * 3.0
        s = s * 16807 % 2147483647
        y = 0.4 + s / 2147483647 * 5.0
        if i >= few:
            pass
        else:
            pts.append([4.2 + x * 0.6, 1 + y * 0.7])
    for t in range(1, make + 1):
        s = s * 16807 % 2147483647
        i = s // 64 % few
        order = list(range(few))
        order.sort(key=lambda j: math.hypot(pts[i][0] - pts[j][0], pts[i][1] - pts[j][1]))
        s = s * 16807 % 2147483647
        j = order[1 + s // 64 % k]
        s = s * 16807 % 2147483647
        w = s / 2147483647
        x = pts[i][0] + w * (pts[j][0] - pts[i][0])
        y = pts[i][1] + w * (pts[j][1] - pts[i][1])
        pts.append([x, y])
    return len(pts)
```

```typescript
function smote(few: number, make: number, k: number, seed: number): number {
  const pts: number[][] = [];
  let s = seed;
  for (let i = 0; i < 24; i++) {
    s = (s * 16807) % 2147483647;
    const x = 0.4 + s / 2147483647 * 3.0;
    s = (s * 16807) % 2147483647;
    const y = 0.4 + s / 2147483647 * 5.0;
    if (i >= few) {
    } else {
      pts.push([4.2 + x * 0.6, 1 + y * 0.7]);
    }
  }
  for (let t = 1; t <= make; t++) {
    s = (s * 16807) % 2147483647;
    const i = Math.floor(s / 64) % few;
    const order = Array.from({ length: few }, (_, i) => i);
    order.sort((x, y) => Math.hypot(pts[i][0] - pts[x][0], pts[i][1] - pts[x][1]) - Math.hypot(pts[i][0] - pts[y][0], pts[i][1] - pts[y][1]));
    s = (s * 16807) % 2147483647;
    const j = order[1 + Math.floor(s / 64) % k];
    s = (s * 16807) % 2147483647;
    const w = s / 2147483647;
    const x = pts[i][0] + w * (pts[j][0] - pts[i][0]);
    const y = pts[i][1] + w * (pts[j][1] - pts[i][1]);
    pts.push([x, y]);
  }
  return pts.length;
}
```

```cpp
#include <algorithm>
#include <cmath>
#include <numeric>
#include <vector>

// 0, 1, …, n-1
std::vector<long long> range(long long n) {
    std::vector<long long> v(n);
    std::iota(v.begin(), v.end(), 0);
    return v;
}

long long smote(long long few, long long make, long long k, long long seed) {
    std::vector<std::vector<double>> pts;
    long long s = seed;
    for (long long i = 0; i < 24; i++) {
        s = s * 16807 % 2147483647;
        double x = 0.4 + s / 2147483647.0 * 3.0;
        s = s * 16807 % 2147483647;
        double y = 0.4 + s / 2147483647.0 * 5.0;
        if (i >= few) {
        } else {
            pts.push_back(std::vector<double>{4.2 + x * 0.6, 1 + y * 0.7});
        }
    }
    for (long long t = 1; t <= make; t++) {
        s = s * 16807 % 2147483647;
        long long i = s / 64 % few;
        std::vector<long long> order = range(few);
        std::stable_sort(order.begin(), order.end(), [&](const auto& x, const auto& y) { return std::hypot(pts[i][0] - pts[x][0], pts[i][1] - pts[x][1]) < std::hypot(pts[i][0] - pts[y][0], pts[i][1] - pts[y][1]); });
        s = s * 16807 % 2147483647;
        long long j = order[1 + s / 64 % k];
        s = s * 16807 % 2147483647;
        double w = s / 2147483647.0;
        double x = pts[i][0] + w * (pts[j][0] - pts[i][0]);
        double y = pts[i][1] + w * (pts[j][1] - pts[i][1]);
        pts.push_back(std::vector<double>{x, y});
    }
    return (long long)pts.size();
}
```

```rust
fn smote(few: i64, make: i64, k: i64, seed: i64) -> i64 {
    let mut pts: Vec<Vec<f64>> = vec![];
    let mut s = seed;
    for i in 0..24 {
        s = s * 16807 % 2147483647;
        let x = 0.4 + s as f64 / 2147483647.0 * 3.0;
        s = s * 16807 % 2147483647;
        let y = 0.4 + s as f64 / 2147483647.0 * 5.0;
        if i >= few {
        } else {
            pts.push(vec![4.2 + x * 0.6, 1.0 + y * 0.7]);
        }
    }
    for t in 1..=make {
        s = s * 16807 % 2147483647;
        let mut i = s / 64 % few;
        let mut order = (0..few).collect::<Vec<i64>>();
        order.sort_by(|&x, &y| (pts[i as usize][0] - pts[x as usize][0]).hypot(pts[i as usize][1] - pts[x as usize][1]).partial_cmp(&(pts[i as usize][0] - pts[y as usize][0]).hypot(pts[i as usize][1] - pts[y as usize][1])).unwrap());
        s = s * 16807 % 2147483647;
        let j = order[(1 + s / 64 % k) as usize];
        s = s * 16807 % 2147483647;
        let w = s as f64 / 2147483647.0;
        let x = pts[i as usize][0] + w * (pts[j as usize][0] - pts[i as usize][0]);
        let y = pts[i as usize][1] + w * (pts[j as usize][1] - pts[i as usize][1]);
        pts.push(vec![x, y]);
    }
    pts.len() as i64
}
```

```csharp
static long Smote(long few, long make, long k, long seed)
{
    var pts = new List<List<double>>();
    long s = seed;
    for (long i = 0; i < 24; i++)
    {
        s = s * 16807 % 2147483647;
        double x = 0.4 + s / 2147483647.0 * 3.0;
        s = s * 16807 % 2147483647;
        double y = 0.4 + s / 2147483647.0 * 5.0;
        if (i >= few)
        {
        }
        else
        {
            pts.Add(new List<double> { 4.2 + x * 0.6, 1 + y * 0.7 });
        }
    }
    for (long t = 1; t <= make; t++)
    {
        s = s * 16807 % 2147483647;
        long i = s / 64 % few;
        List<long> order = Enumerable.Range(0, (int)few).Select(i => (long)i).ToList();
        order = order.OrderBy(j2 => Math.Sqrt((pts[(int)i][0] - pts[(int)j2][0]) * (pts[(int)i][0] - pts[(int)j2][0]) + (pts[(int)i][1] - pts[(int)j2][1]) * (pts[(int)i][1] - pts[(int)j2][1]))).ToList();
        s = s * 16807 % 2147483647;
        long j = order[(int)(1 + s / 64 % k)];
        s = s * 16807 % 2147483647;
        double w = s / 2147483647.0;
        double x = pts[(int)i][0] + w * (pts[(int)j][0] - pts[(int)i][0]);
        double y = pts[(int)i][1] + w * (pts[(int)j][1] - pts[(int)i][1]);
        pts.Add(new List<double> { x, y });
    }
    return pts.Count;
}
```
