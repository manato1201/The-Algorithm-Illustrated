---
name: 位置ベース法の布
category: CG・3Dレンダリング
subcategory: アニメーション
complexity: "1 コマが O(ばねの数 × くり返し)"
summary: 布の格子の「たて・よこ・ななめ」の長さを順番に直していき、引っぱっても形の保たれる布を作る。
---

## 概要

2007 年、ミュラーたちは、力ではなく「守ってほしい条件」を位置で直す方法を、位置ベース法としてまとめた。長さだけでなく、体積や曲がりの角度も同じ形で書ける。正確さより、決して飛び散らないことが大切なゲームや撮影の現場で、布・髪・やわらかい体に広く使われている。

## 仕組み

1. 点を、速さと重力で動かしてみる
2. 条件ごとに、ずれの分だけ位置を直す
3. 直した位置と前の位置の差を、新しい速さにする

## 特性・トレードオフ

- **重さ**: 重い点ほど、直す量を小さくする
- **弱点**: 固さが、くり返しの回数で変わる(改良版で直せる)

## 実装例

`cloth(5,30,6)` の結果は `[[0,0],[0.9936,-0.411],[2.0281,-0.5302],[3.0443,-0.2926],[4,0],[0.7229,-0.7127],[1.5927,-1.2347],[2.5774,-1.3794],[3.5493,-1.1568],[4.5115,-0.8709],[1…`(図と同じ入力)。

```python
import math

def cloth(n: int, steps: int, times: int) -> list[list[float]]:
    p: list[list[float]] = []
    v: list[list[float]] = []
    link: list[list[int]] = []
    for y in range(n):
        for x in range(n):
            p.append([x + 0.0, -y * 0.2 - 0.0])
            v.append([0.0, 0.0])
            i = y * n + x
            if x + 1 < n:
                link.append([i, i + 1])
            if y + 1 < n:
                link.append([i, i + n])
    for t in range(steps):
        q: list[list[float]] = []
        for i in range(n * n):
            fix = i == 0 or i == n - 1
            if not fix:
                v[i][0] = v[i][0] * 0.98 + 0.004 * (t % 12)
                v[i][1] = v[i][1] * 0.98 - 0.03
            q.append([p[i][0] + (0.0 if fix else v[i][0]), p[i][1] + (0.0 if fix else v[i][1])])
        for k in range(times):
            for a, b in link:
                dx = q[b][0] - q[a][0]
                dy = q[b][1] - q[a][1]
                d = max(0.0001, math.hypot(dx, dy))
                wa = 0.0 if a == 0 or a == n - 1 else 1.0
                wb = 0.0 if b == n - 1 else 1.0
                if wa + wb == 0:
                    continue
                s = (d - 1) / d / (wa + wb)
                q[a][0] += dx * s * wa
                q[a][1] += dy * s * wa
                q[b][0] -= dx * s * wb
                q[b][1] -= dy * s * wb
        for i in range(n * n):
            v[i] = [q[i][0] - p[i][0], q[i][1] - p[i][1]]
            p[i] = [q[i][0], q[i][1]]
    return p
```

