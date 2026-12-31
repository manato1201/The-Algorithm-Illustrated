---
name: 自己学習(正解の少ない学習)
category: 機械学習
subcategory: 教師あり学習
complexity: O(回数 × 点の数)
summary: 自信のある予測を「仮の正解」として自分に教え、正解の付いた点が少しでも、かたまり全体へ広げる。
---

## 概要

正解の付いた写真は少ないが、付いていない写真は山ほどある。1995 年、ヤロウスキーは、多義語の意味を見分ける仕事で、自信のある答えだけを正解に加えて学び直すと、正解の多い場合に迫る成績が出ることを示した。いまの大きなモデルの学習でも、同じ考えが使われる。

## 仕組み

1. 少しの正解だけで学ぶ
2. まだの点を予測し、自信のあるものを正解に加える
3. 増えた正解で学び直す

## 特性・トレードオフ

- **長所**: 正解を付ける手間が減る
- **弱点**: 早い段階の間違いが、そのまま広がってしまう

## 実装例

`selfTraining(40,5)` の結果は `40`(図と同じ入力)。

```python
import math

def self_training(n: int, seed: int) -> int:
    pts: list[list[float]] = []
    label = [-1] * n
    s = seed
    right = 0
    for i in range(n):
        # 2 つの三日月が、かみ合った形
        a = i // 2 / (n / 2 - 1) * math.pi
        s = s * 16807 % 2147483647
        j = (s / 2147483647 - 0.5) * 0.16
        if i % 2 == 0:
            pts.append([math.cos(a) + j, math.sin(a) - j])
        else:
            pts.append([1 - math.cos(a) - j, 0.4 - math.sin(a) + j])
    label[0] = 0
    label[1] = 1
    for t in range(n - 2):
        best = 1e9
        a = -1
        b = -1
        for i in range(n):
            if label[i] >= 0:
                continue
            for j in range(n):
                if label[j] < 0:
                    continue
                d = math.hypot(pts[i][0] - pts[j][0], pts[i][1] - pts[j][1])
                if d < best:
                    best = d
                    a = i
                    b = j
        label[a] = label[b]
    for i in range(n):
        if label[i] == i % 2:
            right += 1
    return right
```

```typescript
function selfTraining(n: number, seed: number): number {
  const pts: number[][] = [];
  const label = Array<number>(n).fill(-1);
  let s = seed;
  let right = 0;
  for (let i = 0; i < n; i++) {
    // 2 つの三日月が、かみ合った形
    const a = Math.floor(i / 2) / (n / 2 - 1) * Math.PI;
    s = (s * 16807) % 2147483647;
    const j = (s / 2147483647 - 0.5) * 0.16;
    if (i % 2 === 0) {
      pts.push([Math.cos(a) + j, Math.sin(a) - j]);
    } else {
      pts.push([1 - Math.cos(a) - j, 0.4 - Math.sin(a) + j]);
    }
  }
  label[0] = 0;
  label[1] = 1;
  for (let t = 0; t < n - 2; t++) {
    let best = 1e9;
    let a = -1;
    let b = -1;
    for (let i = 0; i < n; i++) {
      if (label[i] >= 0) {
        continue;
      }
      for (let j = 0; j < n; j++) {
        if (label[j] < 0) {
          continue;
        }
        const d = Math.hypot(pts[i][0] - pts[j][0], pts[i][1] - pts[j][1]);
        if (d < best) {
          best = d;
          a = i;
          b = j;
        }
      }
    }
    label[a] = label[b];
  }
  for (let i = 0; i < n; i++) {
    if (label[i] === i % 2) {
      right++;
    }
  }
  return right;
}
```

