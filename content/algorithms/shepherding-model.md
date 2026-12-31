---
name: 羊飼いモデル
category: シミュレーション・群知能
subcategory: 群れ行動シミュレーション
complexity: "1 歩が O(羊の数²)"
summary: 群れがばらけたら遠い羊を集め、まとまったら後ろから押す。この 2 つの切り替えだけで、1 匹の犬が群れを運ぶ。
---

## 概要

1 匹の犬が何十頭もの羊を動かせるのはなぜか。2014 年、ストレームボムたちは、本物の犬と羊の動きを記録し、2 つの決まりで説明できることを見つけた。人の群れの誘導や、流れ出た油を集めるロボットの群れにも、同じ考えが使える。

## 仕組み

1. 羊は、犬から逃げ、仲間に寄り、近すぎれば離れる
2. 遠く離れた羊がいれば、犬はその外側へ回って集める
3. まとまっていれば、目的地の反対側から押す

## 特性・トレードオフ

- **切り替えの目安**: 群れの中心からの距離
- **計算量**: 羊どうしの組を見るので O(数²)

## 実装例

`shepherd(12,260,4)` の結果は `1.0048`(図と同じ入力)。

```python
import math

def shepherd(n: int, steps: int, seed: int) -> float:
    p: list[list[float]] = []
    s = seed
    far = 0.0
    for i in range(n):
        s = s * 16807 % 2147483647
        x = 9 + s / 2147483647 * 6
        s = s * 16807 % 2147483647
        p.append([x, 8 + s / 2147483647 * 6])
    dx = 17.0
    dy = 4.0
    for t in range(steps):
        cx = 0.0
        cy = 0.0
        for q in p:
            cx += q[0] / n
            cy += q[1] / n
        far = math.hypot(cx - 2, cy - 2)
        k = 0
        for i in range(1, n):
            if math.hypot(p[i][0] - cx, p[i][1] - cy) > math.hypot(p[k][0] - cx, p[k][1] - cy):
                k = i
        out = math.hypot(p[k][0] - cx, p[k][1] - cy)
        # 集める: 外れた羊の外側へ。押す: 目的地の反対側へ
        gx = cx + (cx - 2) / (far + 0.01) * 3
        gy = cy + (cy - 2) / (far + 0.01) * 3
        if out > 2.6:
            gx = p[k][0] + (p[k][0] - cx) / out * 1.2
            gy = p[k][1] + (p[k][1] - cy) / out * 1.2
        if far < 1.2:
            break
        d = math.hypot(gx - dx, gy - dy) + 0.0001
        dx += min(0.42, d) * (gx - dx) / d
        dy += min(0.42, d) * (gy - dy) / d
        next_: list[list[float]] = []
        for i in range(n):
            vx = 0.0
            vy = 0.0
            e = math.hypot(p[i][0] - dx, p[i][1] - dy) + 0.01
            if e < 5:
                vx += (p[i][0] - dx) / e + (cx - p[i][0]) / (out + 0.5) * 0.9
                vy += (p[i][1] - dy) / e + (cy - p[i][1]) / (out + 0.5) * 0.9
            for j in range(n):
                r = math.hypot(p[i][0] - p[j][0], p[i][1] - p[j][1]) + 0.01
                if j != i and r < 0.8:
                    vx += (p[i][0] - p[j][0]) / r
                    vy += (p[i][1] - p[j][1]) / r
            v = max(1.0, math.hypot(vx, vy))
            next_.append([p[i][0] + 0.25 * vx / v, p[i][1] + 0.25 * vy / v])
        for i in range(n):
            p[i] = next_[i]
    return far
```