```typescript
function cloth(n: number, steps: number, times: number): number[][] {
  const p: number[][] = [];
  const v: number[][] = [];
  const link: number[][] = [];
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      p.push([x + 0.0, -y * 0.2 - 0.0]);
      v.push([0.0, 0.0]);
      const i = y * n + x;
      if (x + 1 < n) {
        link.push([i, i + 1]);
      }
      if (y + 1 < n) {
        link.push([i, i + n]);
      }
    }
  }
  for (let t = 0; t < steps; t++) {
    const q: number[][] = [];
    for (let i = 0; i < n * n; i++) {
      const fix = i === 0 || i === n - 1;
      if (!fix) {
        v[i][0] = v[i][0] * 0.98 + 0.004 * (t % 12);
        v[i][1] = v[i][1] * 0.98 - 0.03;
      }
      q.push([p[i][0] + (fix ? 0.0 : v[i][0]), p[i][1] + (fix ? 0.0 : v[i][1])]);
    }
    for (let k = 0; k < times; k++) {
      for (const [a, b] of link) {
        const dx = q[b][0] - q[a][0];
        const dy = q[b][1] - q[a][1];
        const d = Math.max(0.0001, Math.hypot(dx, dy));
        const wa = a === 0 || a === n - 1 ? 0.0 : 1.0;
        const wb = b === n - 1 ? 0.0 : 1.0;
        if (wa + wb === 0) {
          continue;
        }
        const s = (d - 1) / d / (wa + wb);
        q[a][0] += dx * s * wa;
        q[a][1] += dy * s * wa;
        q[b][0] -= dx * s * wb;
        q[b][1] -= dy * s * wb;
      }
    }
    for (let i = 0; i < n * n; i++) {
      v[i] = [q[i][0] - p[i][0], q[i][1] - p[i][1]];
      p[i] = [q[i][0], q[i][1]];
    }
  }
  return p;
}
```

```cpp
#include <algorithm>
#include <cmath>
#include <vector>

std::vector<std::vector<double>> cloth(int n, int steps, int times) {
    std::vector<std::vector<double>> p;
    std::vector<std::vector<double>> v;
    std::vector<std::vector<int>> link;
    for (int y = 0; y < n; y++) {
        for (int x = 0; x < n; x++) {
            p.push_back(std::vector<double>{x + 0.0, -y * 0.2 - 0.0});
            v.push_back(std::vector<double>{0.0, 0.0});
            int i = y * n + x;
            if (x + 1 < n) {
                link.push_back(std::vector<int>{i, i + 1});
            }
            if (y + 1 < n) {
                link.push_back(std::vector<int>{i, i + n});
            }
        }
    }
    for (int t = 0; t < steps; t++) {
        std::vector<std::vector<double>> q;
        for (int i = 0; i < n * n; i++) {
            bool fix = i == 0 || i == n - 1;
            if (!fix) {
                v[i][0] = v[i][0] * 0.98 + 0.004 * (t % 12);
                v[i][1] = v[i][1] * 0.98 - 0.03;
            }
            q.push_back(std::vector<double>{p[i][0] + (fix ? 0.0 : v[i][0]), p[i][1] + (fix ? 0.0 : v[i][1])});
        }
        for (int k = 0; k < times; k++) {
            for (const auto& item : link) {
                int a = item[0], b = item[1];
                double dx = q[b][0] - q[a][0];
                double dy = q[b][1] - q[a][1];
                double d = std::max(0.0001, std::hypot(dx, dy));
                double wa = a == 0 || a == n - 1 ? 0.0 : 1.0;
                double wb = b == n - 1 ? 0.0 : 1.0;
                if (wa + wb == 0) {
                    continue;
                }
                double s = (d - 1) / d / (wa + wb);
                q[a][0] += dx * s * wa;
                q[a][1] += dy * s * wa;
                q[b][0] -= dx * s * wb;
                q[b][1] -= dy * s * wb;
            }
        }
        for (int i = 0; i < n * n; i++) {
            v[i] = std::vector<double>{q[i][0] - p[i][0], q[i][1] - p[i][1]};
            p[i] = std::vector<double>{q[i][0], q[i][1]};
        }
    }
    return p;
}
```

