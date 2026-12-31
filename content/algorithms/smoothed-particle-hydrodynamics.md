---
name: 粒で流れを計算する(SPH)
category: CG・3Dレンダリング
subcategory: アニメーション
complexity: "1 歩が O(粒 × 近所)"
summary: 水を粒の集まりとして持ち、近所の粒の重なり具合から濃さと押し返す力を求めて、水の動きを作る。
---

## 概要

もとは 1977 年に、星がぶつかる様子を調べるために天文学者たちが作った。マス目を使わず、流れる物の方に計算の点を乗せるので、しぶきや、形が大きく変わる流れに向いている。2003 年にミュラーたちが、毎秒何コマも計算できる形にして、ゲームや映像の水に使われ始めた。

## 仕組み

1. 粒ごとに、近所の粒を重み付きで数えて濃さを出す
2. 濃いほど強い、押し返す力(圧力)を求める
3. となりとの速さの差をならす力(粘り)を足す
4. 重力も足して、少し動かす

## 特性・トレードオフ

- **近所の探し方**: 影響の届く幅のマス目に分ける

## 実装例

`sph(24,90)` の結果は `[[0.2,0.2],[0.7468,0.2],[2.0481,0.2],[2.9224,0.2],[0.2,0.3998],[1.5907,0.2],[2.4778,0.2],[3.8,0.2],[0.2,0.7801],[1.1808,0.2],[2.824,0.6774],[3.3276,0.…`(図と同じ入力)。

```python
import math

def sph(n: int, steps: int) -> list[list[float]]:
    p: list[list[float]] = []
    v: list[list[float]] = []
    for i in range(n):
        p.append([0.3 + i % 4 * 0.4 + i // 4 % 2 * 0.15, 0.3 + i // 4 * 0.5])
        v.append([0, 0])
    h = 0.9
    dt = 0.03
    for t in range(steps + 1):
        press: list[float] = []
        for i in range(n):
            d = 0.0
            for j in range(n):
                r = math.hypot(p[i][0] - p[j][0], p[i][1] - p[j][1])
                if r < h:
                    d += (1 - r / h) * (1 - r / h)
            press.append(max(0, d - 1.6))
        acc: list[list[float]] = []
        for i in range(n):
            ax = 0.0
            ay = -9.8
            for j in range(n):
                if j == i:
                    continue
                dx = p[i][0] - p[j][0]
                dy = p[i][1] - p[j][1]
                r = math.hypot(dx, dy)
                if r >= h or r < 1e-6:
                    continue
                w = 1 - r / h
                push = 60 * (press[i] + press[j]) * 0.5 * w + 30 * w * w * w
                ax += push * dx / r + 2.5 * w * (v[j][0] - v[i][0])
                ay += push * dy / r + 2.5 * w * (v[j][1] - v[i][1])
            acc.append([ax, ay])
        for i in range(n):
            v[i][0] += acc[i][0] * dt
            v[i][1] += acc[i][1] * dt
            x = p[i][0] + v[i][0] * dt
            y = p[i][1] + v[i][1] * dt
            if x < 0.2 or x > 3.8:
                v[i][0] *= -0.3
            if y < 0.2:
                v[i][1] *= -0.3
            x = max(0.2, min(3.8, x))
            y = max(0.2, min(4.8, y))
            p[i][0] = x
            p[i][1] = y
    return p
```

