---
name: ツチボタル群最適化
category: シミュレーション・群知能
subcategory: 群知能最適化
complexity: "1 回が O(数²)"
summary: 自分の見える範囲で明るい仲間へ寄るだけにして、群れを分かれさせ、いくつもある山を同時に見つける。
---

## 概要

多くの群れの探索は、全員が 1 つの山に集まってしまう。音の出どころを何か所も探したいときなど、山を全部知りたいこともある。2005 年、クリシュナナンドとゴーズは、見える範囲を仲間の数で広げたり縮めたりすると、群れが自然に分かれることを示した。

## 仕組み

1. 場所の高さに応じて、光の強さを変える
2. 見える範囲の、自分より明るい仲間からくじで 1 匹を選んで近づく
3. 仲間が多ければ範囲を縮め、少なければ広げる

## 特性・トレードオフ

- **長所**: 山が何個あるかを、前もって知らなくてよい
- **弱点**: 山と山が近いと、1 つにまとまってしまう

## 実装例

`glowworm(16,36,10)` の結果は `2`(図と同じ入力)。

```python
import math

def glowworm(n: int, steps: int, seed: int) -> int:
    p: list[list[float]] = []
    light = [5.0] * n
    eye = [2.5] * n
    s = seed
    for i in range(n):
        s = s * 16807 % 2147483647
        x = s / 2147483647 * 8 - 4
        s = s * 16807 % 2147483647
        p.append([x, s / 2147483647 * 8 - 4])
    for t in range(steps):
        for i in range(n):
            x, y = p[i]
            h = 3 * math.exp((-(x + 2) * (x + 2) - (y + 1) * (y + 1)) / 3) + 3 * math.exp((-(x - 2) * (x - 2) - (y - 1.5) * (y - 1.5)) / 3)
            light[i] = light[i] * 0.6 + h * 0.6
        next_: list[list[float]] = []
        for i in range(n):
            seen: list[int] = []
            for j in range(n):
                d = math.hypot(p[j][0] - p[i][0], p[j][1] - p[i][1])
                if j != i and d < eye[i] and light[j] > light[i]:
                    seen.append(j)
            x = p[i][0]
            y = p[i][1]
            if len(seen) > 0:
                s = s * 16807 % 2147483647
                j = seen[s // 64 % len(seen)]
                d = math.hypot(p[j][0] - x, p[j][1] - y) + 0.0001
                x += min(0.2, d) * (p[j][0] - x) / d
                y += min(0.2, d) * (p[j][1] - y) / d
            next_.append([x, y])
            eye[i] = min(2.5, max(0.3, eye[i] + 0.08 * (4 - len(seen))))
        for i in range(n):
            p[i] = next_[i]
    left = 0
    right = 0
    for x, y in p:
        if math.hypot(x + 2, y + 1) < 1:
            left += 1
        if math.hypot(x - 2, y - 1.5) < 1:
            right += 1
    return (1 if left > 0 else 0) + (1 if right > 0 else 0)
```

```typescript
function glowworm(n: number, steps: number, seed: number): number {
  const p: number[][] = [];
  const light = Array<number>(n).fill(5.0);
  const eye = Array<number>(n).fill(2.5);
  let s = seed;
  for (let i = 0; i < n; i++) {
    s = (s * 16807) % 2147483647;
    const x = s / 2147483647 * 8 - 4;
    s = (s * 16807) % 2147483647;
    p.push([x, s / 2147483647 * 8 - 4]);
  }
  for (let t = 0; t < steps; t++) {
    for (let i = 0; i < n; i++) {
      const [x, y] = p[i];
      const h = 3 * Math.exp((-(x + 2) * (x + 2) - (y + 1) * (y + 1)) / 3) + 3 * Math.exp((-(x - 2) * (x - 2) - (y - 1.5) * (y - 1.5)) / 3);
      light[i] = light[i] * 0.6 + h * 0.6;
    }
    const next: number[][] = [];
    for (let i = 0; i < n; i++) {
      const seen: number[] = [];
      for (let j = 0; j < n; j++) {
        const d = Math.hypot(p[j][0] - p[i][0], p[j][1] - p[i][1]);
        if (j !== i && d < eye[i] && light[j] > light[i]) {
          seen.push(j);
        }
      }
      let x = p[i][0];
      let y = p[i][1];
      if (seen.length > 0) {
        s = (s * 16807) % 2147483647;
        const j = seen[Math.floor(s / 64) % seen.length];
        const d = Math.hypot(p[j][0] - x, p[j][1] - y) + 0.0001;
        x += Math.min(0.2, d) * (p[j][0] - x) / d;
        y += Math.min(0.2, d) * (p[j][1] - y) / d;
      }
      next.push([x, y]);
      eye[i] = Math.min(2.5, Math.max(0.3, eye[i] + 0.08 * (4 - seen.length)));
    }
    for (let i = 0; i < n; i++) {
      p[i] = next[i];
    }
  }
  let left = 0;
  let right = 0;
  for (const [x, y] of p) {
    if (Math.hypot(x + 2, y + 1) < 1) {
      left++;
    }
    if (Math.hypot(x - 2, y - 1.5) < 1) {
      right++;
    }
  }
  return (left > 0 ? 1 : 0) + (right > 0 ? 1 : 0);
}
```