```rust
fn cloth(n: i32, steps: i32, times: i32) -> Vec<Vec<f64>> {
    let mut p: Vec<Vec<f64>> = vec![];
    let mut v: Vec<Vec<f64>> = vec![];
    let mut link: Vec<Vec<i32>> = vec![];
    for y in 0..n {
        for x in 0..n {
            p.push(vec![x as f64 + 0.0, -y as f64 * 0.2 - 0.0]);
            v.push(vec![0.0, 0.0]);
            let mut i = y * n + x;
            if x + 1 < n {
                link.push(vec![i, i + 1]);
            }
            if y + 1 < n {
                link.push(vec![i, i + n]);
            }
        }
    }
    for t in 0..steps {
        let mut q: Vec<Vec<f64>> = vec![];
        for i in 0..n * n {
            let fix = i == 0 || i == n - 1;
            if !fix {
                v[i as usize][0] = v[i as usize][0] * 0.98 + 0.004 * (t % 12) as f64;
                v[i as usize][1] = v[i as usize][1] * 0.98 - 0.03;
            }
            q.push(vec![p[i as usize][0] + (if fix { 0.0 } else { v[i as usize][0] }), p[i as usize][1] + (if fix { 0.0 } else { v[i as usize][1] })]);
        }
        for k in 0..times {
            for item in &link {
                let (a, b) = (item[0], item[1]);
                let dx = q[b as usize][0] - q[a as usize][0];
                let dy = q[b as usize][1] - q[a as usize][1];
                let d = 0.0001_f64.max(dx.hypot(dy));
                let wa = if a == 0 || a == n - 1 { 0.0 } else { 1.0 };
                let wb = if b == n - 1 { 0.0 } else { 1.0 };
                if wa + wb == 0.0 {
                    continue;
                }
                let s = (d - 1.0) / d / (wa + wb);
                q[a as usize][0] += dx * s * wa;
                q[a as usize][1] += dy * s * wa;
                q[b as usize][0] -= dx * s * wb;
                q[b as usize][1] -= dy * s * wb;
            }
        }
        for i in 0..n * n {
            v[i as usize] = vec![q[i as usize][0] - p[i as usize][0], q[i as usize][1] - p[i as usize][1]];
            p[i as usize] = vec![q[i as usize][0], q[i as usize][1]];
        }
    }
    p
}
```

```csharp
static List<List<double>> Cloth(int n, int steps, int times)
{
    var p = new List<List<double>>();
    var v = new List<List<double>>();
    var link = new List<List<int>>();
    for (int y = 0; y < n; y++)
    {
        for (int x = 0; x < n; x++)
        {
            p.Add(new List<double> { x + 0.0, -y * 0.2 - 0.0 });
            v.Add(new List<double> { 0.0, 0.0 });
            int i = y * n + x;
            if (x + 1 < n)
            {
                link.Add(new List<int> { i, i + 1 });
            }
            if (y + 1 < n)
            {
                link.Add(new List<int> { i, i + n });
            }
        }
    }
    for (int t = 0; t < steps; t++)
    {
        var q = new List<List<double>>();
        for (int i = 0; i < n * n; i++)
        {
            bool fix = i == 0 || i == n - 1;
            if (!fix)
            {
                v[i][0] = v[i][0] * 0.98 + 0.004 * (t % 12);
                v[i][1] = v[i][1] * 0.98 - 0.03;
            }
            q.Add(new List<double> { p[i][0] + (fix ? 0.0 : v[i][0]), p[i][1] + (fix ? 0.0 : v[i][1]) });
        }
        for (int k = 0; k < times; k++)
        {
            foreach (var item in link)
            {
                int a = item[0], b = item[1];
                double dx = q[b][0] - q[a][0];
                double dy = q[b][1] - q[a][1];
                double d = Math.Max(0.0001, Math.Sqrt(dx * dx + dy * dy));
                double wa = a == 0 || a == n - 1 ? 0.0 : 1.0;
                double wb = b == n - 1 ? 0.0 : 1.0;
                if (wa + wb == 0)
                {
                    continue;
                }
                double s = (d - 1) / d / (wa + wb);
                q[a][0] += dx * s * wa;
                q[a][1] += dy * s * wa;
                q[b][0] -= dx * s * wb;
                q[b][1] -= dy * s * wb;
            }
        }
        for (int i = 0; i < n * n; i++)
        {
            v[i] = new List<double> { q[i][0] - p[i][0], q[i][1] - p[i][1] };
            p[i] = new List<double> { q[i][0], q[i][1] };
        }
    }
    return p;
}
```