```cpp
#include <cmath>
#include <numbers>
#include <vector>

long long selfTraining(long long n, long long seed) {
    std::vector<std::vector<double>> pts;
    std::vector<long long> label(n, -1);
    long long s = seed;
    long long right = 0;
    for (long long i = 0; i < n; i++) {
        // 2 つの三日月が、かみ合った形
        double a = i / 2 / (n / 2.0 - 1) * std::numbers::pi;
        s = s * 16807 % 2147483647;
        double j = (s / 2147483647.0 - 0.5) * 0.16;
        if (i % 2 == 0) {
            pts.push_back(std::vector<double>{std::cos(a) + j, std::sin(a) - j});
        } else {
            pts.push_back(std::vector<double>{1 - std::cos(a) - j, 0.4 - std::sin(a) + j});
        }
    }
    label[0] = 0;
    label[1] = 1;
    for (long long t = 0; t < n - 2; t++) {
        double best = 1e9;
        long long a = -1;
        long long b = -1;
        for (long long i = 0; i < n; i++) {
            if (label[i] >= 0) {
                continue;
            }
            for (long long j = 0; j < n; j++) {
                if (label[j] < 0) {
                    continue;
                }
                double d = std::hypot(pts[i][0] - pts[j][0], pts[i][1] - pts[j][1]);
                if (d < best) {
                    best = d;
                    a = i;
                    b = j;
                }
            }
        }
        label[a] = label[b];
    }
    for (long long i = 0; i < n; i++) {
        if (label[i] == i % 2) {
            right++;
        }
    }
    return right;
}
```

```rust
fn self_training(n: i64, seed: i64) -> i64 {
    let mut pts: Vec<Vec<f64>> = vec![];
    let mut label = vec![-1; n as usize];
    let mut s = seed;
    let mut right: i64 = 0;
    for i in 0..n {
        // 2 つの三日月が、かみ合った形
        let mut a = (i / 2) as f64 / (n as f64 / 2.0 - 1.0) * std::f64::consts::PI;
        s = s * 16807 % 2147483647;
        let mut j = (s as f64 / 2147483647.0 - 0.5) * 0.16;
        if i % 2 == 0 {
            pts.push(vec![a.cos() + j, a.sin() - j]);
        } else {
            pts.push(vec![1.0 - a.cos() - j, 0.4 - a.sin() + j]);
        }
    }
    label[0] = 0;
    label[1] = 1;
    for t in 0..n - 2 {
        let mut best: f64 = 1e9;
        let mut a: i64 = -1;
        let mut b: i64 = -1;
        for i in 0..n {
            if label[i as usize] >= 0 {
                continue;
            }
            for j in 0..n {
                if label[j as usize] < 0 {
                    continue;
                }
                let d = (pts[i as usize][0] - pts[j as usize][0]).hypot(pts[i as usize][1] - pts[j as usize][1]);
                if d < best {
                    best = d;
                    a = i;
                    b = j;
                }
            }
        }
        label[a as usize] = label[b as usize];
    }
    for i in 0..n {
        if label[i as usize] == i % 2 {
            right += 1;
        }
    }
    right
}
```

```csharp
static long SelfTraining(long n, long seed)
{
    var pts = new List<List<double>>();
    List<long> label = Enumerable.Repeat((long)-1, (int)n).ToList();
    long s = seed;
    long right = 0;
    for (long i = 0; i < n; i++)
    {
        // 2 つの三日月が、かみ合った形
        double a = i / 2 / (n / 2.0 - 1) * Math.PI;
        s = s * 16807 % 2147483647;
        double j = (s / 2147483647.0 - 0.5) * 0.16;
        if (i % 2 == 0)
        {
            pts.Add(new List<double> { Math.Cos(a) + j, Math.Sin(a) - j });
        }
        else
        {
            pts.Add(new List<double> { 1 - Math.Cos(a) - j, 0.4 - Math.Sin(a) + j });
        }
    }
    label[0] = 0;
    label[1] = 1;
    for (long t = 0; t < n - 2; t++)
    {
        double best = 1e9;
        long a = -1;
        long b = -1;
        for (long i = 0; i < n; i++)
        {
            if (label[(int)i] >= 0)
            {
                continue;
            }
            for (long j = 0; j < n; j++)
            {
                if (label[(int)j] < 0)
                {
                    continue;
                }
                double d = Math.Sqrt((pts[(int)i][0] - pts[(int)j][0]) * (pts[(int)i][0] - pts[(int)j][0]) + (pts[(int)i][1] - pts[(int)j][1]) * (pts[(int)i][1] - pts[(int)j][1]));
                if (d < best)
                {
                    best = d;
                    a = i;
                    b = j;
                }
            }
        }
        label[(int)a] = label[(int)b];
    }
    for (long i = 0; i < n; i++)
    {
        if (label[(int)i] == i % 2)
        {
            right++;
        }
    }
    return right;
}
```