```typescript
function shepherd(n: number, steps: number, seed: number): number {
  const p: number[][] = [];
  let s = seed;
  let far = 0.0;
  for (let i = 0; i < n; i++) {
    s = (s * 16807) % 2147483647;
    const x = 9 + s / 2147483647 * 6;
    s = (s * 16807) % 2147483647;
    p.push([x, 8 + s / 2147483647 * 6]);
  }
  let dx = 17.0;
  let dy = 4.0;
  for (let t = 0; t < steps; t++) {
    let cx = 0.0;
    let cy = 0.0;
    for (const q of p) {
      cx += q[0] / n;
      cy += q[1] / n;
    }
    far = Math.hypot(cx - 2, cy - 2);
    let k = 0;
    for (let i = 1; i < n; i++) {
      if (Math.hypot(p[i][0] - cx, p[i][1] - cy) > Math.hypot(p[k][0] - cx, p[k][1] - cy)) {
        k = i;
      }
    }
    const out = Math.hypot(p[k][0] - cx, p[k][1] - cy);
    // 集める: 外れた羊の外側へ。押す: 目的地の反対側へ
    let gx = cx + (cx - 2) / (far + 0.01) * 3;
    let gy = cy + (cy - 2) / (far + 0.01) * 3;
    if (out > 2.6) {
      gx = p[k][0] + (p[k][0] - cx) / out * 1.2;
      gy = p[k][1] + (p[k][1] - cy) / out * 1.2;
    }
    if (far < 1.2) {
      break;
    }
    const d = Math.hypot(gx - dx, gy - dy) + 0.0001;
    dx += Math.min(0.42, d) * (gx - dx) / d;
    dy += Math.min(0.42, d) * (gy - dy) / d;
    const next: number[][] = [];
    for (let i = 0; i < n; i++) {
      let vx = 0.0;
      let vy = 0.0;
      const e = Math.hypot(p[i][0] - dx, p[i][1] - dy) + 0.01;
      if (e < 5) {
        vx += (p[i][0] - dx) / e + (cx - p[i][0]) / (out + 0.5) * 0.9;
        vy += (p[i][1] - dy) / e + (cy - p[i][1]) / (out + 0.5) * 0.9;
      }
      for (let j = 0; j < n; j++) {
        const r = Math.hypot(p[i][0] - p[j][0], p[i][1] - p[j][1]) + 0.01;
        if (j !== i && r < 0.8) {
          vx += (p[i][0] - p[j][0]) / r;
          vy += (p[i][1] - p[j][1]) / r;
        }
      }
      const v = Math.max(1.0, Math.hypot(vx, vy));
      next.push([p[i][0] + 0.25 * vx / v, p[i][1] + 0.25 * vy / v]);
    }
    for (let i = 0; i < n; i++) {
      p[i] = next[i];
    }
  }
  return far;
}
```

```cpp
#include <algorithm>
#include <cmath>
#include <vector>

double shepherd(long long n, long long steps, long long seed) {
    std::vector<std::vector<double>> p;
    long long s = seed;
    double far_ = 0.0;
    for (long long i = 0; i < n; i++) {
        s = s * 16807 % 2147483647;
        double x = 9 + s / 2147483647.0 * 6;
        s = s * 16807 % 2147483647;
        p.push_back(std::vector<double>{x, 8 + s / 2147483647.0 * 6});
    }
    double dx = 17.0;
    double dy = 4.0;
    for (long long t = 0; t < steps; t++) {
        double cx = 0.0;
        double cy = 0.0;
        for (const std::vector<double>& q : p) {
            cx += q[0] / n;
            cy += q[1] / n;
        }
        far_ = std::hypot(cx - 2, cy - 2);
        long long k = 0;
        for (long long i = 1; i < n; i++) {
            if (std::hypot(p[i][0] - cx, p[i][1] - cy) > std::hypot(p[k][0] - cx, p[k][1] - cy)) {
                k = i;
            }
        }
        double out = std::hypot(p[k][0] - cx, p[k][1] - cy);
        // 集める: 外れた羊の外側へ。押す: 目的地の反対側へ
        double gx = cx + (cx - 2) / (far_ + 0.01) * 3;
        double gy = cy + (cy - 2) / (far_ + 0.01) * 3;
        if (out > 2.6) {
            gx = p[k][0] + (p[k][0] - cx) / out * 1.2;
            gy = p[k][1] + (p[k][1] - cy) / out * 1.2;
        }
        if (far_ < 1.2) {
            break;
        }
        double d = std::hypot(gx - dx, gy - dy) + 0.0001;
        dx += std::min<double>(0.42, d) * (gx - dx) / d;
        dy += std::min<double>(0.42, d) * (gy - dy) / d;
        std::vector<std::vector<double>> next;
        for (long long i = 0; i < n; i++) {
            double vx = 0.0;
            double vy = 0.0;
            double e = std::hypot(p[i][0] - dx, p[i][1] - dy) + 0.01;
            if (e < 5) {
                vx += (p[i][0] - dx) / e + (cx - p[i][0]) / (out + 0.5) * 0.9;
                vy += (p[i][1] - dy) / e + (cy - p[i][1]) / (out + 0.5) * 0.9;
            }
            for (long long j = 0; j < n; j++) {
                double r = std::hypot(p[i][0] - p[j][0], p[i][1] - p[j][1]) + 0.01;
                if (j != i && r < 0.8) {
                    vx += (p[i][0] - p[j][0]) / r;
                    vy += (p[i][1] - p[j][1]) / r;
                }
            }
            double v = std::max<double>(1.0, std::hypot(vx, vy));
            next.push_back(std::vector<double>{p[i][0] + 0.25 * vx / v, p[i][1] + 0.25 * vy / v});
        }
        for (long long i = 0; i < n; i++) {
            p[i] = next[i];
        }
    }
    return far_;
}
```

