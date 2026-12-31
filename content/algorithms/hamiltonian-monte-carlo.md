---
name: ハミルトニアンモンテカルロ
category: 最適化・確率的手法
subcategory: 進化的・確率的手法
complexity: "1 歩に傾きを L 回"
summary: 分布を谷の形に見立てて玉を転がし、勢いのままに遠くまで進んだ所を、次の標本にする。
---

## 概要

でたらめに少しずつ動く方法では、次元が多いとなかなか先へ進まない。1987 年、デュアンたちは、素粒子の計算のために、玉の運動の式を使って一気に遠くへ動く方法を考えた。エネルギーが変わらない性質のおかげで、遠くへ動いてもほとんど受け入れられる。いまの統計の計算の中心になっている。

## 仕組み

1. 玉に、でたらめな勢いを付ける
2. 谷の傾きに従って、小さな時間ずつ転がす
3. 着いた所のエネルギーの差で、受け入れるか決める
4. 勢いを捨てて、また付け直す

## 特性・トレードオフ

- **長所**: 遠くまで動けるので、標本どうしが似ない
- **決めること**: 時間の刻みと、転がす長さ

## 実装例

`hmc(30,14,0.22,5)` の結果は `1`(図と同じ入力)。

```python
import math

def hmc(samples: int, leaps: int, dt: float, seed: int) -> float:
    # 谷の形: (x² + (y / 0.5)²) / 2 を斜めにした物
    x = -2.4
    y = -1.6
    s = seed
    kept = 0
    for t in range(1, samples + 1):
        v: list[float] = []
        for k in range(2):
            s = s * 16807 % 2147483647
            u = s / 2147483647
            s = s * 16807 % 2147483647
            v.append(math.sqrt(-2 * math.log(u)) * math.cos(2 * math.pi * s / 2147483647))
        a = x
        b = y
        p = v[0]
        q = v[1]
        u0 = 0.8 * a + 0.6 * b
        w0 = -0.6 * a + 0.8 * b
        before = u0 * u0 / 1.44 / 2 + w0 * w0 / 0.2025 / 2 + (p * p + q * q) / 2
        for k in range(leaps + 1):
            # 半分だけ押す → 進む → … → 半分だけ押す
            g = (0.8 * a + 0.6 * b) / 1.44
            h = (-0.6 * a + 0.8 * b) / 0.2025
            half = 0.5 if k == 0 or k == leaps else 1.0
            p -= half * dt * (0.8 * g - 0.6 * h)
            q -= half * dt * (0.6 * g + 0.8 * h)
            if k < leaps:
                a += dt * p
                b += dt * q
        u1 = 0.8 * a + 0.6 * b
        w1 = -0.6 * a + 0.8 * b
        after = u1 * u1 / 1.44 / 2 + w1 * w1 / 0.2025 / 2 + (p * p + q * q) / 2
        s = s * 16807 % 2147483647
        ok = s / 2147483647 < math.exp(before - after)
        if ok:
            x = a
            y = b
            kept += 1
    return kept / samples
```

```typescript
function hmc(samples: number, leaps: number, dt: number, seed: number): number {
  // 谷の形: (x² + (y / 0.5)²) / 2 を斜めにした物
  let x = -2.4;
  let y = -1.6;
  let s = seed;
  let kept = 0;
  for (let t = 1; t <= samples; t++) {
    const v: number[] = [];
    for (let k = 0; k < 2; k++) {
      s = (s * 16807) % 2147483647;
      const u = s / 2147483647;
      s = (s * 16807) % 2147483647;
      v.push(Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * s / 2147483647));
    }
    let a = x;
    let b = y;
    let p = v[0];
    let q = v[1];
    const u0 = 0.8 * a + 0.6 * b;
    const w0 = -0.6 * a + 0.8 * b;
    const before = u0 * u0 / 1.44 / 2 + w0 * w0 / 0.2025 / 2 + (p * p + q * q) / 2;
    for (let k = 0; k <= leaps; k++) {
      // 半分だけ押す → 進む → … → 半分だけ押す
      const g = (0.8 * a + 0.6 * b) / 1.44;
      const h = (-0.6 * a + 0.8 * b) / 0.2025;
      const half = k === 0 || k === leaps ? 0.5 : 1.0;
      p -= half * dt * (0.8 * g - 0.6 * h);
      q -= half * dt * (0.6 * g + 0.8 * h);
      if (k < leaps) {
        a += dt * p;
        b += dt * q;
      }
    }
    const u1 = 0.8 * a + 0.6 * b;
    const w1 = -0.6 * a + 0.8 * b;
    const after = u1 * u1 / 1.44 / 2 + w1 * w1 / 0.2025 / 2 + (p * p + q * q) / 2;
    s = (s * 16807) % 2147483647;
    const ok = s / 2147483647 < Math.exp(before - after);
    if (ok) {
      x = a;
      y = b;
      kept++;
    }
  }
  return kept / samples;
}
```