```typescript
function sph(n: number, steps: number): number[][] {
  const p: number[][] = [];
  const v: number[][] = [];
  for (let i = 0; i < n; i++) {
    p.push([0.3 + i % 4 * 0.4 + Math.floor(i / 4) % 2 * 0.15, 0.3 + Math.floor(i / 4) * 0.5]);
    v.push([0, 0]);
  }
  const h = 0.9;
  const dt = 0.03;
  for (let t = 0; t <= steps; t++) {
    const press: number[] = [];
    for (let i = 0; i < n; i++) {
      let d = 0.0;
      for (let j = 0; j < n; j++) {
        const r = Math.hypot(p[i][0] - p[j][0], p[i][1] - p[j][1]);
        if (r < h) {
          d += (1 - r / h) * (1 - r / h);
        }
      }
      press.push(Math.max(0, d - 1.6));
    }
    const acc: number[][] = [];
    for (let i = 0; i < n; i++) {
      let ax = 0.0;
      let ay = -9.8;
      for (let j = 0; j < n; j++) {
        if (j === i) {
          continue;
        }
        const dx = p[i][0] - p[j][0];
        const dy = p[i][1] - p[j][1];
        const r = Math.hypot(dx, dy);
        if (r >= h || r < 1e-6) {
          continue;
        }
        const w = 1 - r / h;
        const push = 60 * (press[i] + press[j]) * 0.5 * w + 30 * w * w * w;
        ax += push * dx / r + 2.5 * w * (v[j][0] - v[i][0]);
        ay += push * dy / r + 2.5 * w * (v[j][1] - v[i][1]);
      }
      acc.push([ax, ay]);
    }
    for (let i = 0; i < n; i++) {
      v[i][0] += acc[i][0] * dt;
      v[i][1] += acc[i][1] * dt;
      let x = p[i][0] + v[i][0] * dt;
      let y = p[i][1] + v[i][1] * dt;
      if (x < 0.2 || x > 3.8) {
        v[i][0] *= -0.3;
      }
      if (y < 0.2) {
        v[i][1] *= -0.3;
      }
      x = Math.max(0.2, Math.min(3.8, x));
      y = Math.max(0.2, Math.min(4.8, y));
      p[i][0] = x;
      p[i][1] = y;
    }
  }
  return p;
}
```

```cpp
#include <algorithm>
#include <cmath>
#include <vector>

std::vector<std::vector<double>> sph(int n, int steps) {
    std::vector<std::vector<double>> p;
    std::vector<std::vector<double>> v;
    for (int i = 0; i < n; i++) {
        p.push_back(std::vector<double>{0.3 + i % 4 * 0.4 + i / 4 % 2 * 0.15, 0.3 + i / 4 * 0.5});
        v.push_back(std::vector<double>{0.0, 0.0});
    }
    double h = 0.9;
    double dt = 0.03;
    for (int t = 0; t <= steps; t++) {
        std::vector<double> press;
        for (int i = 0; i < n; i++) {
            double d = 0.0;
            for (int j = 0; j < n; j++) {
                double r = std::hypot(p[i][0] - p[j][0], p[i][1] - p[j][1]);
                if (r < h) {
                    d += (1 - r / h) * (1 - r / h);
                }
            }
            press.push_back(std::max<double>(0.0, d - 1.6));
        }
        std::vector<std::vector<double>> acc;
        for (int i = 0; i < n; i++) {
            double ax = 0.0;
            double ay = -9.8;
            for (int j = 0; j < n; j++) {
                if (j == i) {
                    continue;
                }
                double dx = p[i][0] - p[j][0];
                double dy = p[i][1] - p[j][1];
                double r = std::hypot(dx, dy);
                if (r >= h || r < 1e-6) {
                    continue;
                }
                double w = 1 - r / h;
                double push = 60 * (press[i] + press[j]) * 0.5 * w + 30 * w * w * w;
                ax += push * dx / r + 2.5 * w * (v[j][0] - v[i][0]);
                ay += push * dy / r + 2.5 * w * (v[j][1] - v[i][1]);
            }
            acc.push_back(std::vector<double>{ax, ay});
        }
        for (int i = 0; i < n; i++) {
            v[i][0] += acc[i][0] * dt;
            v[i][1] += acc[i][1] * dt;
            double x = p[i][0] + v[i][0] * dt;
            double y = p[i][1] + v[i][1] * dt;
            if (x < 0.2 || x > 3.8) {
                v[i][0] *= -0.3;
            }
            if (y < 0.2) {
                v[i][1] *= -0.3;
            }
            x = std::max(0.2, std::min(3.8, x));
            y = std::max(0.2, std::min(4.8, y));
            p[i][0] = x;
            p[i][1] = y;
        }
    }
    return p;
}
```

