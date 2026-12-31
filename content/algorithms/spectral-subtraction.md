---
name: スペクトル減算
category: 音響・信号処理
subcategory: 音響効果・DSP
complexity: O(n log n)
summary: 音のない部分で雑音の高さごとの大きさを調べ、全体から引いて、声だけを残す。
---

## 概要

1979 年、ボルは、飛行機の中のような騒がしい所の声を聞きやすくするため、話していない間の音から雑音の性質を覚え、高さごとに引き算する方法を示した。仕組みはとても単純で、今の雑音除去の出発点になった。引きすぎると、水の泡のような音が残る。

## 仕組み

1. 話していない部分で、高さごとの雑音の大きさを測る
2. 声のある部分も、高さごとの大きさに分ける
3. 雑音の分を引き(負なら 0)、もとの波に戻す

## 特性・トレードオフ

- **弱点**: 引き残しがぽつぽつ残り、「音楽的雑音」と呼ばれる音になる
- **発展**: 引く代わりに割合を掛けるウィーナーフィルタ

## 実装例

`denoise(48)` の結果は `[0,0.3827,0.7071,0.9239,1,0.9239,0.7071,0.3827,0,-0.3827,-0.7071,-0.9239,-1,-0.9239,-0.7071,-0.3827,0,0.3827,0.7071,0.9239,1,0.9239,0.7071,0.3827,0,-0…`(図と同じ入力)。

```python
import math

def denoise(n: int) -> list[float]:
    x: list[float] = []
    noise: list[float] = []
    half = n // 2
    for i in range(n):
        h = 0.4 * math.sin(2 * math.pi * 14 * i / n) + 0.3 * math.cos(2 * math.pi * 19 * i / n)
        noise.append(0.4 * math.cos(2 * math.pi * 14 * i / n) + 0.3 * math.sin(2 * math.pi * 19 * i / n))
        x.append(math.sin(2 * math.pi * 3 * i / n) + h)
    out = [0.0] * n
    for k in range(half):
        c = 0.0
        s = 0.0
        nc = 0.0
        ns = 0.0
        for i in range(n):
            w = 2 * math.pi * k * i / n
            c += 2 * x[i] * math.cos(w) / n
            s += 2 * x[i] * math.sin(w) / n
            nc += 2 * noise[i] * math.cos(w) / n
            ns += 2 * noise[i] * math.sin(w) / n
        a = math.hypot(c, s)
        b = math.hypot(nc, ns)
        keep = max(0.0, a - b) / a if a > 1e-9 else 0.0
        for i in range(n):
            w = 2 * math.pi * k * i / n
            out[i] += keep * (c * math.cos(w) + s * math.sin(w))
    return out
```

```typescript
function denoise(n: number): number[] {
  const x: number[] = [];
  const noise: number[] = [];
  const half = Math.floor(n / 2);
  for (let i = 0; i < n; i++) {
    const h = 0.4 * Math.sin(2 * Math.PI * 14 * i / n) + 0.3 * Math.cos(2 * Math.PI * 19 * i / n);
    noise.push(0.4 * Math.cos(2 * Math.PI * 14 * i / n) + 0.3 * Math.sin(2 * Math.PI * 19 * i / n));
    x.push(Math.sin(2 * Math.PI * 3 * i / n) + h);
  }
  const out = Array<number>(n).fill(0.0);
  for (let k = 0; k < half; k++) {
    let c = 0.0;
    let s = 0.0;
    let nc = 0.0;
    let ns = 0.0;
    for (let i = 0; i < n; i++) {
      const w = 2 * Math.PI * k * i / n;
      c += 2 * x[i] * Math.cos(w) / n;
      s += 2 * x[i] * Math.sin(w) / n;
      nc += 2 * noise[i] * Math.cos(w) / n;
      ns += 2 * noise[i] * Math.sin(w) / n;
    }
    const a = Math.hypot(c, s);
    const b = Math.hypot(nc, ns);
    const keep = a > 1e-9 ? Math.max(0.0, a - b) / a : 0.0;
    for (let i = 0; i < n; i++) {
      const w = 2 * Math.PI * k * i / n;
      out[i] += keep * (c * Math.cos(w) + s * Math.sin(w));
    }
  }
  return out;
}
```