```cpp
#include <algorithm>
#include <cmath>
#include <vector>

long long glowworm(long long n, long long steps, long long seed) {
    std::vector<std::vector<double>> p;
    std::vector<double> light(n, 5.0);
    std::vector<double> eye(n, 2.5);
    long long s = seed;
    for (long long i = 0; i < n; i++) {
        s = s * 16807 % 2147483647;
        double x = s / 2147483647.0 * 8 - 4;
        s = s * 16807 % 2147483647;
        p.push_back(std::vector<double>{x, s / 2147483647.0 * 8 - 4});
    }
    for (long long t = 0; t < steps; t++) {
        for (long long i = 0; i < n; i++) {
            std::vector<double> item = p[i];
            double x = item[0], y = item[1];
            double h = 3 * std::exp((-(x + 2) * (x + 2) - (y + 1) * (y + 1)) / 3) + 3 * std::exp((-(x - 2) * (x - 2) - (y - 1.5) * (y - 1.5)) / 3);
            light[i] = light[i] * 0.6 + h * 0.6;
        }
        std::vector<std::vector<double>> next;
        for (long long i = 0; i < n; i++) {
            std::vector<long long> seen;
            for (long long j = 0; j < n; j++) {
                double d = std::hypot(p[j][0] - p[i][0], p[j][1] - p[i][1]);
                if (j != i && d < eye[i] && light[j] > light[i]) {
                    seen.push_back(j);
                }
            }
            double x = p[i][0];
            double y = p[i][1];
            if ((long long)seen.size() > 0) {
                s = s * 16807 % 2147483647;
                long long j = seen[s / 64 % (long long)seen.size()];
                double d = std::hypot(p[j][0] - x, p[j][1] - y) + 0.0001;
                x += std::min<double>(0.2, d) * (p[j][0] - x) / d;
                y += std::min<double>(0.2, d) * (p[j][1] - y) / d;
            }
            next.push_back(std::vector<double>{x, y});
            eye[i] = std::min<double>(2.5, std::max<double>(0.3, eye[i] + 0.08 * (4 - (long long)seen.size())));
        }
        for (long long i = 0; i < n; i++) {
            p[i] = next[i];
        }
    }
    long long left = 0;
    long long right = 0;
    for (const auto& item2 : p) {
        double x = item2[0], y = item2[1];
        if (std::hypot(x + 2, y + 1) < 1) {
            left++;
        }
        if (std::hypot(x - 2, y - 1.5) < 1) {
            right++;
        }
    }
    return (left > 0 ? 1 : 0) + (right > 0 ? 1 : 0);
}
```