```rust
fn sph(n: i32, steps: i32) -> Vec<Vec<f64>> {
    let mut p: Vec<Vec<f64>> = vec![];
    let mut v: Vec<Vec<f64>> = vec![];
    for i in 0..n {
        p.push(vec![0.3 + (i % 4) as f64 * 0.4 + (i / 4 % 2) as f64 * 0.15, 0.3 + (i / 4) as f64 * 0.5]);
        v.push(vec![0.0, 0.0]);
    }
    let h = 0.9;
    let dt = 0.03;
    for t in 0..=steps {
        let mut press: Vec<f64> = vec![];
        for i in 0..n {
            let mut d: f64 = 0.0;
            for j in 0..n {
                let r = (p[i as usize][0] - p[j as usize][0]).hypot(p[i as usize][1] - p[j as usize][1]);
                if r < h {
                    d += (1.0 - r / h) * (1.0 - r / h);
                }
            }
            press.push(0.0_f64.max(d - 1.6));
        }
        let mut acc: Vec<Vec<f64>> = vec![];
        for i in 0..n {
            let mut ax: f64 = 0.0;
            let mut ay: f64 = -9.8;
            for j in 0..n {
                if j == i {
                    continue;
                }
                let dx = p[i as usize][0] - p[j as usize][0];
                let dy = p[i as usize][1] - p[j as usize][1];
                let r = dx.hypot(dy);
                if r >= h || r < 1e-6 {
                    continue;
                }
                let w = 1.0 - r / h;
                let push = 60.0 * (press[i as usize] + press[j as usize]) * 0.5 * w + 30.0 * w * w * w;
                ax += push * dx / r + 2.5 * w * (v[j as usize][0] - v[i as usize][0]);
                ay += push * dy / r + 2.5 * w * (v[j as usize][1] - v[i as usize][1]);
            }
            acc.push(vec![ax, ay]);
        }
        for i in 0..n {
            v[i as usize][0] += acc[i as usize][0] * dt;
            v[i as usize][1] += acc[i as usize][1] * dt;
            let mut x = p[i as usize][0] + v[i as usize][0] * dt;
            let mut y = p[i as usize][1] + v[i as usize][1] * dt;
            if x < 0.2 || x > 3.8 {
                v[i as usize][0] *= -0.3;
            }
            if y < 0.2 {
                v[i as usize][1] *= -0.3;
            }
            x = 0.2_f64.max(3.8_f64.min(x));
            y = 0.2_f64.max(4.8_f64.min(y));
            p[i as usize][0] = x;
            p[i as usize][1] = y;
        }
    }
    p
}
```

```csharp
static List<List<double>> Sph(int n, int steps)
{
    var p = new List<List<double>>();
    var v = new List<List<double>>();
    for (int i = 0; i < n; i++)
    {
        p.Add(new List<double> { 0.3 + i % 4 * 0.4 + i / 4 % 2 * 0.15, 0.3 + i / 4 * 0.5 });
        v.Add(new List<double> { 0.0, 0.0 });
    }
    double h = 0.9;
    double dt = 0.03;
    for (int t = 0; t <= steps; t++)
    {
        var press = new List<double>();
        for (int i = 0; i < n; i++)
        {
            double d = 0.0;
            for (int j = 0; j < n; j++)
            {
                double r = Math.Sqrt((p[i][0] - p[j][0]) * (p[i][0] - p[j][0]) + (p[i][1] - p[j][1]) * (p[i][1] - p[j][1]));
                if (r < h)
                {
                    d += (1 - r / h) * (1 - r / h);
                }
            }
            press.Add(Math.Max(0.0, d - 1.6));
        }
        var acc = new List<List<double>>();
        for (int i = 0; i < n; i++)
        {
            double ax = 0.0;
            double ay = -9.8;
            for (int j = 0; j < n; j++)
            {
                if (j == i)
                {
                    continue;
                }
                double dx = p[i][0] - p[j][0];
                double dy = p[i][1] - p[j][1];
                double r = Math.Sqrt(dx * dx + dy * dy);
                if (r >= h || r < 1e-6)
                {
                    continue;
                }
                double w = 1 - r / h;
                double push = 60 * (press[i] + press[j]) * 0.5 * w + 30 * w * w * w;
                ax += push * dx / r + 2.5 * w * (v[j][0] - v[i][0]);
                ay += push * dy / r + 2.5 * w * (v[j][1] - v[i][1]);
            }
            acc.Add(new List<double> { ax, ay });
        }
        for (int i = 0; i < n; i++)
        {
            v[i][0] += acc[i][0] * dt;
            v[i][1] += acc[i][1] * dt;
            double x = p[i][0] + v[i][0] * dt;
            double y = p[i][1] + v[i][1] * dt;
            if (x < 0.2 || x > 3.8)
            {
                v[i][0] *= -0.3;
            }
            if (y < 0.2)
            {
                v[i][1] *= -0.3;
            }
            x = Math.Max(0.2, Math.Min(3.8, x));
            y = Math.Max(0.2, Math.Min(4.8, y));
            p[i][0] = x;
            p[i][1] = y;
        }
    }
    return p;
}
```
