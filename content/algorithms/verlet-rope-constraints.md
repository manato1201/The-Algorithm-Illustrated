---
name: ベルレ法のひも(長さの直し)
category: CG・3Dレンダリング
subcategory: アニメーション
complexity: "1 コマが O(点の数 × くり返し)"
summary: 点を自由に動かしてから、となりとの長さが合うように引き戻すことをくり返し、ひもや布を安定して揺らす。
---

## 概要

ばねで布を作ると、強いばねほど計算が飛び散りやすい。2001 年、ヤコブセンは、あるゲームの倒れる人形で使った方法を発表した。速さを持たず「前の場所との差」で動かし、長さは位置を直接直してしまう。物理としてはおおざっぱだが、決して爆発しない。

## 仕組み

1. 前の場所との差で次の場所を決め、重力を足す
2. となりとの距離が長ければ、2 点を半分ずつ寄せる
3. 止めた点を戻し、何回かくり返す

## 特性・トレードオフ

- **計算量**: くり返しを増やすほど、伸びにくくなる
- **長所**: 止める・つかむ・ぶつかるを、位置を書きかえるだけで扱える

## 実装例

`rope(8,36,8)` の結果は `[[0,0],[-0.5197,-0.8809],[-1.0792,-1.7342],[-1.6831,-2.5528],[-2.331,-3.3318],[-3.0209,-4.0681],[-3.749,-4.7601],[-4.5093,-5.4096]]`(図と同じ入力)。

```python
import math

def rope(n: int, steps: int, times: int) -> list[list[float]]:
    now: list[list[float]] = []
    old: list[list[float]] = []
    for i in range(n):
        now.append([i + 0.0, 0.0])
        old.append([i + 0.0, 0.0])
    for t in range(steps):
        for i in range(1, n):
            vx = (now[i][0] - old[i][0]) * 0.99
            vy = (now[i][1] - old[i][1]) * 0.99
            old[i][0] = now[i][0]
            old[i][1] = now[i][1]
            now[i][0] += vx
            now[i][1] += vy - 0.03
        for k in range(times):
            i = 0
            while i + 1 < n:
                dx = now[i + 1][0] - now[i][0]
                dy = now[i + 1][1] - now[i][1]
                d = math.hypot(dx, dy)
                s = (d - 1) / d * (1.0 if i == 0 else 0.5)
                if i > 0:
                    now[i][0] += dx * s
                    now[i][1] += dy * s
                now[i + 1][0] -= dx * s
                now[i + 1][1] -= dy * s
                i += 1
    return now
```

```typescript
function rope(n: number, steps: number, times: number): number[][] {
  const now: number[][] = [];
  const old: number[][] = [];
  for (let i = 0; i < n; i++) {
    now.push([i + 0.0, 0.0]);
    old.push([i + 0.0, 0.0]);
  }
  for (let t = 0; t < steps; t++) {
    for (let i = 1; i < n; i++) {
      const vx = (now[i][0] - old[i][0]) * 0.99;
      const vy = (now[i][1] - old[i][1]) * 0.99;
      old[i][0] = now[i][0];
      old[i][1] = now[i][1];
      now[i][0] += vx;
      now[i][1] += vy - 0.03;
    }
    for (let k = 0; k < times; k++) {
      for (let i = 0; i + 1 < n; i++) {
        const dx = now[i + 1][0] - now[i][0];
        const dy = now[i + 1][1] - now[i][1];
        const d = Math.hypot(dx, dy);
        const s = (d - 1) / d * (i === 0 ? 1.0 : 0.5);
        if (i > 0) {
          now[i][0] += dx * s;
          now[i][1] += dy * s;
        }
        now[i + 1][0] -= dx * s;
        now[i + 1][1] -= dy * s;
      }
    }
  }
  return now;
}
```