```rust
fn shepherd(n: i64, steps: i64, seed: i64) -> f64 {
    let mut p: Vec<Vec<f64>> = vec![];
    let mut s = seed;
    let mut far: f64 = 0.0;
    for i in 0..n {
        s = s * 16807 % 2147483647;
        let x = 9.0 + s as f64 / 2147483647.0 * 6.0;
        s = s * 16807 % 2147483647;
        p.push(vec![x, 8.0 + s as f64 / 2147483647.0 * 6.0]);
    }
    let mut dx: f64 = 17.0;
    let mut dy: f64 = 4.0;
    for t in 0..steps {
        let mut cx: f64 = 0.0;
        let mut cy: f64 = 0.0;
        for q in &p {
            cx += q[0] / n as f64;
            cy += q[1] / n as f64;
        }
        far = (cx - 2.0).hypot(cy - 2.0);
        let mut k: i64 = 0;
        for i in 1..n {
            if (p[i as usize][0] - cx).hypot(p[i as usize][1] - cy) > (p[k as usize][0] - cx).hypot(p[k as usize][1] - cy) {
                k = i;
            }
        }
        let out = (p[k as usize][0] - cx).hypot(p[k as usize][1] - cy);
        // 集める: 外れた羊の外側へ。押す: 目的地の反対側へ
        let mut gx = cx + (cx - 2.0) / (far + 0.01) * 3.0;
        let mut gy = cy + (cy - 2.0) / (far + 0.01) * 3.0;
        if out > 2.6 {
            gx = p[k as usize][0] + (p[k as usize][0] - cx) / out * 1.2;
            gy = p[k as usize][1] + (p[k as usize][1] - cy) / out * 1.2;
        }
        if far < 1.2 {
            break;
        }
        let d = (gx - dx).hypot(gy - dy) + 0.0001;
        dx += 0.42_f64.min(d) * (gx - dx) / d;
        dy += 0.42_f64.min(d) * (gy - dy) / d;
        let mut next: Vec<Vec<f64>> = vec![];
        for i in 0..n {
            let mut vx: f64 = 0.0;
            let mut vy: f64 = 0.0;
            let e = (p[i as usize][0] - dx).hypot(p[i as usize][1] - dy) + 0.01;
            if e < 5.0 {
                vx += (p[i as usize][0] - dx) / e + (cx - p[i as usize][0]) / (out + 0.5) * 0.9;
                vy += (p[i as usize][1] - dy) / e + (cy - p[i as usize][1]) / (out + 0.5) * 0.9;
            }
            for j in 0..n {
                let r = (p[i as usize][0] - p[j as usize][0]).hypot(p[i as usize][1] - p[j as usize][1]) + 0.01;
                if j != i && r < 0.8 {
                    vx += (p[i as usize][0] - p[j as usize][0]) / r;
                    vy += (p[i as usize][1] - p[j as usize][1]) / r;
                }
            }
            let v = 1.0_f64.max(vx.hypot(vy));
            next.push(vec![p[i as usize][0] + 0.25 * vx / v, p[i as usize][1] + 0.25 * vy / v]);
        }
        for i in 0..n {
            p[i as usize] = next[i as usize].clone();
        }
    }
    far
}
```