```rust
fn glowworm(n: i64, steps: i64, seed: i64) -> i64 {
    let mut p: Vec<Vec<f64>> = vec![];
    let mut light = vec![5.0_f64; n as usize];
    let mut eye = vec![2.5_f64; n as usize];
    let mut s = seed;
    for i in 0..n {
        s = s * 16807 % 2147483647;
        let mut x = s as f64 / 2147483647.0 * 8.0 - 4.0;
        s = s * 16807 % 2147483647;
        p.push(vec![x, s as f64 / 2147483647.0 * 8.0 - 4.0]);
    }
    for t in 0..steps {
        for i in 0..n {
            let (mut x, mut y) = (p[i as usize][0], p[i as usize][1]);
            let h = 3.0 * ((-(x + 2.0) * (x + 2.0) - (y + 1.0) * (y + 1.0)) / 3.0).exp() + 3.0 * ((-(x - 2.0) * (x - 2.0) - (y - 1.5) * (y - 1.5)) / 3.0).exp();
            light[i as usize] = light[i as usize] * 0.6 + h * 0.6;
        }
        let mut next: Vec<Vec<f64>> = vec![];
        for i in 0..n {
            let mut seen: Vec<i64> = vec![];
            for j in 0..n {
                let d = (p[j as usize][0] - p[i as usize][0]).hypot(p[j as usize][1] - p[i as usize][1]);
                if j != i && d < eye[i as usize] && light[j as usize] > light[i as usize] {
                    seen.push(j);
                }
            }
            let mut x = p[i as usize][0];
            let mut y = p[i as usize][1];
            if seen.len() as i64 > 0 {
                s = s * 16807 % 2147483647;
                let mut j = seen[(s / 64 % seen.len() as i64) as usize];
                let d = (p[j as usize][0] - x).hypot(p[j as usize][1] - y) + 0.0001;
                x += 0.2_f64.min(d) * (p[j as usize][0] - x) / d;
                y += 0.2_f64.min(d) * (p[j as usize][1] - y) / d;
            }
            next.push(vec![x, y]);
            eye[i as usize] = 2.5_f64.min(0.3_f64.max(eye[i as usize] + 0.08 * (4 - seen.len() as i64) as f64));
        }
        for i in 0..n {
            p[i as usize] = next[i as usize].clone();
        }
    }
    let mut left: i64 = 0;
    let mut right: i64 = 0;
    for item in &p {
        let (x, y) = (item[0], item[1]);
        if (x + 2.0).hypot(y + 1.0) < 1.0 {
            left += 1;
        }
        if (x - 2.0).hypot(y - 1.5) < 1.0 {
            right += 1;
        }
    }
    (if left > 0 { 1 } else { 0 }) + (if right > 0 { 1 } else { 0 })
}
```

```csharp
static long Glowworm(long n, long steps, long seed)
{
    var p = new List<List<double>>();
    List<double> light = Enumerable.Repeat(5.0, (int)n).ToList();
    List<double> eye = Enumerable.Repeat(2.5, (int)n).ToList();
    long s = seed;
    for (long i = 0; i < n; i++)
    {
        s = s * 16807 % 2147483647;
        double x = s / 2147483647.0 * 8 - 4;
        s = s * 16807 % 2147483647;
        p.Add(new List<double> { x, s / 2147483647.0 * 8 - 4 });
    }
    for (long t = 0; t < steps; t++)
    {
        for (long i = 0; i < n; i++)
        {
            var item = p[(int)i];
            double x = item[0], y = item[1];
            double h = 3 * Math.Exp((-(x + 2) * (x + 2) - (y + 1) * (y + 1)) / 3) + 3 * Math.Exp((-(x - 2) * (x - 2) - (y - 1.5) * (y - 1.5)) / 3);
            light[(int)i] = light[(int)i] * 0.6 + h * 0.6;
        }
        var next = new List<List<double>>();
        for (long i = 0; i < n; i++)
        {
            var seen = new List<long>();
            for (long j = 0; j < n; j++)
            {
                double d = Math.Sqrt((p[(int)j][0] - p[(int)i][0]) * (p[(int)j][0] - p[(int)i][0]) + (p[(int)j][1] - p[(int)i][1]) * (p[(int)j][1] - p[(int)i][1]));
                if (j != i && d < eye[(int)i] && light[(int)j] > light[(int)i])
                {
                    seen.Add(j);
                }
            }
            double x = p[(int)i][0];
            double y = p[(int)i][1];
            if (seen.Count > 0)
            {
                s = s * 16807 % 2147483647;
                long j = seen[(int)(s / 64 % seen.Count)];
                double d = Math.Sqrt((p[(int)j][0] - x) * (p[(int)j][0] - x) + (p[(int)j][1] - y) * (p[(int)j][1] - y)) + 0.0001;
                x += Math.Min(0.2, d) * (p[(int)j][0] - x) / d;
                y += Math.Min(0.2, d) * (p[(int)j][1] - y) / d;
            }
            next.Add(new List<double> { x, y });
            eye[(int)i] = Math.Min(2.5, Math.Max(0.3, eye[(int)i] + 0.08 * (4 - seen.Count)));
        }
        for (long i = 0; i < n; i++)
        {
            p[(int)i] = next[(int)i];
        }
    }
    long left = 0;
    long right = 0;
    foreach (var item2 in p)
    {
        double x = item2[0], y = item2[1];
        if (Math.Sqrt((x + 2) * (x + 2) + (y + 1) * (y + 1)) < 1)
        {
            left++;
        }
        if (Math.Sqrt((x - 2) * (x - 2) + (y - 1.5) * (y - 1.5)) < 1)
        {
            right++;
        }
    }
    return (left > 0 ? 1 : 0) + (right > 0 ? 1 : 0);
}
```