```cpp
#include <cmath>
#include <vector>

std::vector<std::vector<double>> rope(int n, int steps, int times) {
    std::vector<std::vector<double>> now;
    std::vector<std::vector<double>> old;
    for (int i = 0; i < n; i++) {
        now.push_back(std::vector<double>{i + 0.0, 0.0});
        old.push_back(std::vector<double>{i + 0.0, 0.0});
    }
    for (int t = 0; t < steps; t++) {
        for (int i = 1; i < n; i++) {
            double vx = (now[i][0] - old[i][0]) * 0.99;
            double vy = (now[i][1] - old[i][1]) * 0.99;
            old[i][0] = now[i][0];
            old[i][1] = now[i][1];
            now[i][0] += vx;
            now[i][1] += vy - 0.03;
        }
        for (int k = 0; k < times; k++) {
            for (int i = 0; i + 1 < n; i++) {
                double dx = now[i + 1][0] - now[i][0];
                double dy = now[i + 1][1] - now[i][1];
                double d = std::hypot(dx, dy);
                double s = (d - 1) / d * (i == 0 ? 1.0 : 0.5);
                if (i > 0) {
                    now[i][0] += dx * s;
                    now[i][1] += dy * s;
                }
                now[i + 1][0] -= dx * s;
                now[i + 1][1] -= dy * s;
            }
        }
    }
    return now;
}
```

```rust
fn rope(n: i32, steps: i32, times: i32) -> Vec<Vec<f64>> {
    let mut now: Vec<Vec<f64>> = vec![];
    let mut old: Vec<Vec<f64>> = vec![];
    for i in 0..n {
        now.push(vec![i as f64 + 0.0, 0.0]);
        old.push(vec![i as f64 + 0.0, 0.0]);
    }
    for t in 0..steps {
        for i in 1..n {
            let vx = (now[i as usize][0] - old[i as usize][0]) * 0.99;
            let vy = (now[i as usize][1] - old[i as usize][1]) * 0.99;
            old[i as usize][0] = now[i as usize][0];
            old[i as usize][1] = now[i as usize][1];
            now[i as usize][0] += vx;
            now[i as usize][1] += vy - 0.03;
        }
        for k in 0..times {
            let mut i: i32 = 0;
            while i + 1 < n {
                let dx = now[(i + 1) as usize][0] - now[i as usize][0];
                let dy = now[(i + 1) as usize][1] - now[i as usize][1];
                let d = dx.hypot(dy);
                let s = (d - 1.0) / d * (if i == 0 { 1.0 } else { 0.5 });
                if i > 0 {
                    now[i as usize][0] += dx * s;
                    now[i as usize][1] += dy * s;
                }
                now[(i + 1) as usize][0] -= dx * s;
                now[(i + 1) as usize][1] -= dy * s;
                i += 1;
            }
        }
    }
    now
}
```

```csharp
static List<List<double>> Rope(int n, int steps, int times)
{
    var now = new List<List<double>>();
    var old = new List<List<double>>();
    for (int i = 0; i < n; i++)
    {
        now.Add(new List<double> { i + 0.0, 0.0 });
        old.Add(new List<double> { i + 0.0, 0.0 });
    }
    for (int t = 0; t < steps; t++)
    {
        for (int i = 1; i < n; i++)
        {
            double vx = (now[i][0] - old[i][0]) * 0.99;
            double vy = (now[i][1] - old[i][1]) * 0.99;
            old[i][0] = now[i][0];
            old[i][1] = now[i][1];
            now[i][0] += vx;
            now[i][1] += vy - 0.03;
        }
        for (int k = 0; k < times; k++)
        {
            for (int i = 0; i + 1 < n; i++)
            {
                double dx = now[i + 1][0] - now[i][0];
                double dy = now[i + 1][1] - now[i][1];
                double d = Math.Sqrt(dx * dx + dy * dy);
                double s = (d - 1) / d * (i == 0 ? 1.0 : 0.5);
                if (i > 0)
                {
                    now[i][0] += dx * s;
                    now[i][1] += dy * s;
                }
                now[i + 1][0] -= dx * s;
                now[i + 1][1] -= dy * s;
            }
        }
    }
    return now;
}
```