```cpp
#include <cmath>
#include <numbers>
#include <vector>

double hmc(long long samples, long long leaps, double dt, long long seed) {
    // 谷の形: (x² + (y / 0.5)²) / 2 を斜めにした物
    double x = -2.4;
    double y = -1.6;
    long long s = seed;
    long long kept = 0;
    for (long long t = 1; t <= samples; t++) {
        std::vector<double> v;
        for (long long k = 0; k < 2; k++) {
            s = s * 16807 % 2147483647;
            double u = s / 2147483647.0;
            s = s * 16807 % 2147483647;
            v.push_back(std::sqrt(-2 * std::log(u)) * std::cos(2 * std::numbers::pi * s / 2147483647));
        }
        double a = x;
        double b = y;
        double p = v[0];
        double q = v[1];
        double u0 = 0.8 * a + 0.6 * b;
        double w0 = -0.6 * a + 0.8 * b;
        double before = u0 * u0 / 1.44 / 2 + w0 * w0 / 0.2025 / 2 + (p * p + q * q) / 2;
        for (long long k = 0; k <= leaps; k++) {
            // 半分だけ押す → 進む → … → 半分だけ押す
            double g = (0.8 * a + 0.6 * b) / 1.44;
            double h = (-0.6 * a + 0.8 * b) / 0.2025;
            double half = k == 0 || k == leaps ? 0.5 : 1.0;
            p -= half * dt * (0.8 * g - 0.6 * h);
            q -= half * dt * (0.6 * g + 0.8 * h);
            if (k < leaps) {
                a += dt * p;
                b += dt * q;
            }
        }
        double u1 = 0.8 * a + 0.6 * b;
        double w1 = -0.6 * a + 0.8 * b;
        double after = u1 * u1 / 1.44 / 2 + w1 * w1 / 0.2025 / 2 + (p * p + q * q) / 2;
        s = s * 16807 % 2147483647;
        bool ok = s / 2147483647.0 < std::exp(before - after);
        if (ok) {
            x = a;
            y = b;
            kept++;
        }
    }
    return (double)kept / samples;
}
```

```rust
fn hmc(samples: i64, leaps: i64, dt: f64, seed: i64) -> f64 {
    // 谷の形: (x² + (y / 0.5)²) / 2 を斜めにした物
    let mut x: f64 = -2.4;
    let mut y: f64 = -1.6;
    let mut s = seed;
    let mut kept: i64 = 0;
    for t in 1..=samples {
        let mut v: Vec<f64> = vec![];
        for k in 0..2 {
            s = s * 16807 % 2147483647;
            let u = s as f64 / 2147483647.0;
            s = s * 16807 % 2147483647;
            v.push((-2.0 * u.ln()).sqrt() * (2.0 * std::f64::consts::PI * s as f64 / 2147483647.0).cos());
        }
        let mut a = x;
        let mut b = y;
        let mut p = v[0];
        let mut q = v[1];
        let u0 = 0.8 * a + 0.6 * b;
        let w0 = -0.6 * a + 0.8 * b;
        let before = u0 * u0 / 1.44 / 2.0 + w0 * w0 / 0.2025 / 2.0 + (p * p + q * q) / 2.0;
        for k in 0..=leaps {
            // 半分だけ押す → 進む → … → 半分だけ押す
            let g = (0.8 * a + 0.6 * b) / 1.44;
            let h = (-0.6 * a + 0.8 * b) / 0.2025;
            let half = if k == 0 || k == leaps { 0.5 } else { 1.0 };
            p -= half * dt * (0.8 * g - 0.6 * h);
            q -= half * dt * (0.6 * g + 0.8 * h);
            if k < leaps {
                a += dt * p;
                b += dt * q;
            }
        }
        let u1 = 0.8 * a + 0.6 * b;
        let w1 = -0.6 * a + 0.8 * b;
        let after = u1 * u1 / 1.44 / 2.0 + w1 * w1 / 0.2025 / 2.0 + (p * p + q * q) / 2.0;
        s = s * 16807 % 2147483647;
        let ok = s as f64 / 2147483647.0 < (before - after).exp();
        if ok {
            x = a;
            y = b;
            kept += 1;
        }
    }
    kept as f64 / samples as f64
}
```

```csharp
static double Hmc(long samples, long leaps, double dt, long seed)
{
    // 谷の形: (x² + (y / 0.5)²) / 2 を斜めにした物
    double x = -2.4;
    double y = -1.6;
    long s = seed;
    long kept = 0;
    for (long t = 1; t <= samples; t++)
    {
        var v = new List<double>();
        for (long k = 0; k < 2; k++)
        {
            s = s * 16807 % 2147483647;
            double u = s / 2147483647.0;
            s = s * 16807 % 2147483647;
            v.Add(Math.Sqrt(-2 * Math.Log(u)) * Math.Cos(2 * Math.PI * s / 2147483647));
        }
        double a = x;
        double b = y;
        double p = v[0];
        double q = v[1];
        double u0 = 0.8 * a + 0.6 * b;
        double w0 = -0.6 * a + 0.8 * b;
        double before = u0 * u0 / 1.44 / 2 + w0 * w0 / 0.2025 / 2 + (p * p + q * q) / 2;
        for (long k = 0; k <= leaps; k++)
        {
            // 半分だけ押す → 進む → … → 半分だけ押す
            double g = (0.8 * a + 0.6 * b) / 1.44;
            double h = (-0.6 * a + 0.8 * b) / 0.2025;
            double half = k == 0 || k == leaps ? 0.5 : 1.0;
            p -= half * dt * (0.8 * g - 0.6 * h);
            q -= half * dt * (0.6 * g + 0.8 * h);
            if (k < leaps)
            {
                a += dt * p;
                b += dt * q;
            }
        }
        double u1 = 0.8 * a + 0.6 * b;
        double w1 = -0.6 * a + 0.8 * b;
        double after = u1 * u1 / 1.44 / 2 + w1 * w1 / 0.2025 / 2 + (p * p + q * q) / 2;
        s = s * 16807 % 2147483647;
        bool ok = s / 2147483647.0 < Math.Exp(before - after);
        if (ok)
        {
            x = a;
            y = b;
            kept++;
        }
    }
    return (double)kept / samples;
}
```