```csharp
static double Shepherd(long n, long steps, long seed)
{
    var p = new List<List<double>>();
    long s = seed;
    double far = 0.0;
    for (long i = 0; i < n; i++)
    {
        s = s * 16807 % 2147483647;
        double x = 9 + s / 2147483647.0 * 6;
        s = s * 16807 % 2147483647;
        p.Add(new List<double> { x, 8 + s / 2147483647.0 * 6 });
    }
    double dx = 17.0;
    double dy = 4.0;
    for (long t = 0; t < steps; t++)
    {
        double cx = 0.0;
        double cy = 0.0;
        foreach (List<double> q in p)
        {
            cx += q[0] / n;
            cy += q[1] / n;
        }
        far = Math.Sqrt((cx - 2) * (cx - 2) + (cy - 2) * (cy - 2));
        long k = 0;
        for (long i = 1; i < n; i++)
        {
            if (Math.Sqrt((p[(int)i][0] - cx) * (p[(int)i][0] - cx) + (p[(int)i][1] - cy) * (p[(int)i][1] - cy)) > Math.Sqrt((p[(int)k][0] - cx) * (p[(int)k][0] - cx) + (p[(int)k][1] - cy) * (p[(int)k][1] - cy)))
            {
                k = i;
            }
        }
        double @out = Math.Sqrt((p[(int)k][0] - cx) * (p[(int)k][0] - cx) + (p[(int)k][1] - cy) * (p[(int)k][1] - cy));
        // 集める: 外れた羊の外側へ。押す: 目的地の反対側へ
        double gx = cx + (cx - 2) / (far + 0.01) * 3;
        double gy = cy + (cy - 2) / (far + 0.01) * 3;
        if (@out > 2.6)
        {
            gx = p[(int)k][0] + (p[(int)k][0] - cx) / @out * 1.2;
            gy = p[(int)k][1] + (p[(int)k][1] - cy) / @out * 1.2;
        }
        if (far < 1.2)
        {
            break;
        }
        double d = Math.Sqrt((gx - dx) * (gx - dx) + (gy - dy) * (gy - dy)) + 0.0001;
        dx += Math.Min(0.42, d) * (gx - dx) / d;
        dy += Math.Min(0.42, d) * (gy - dy) / d;
        var next = new List<List<double>>();
        for (long i = 0; i < n; i++)
        {
            double vx = 0.0;
            double vy = 0.0;
            double e = Math.Sqrt((p[(int)i][0] - dx) * (p[(int)i][0] - dx) + (p[(int)i][1] - dy) * (p[(int)i][1] - dy)) + 0.01;
            if (e < 5)
            {
                vx += (p[(int)i][0] - dx) / e + (cx - p[(int)i][0]) / (@out + 0.5) * 0.9;
                vy += (p[(int)i][1] - dy) / e + (cy - p[(int)i][1]) / (@out + 0.5) * 0.9;
            }
            for (long j = 0; j < n; j++)
            {
                double r = Math.Sqrt((p[(int)i][0] - p[(int)j][0]) * (p[(int)i][0] - p[(int)j][0]) + (p[(int)i][1] - p[(int)j][1]) * (p[(int)i][1] - p[(int)j][1])) + 0.01;
                if (j != i && r < 0.8)
                {
                    vx += (p[(int)i][0] - p[(int)j][0]) / r;
                    vy += (p[(int)i][1] - p[(int)j][1]) / r;
                }
            }
            double v = Math.Max(1.0, Math.Sqrt(vx * vx + vy * vy));
            next.Add(new List<double> { p[(int)i][0] + 0.25 * vx / v, p[(int)i][1] + 0.25 * vy / v });
        }
        for (long i = 0; i < n; i++)
        {
            p[(int)i] = next[(int)i];
        }
    }
    return far;
}
```