```cpp
#include <algorithm>
#include <cmath>
#include <numbers>
#include <vector>

std::vector<double> denoise(int n) {
    std::vector<double> x;
    std::vector<double> noise;
    int half = n / 2;
    for (int i = 0; i < n; i++) {
        double h = 0.4 * std::sin(2 * std::numbers::pi * 14 * i / n) + 0.3 * std::cos(2 * std::numbers::pi * 19 * i / n);
        noise.push_back(0.4 * std::cos(2 * std::numbers::pi * 14 * i / n) + 0.3 * std::sin(2 * std::numbers::pi * 19 * i / n));
        x.push_back(std::sin(2 * std::numbers::pi * 3 * i / n) + h);
    }
    std::vector<double> out(n, 0.0);
    for (int k = 0; k < half; k++) {
        double c = 0.0;
        double s = 0.0;
        double nc = 0.0;
        double ns = 0.0;
        for (int i = 0; i < n; i++) {
            double w = 2 * std::numbers::pi * k * i / n;
            c += 2 * x[i] * std::cos(w) / n;
            s += 2 * x[i] * std::sin(w) / n;
            nc += 2 * noise[i] * std::cos(w) / n;
            ns += 2 * noise[i] * std::sin(w) / n;
        }
        double a = std::hypot(c, s);
        double b = std::hypot(nc, ns);
        double keep = a > 1e-9 ? std::max(0.0, a - b) / a : 0.0;
        for (int i = 0; i < n; i++) {
            double w = 2 * std::numbers::pi * k * i / n;
            out[i] += keep * (c * std::cos(w) + s * std::sin(w));
        }
    }
    return out;
}
```

```rust
fn denoise(n: i32) -> Vec<f64> {
    let mut x: Vec<f64> = vec![];
    let mut noise: Vec<f64> = vec![];
    let half = n / 2;
    for i in 0..n {
        let h = 0.4 * (2.0 * std::f64::consts::PI * 14.0 * i as f64 / n as f64).sin() + 0.3 * (2.0 * std::f64::consts::PI * 19.0 * i as f64 / n as f64).cos();
        noise.push(0.4 * (2.0 * std::f64::consts::PI * 14.0 * i as f64 / n as f64).cos() + 0.3 * (2.0 * std::f64::consts::PI * 19.0 * i as f64 / n as f64).sin());
        x.push((2.0 * std::f64::consts::PI * 3.0 * i as f64 / n as f64).sin() + h);
    }
    let mut out = vec![0.0_f64; n as usize];
    for k in 0..half {
        let mut c: f64 = 0.0;
        let mut s: f64 = 0.0;
        let mut nc: f64 = 0.0;
        let mut ns: f64 = 0.0;
        for i in 0..n {
            let w = 2.0 * std::f64::consts::PI * k as f64 * i as f64 / n as f64;
            c += 2.0 * x[i as usize] * w.cos() / n as f64;
            s += 2.0 * x[i as usize] * w.sin() / n as f64;
            nc += 2.0 * noise[i as usize] * w.cos() / n as f64;
            ns += 2.0 * noise[i as usize] * w.sin() / n as f64;
        }
        let a = c.hypot(s);
        let b = nc.hypot(ns);
        let keep = if a > 1e-9 { 0.0_f64.max(a - b) / a } else { 0.0 };
        for i in 0..n {
            let w = 2.0 * std::f64::consts::PI * k as f64 * i as f64 / n as f64;
            out[i as usize] += keep * (c * w.cos() + s * w.sin());
        }
    }
    out
}
```

```csharp
static List<double> Denoise(int n)
{
    var x = new List<double>();
    var noise = new List<double>();
    int half = n / 2;
    for (int i = 0; i < n; i++)
    {
        double h = 0.4 * Math.Sin(2 * Math.PI * 14 * i / n) + 0.3 * Math.Cos(2 * Math.PI * 19 * i / n);
        noise.Add(0.4 * Math.Cos(2 * Math.PI * 14 * i / n) + 0.3 * Math.Sin(2 * Math.PI * 19 * i / n));
        x.Add(Math.Sin(2 * Math.PI * 3 * i / n) + h);
    }
    List<double> @out = Enumerable.Repeat(0.0, n).ToList();
    for (int k = 0; k < half; k++)
    {
        double c = 0.0;
        double s = 0.0;
        double nc = 0.0;
        double ns = 0.0;
        for (int i = 0; i < n; i++)
        {
            double w = 2 * Math.PI * k * i / n;
            c += 2 * x[i] * Math.Cos(w) / n;
            s += 2 * x[i] * Math.Sin(w) / n;
            nc += 2 * noise[i] * Math.Cos(w) / n;
            ns += 2 * noise[i] * Math.Sin(w) / n;
        }
        double a = Math.Sqrt(c * c + s * s);
        double b = Math.Sqrt(nc * nc + ns * ns);
        double keep = a > 1e-9 ? Math.Max(0.0, a - b) / a : 0.0;
        for (int i = 0; i < n; i++)
        {
            double w = 2 * Math.PI * k * i / n;
            @out[i] += keep * (c * Math.Cos(w) + s * Math.Sin(w));
        }
    }
    return @out;
}
```
