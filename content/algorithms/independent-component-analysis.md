---
name: 独立成分分析(ICA)
category: 機械学習
subcategory: 教師なし学習
complexity: "1 回が O(点の数)"
summary: 混ざった信号を、「いちばん正規分布らしくない向き」に回して、元の別々の信号に分ける。
---

## 概要

パーティーで何人もの声が混ざっても、人は 1 人の声を聞き分けられる。1980 年代にエローたち、1994 年にコモンが、「別々の信号を混ぜると正規分布に近づくので、逆に最も遠い向きを探せばよい」と整理した。脳波から、まばたきの影響を取り除くのにも使われる。

## 仕組み

1. 平均を 0 に、広がりをどの向きも同じにそろえる
2. 向きを少しずつ回し、とがり具合(4 乗の平均)を測る
3. 正規分布の 3 からいちばん離れた向きが、元の信号

## 特性・トレードオフ

- **分からないこと**: 元の順番と、大きさ・向きの符号
- **条件**: 元の信号が独立で、正規分布でないこと

## 実装例

`ica(60,24)` の結果は `[1.0026,-0.1256]`(図と同じ入力)。

```python
import math

def ica(n: int, tries: int) -> list[float]:
    # 元の信号は 2 つ(sin と、のこぎり)。混ぜてから、広がりをそろえてある
    a: list[float] = []
    b: list[float] = []
    x: list[float] = []
    y: list[float] = []
    ma = 0.0
    mb = 0.0
    for i in range(n):
        a.append(math.sin(2 * math.pi * i * 3 / n) * math.sqrt(2))
        b.append((i * 7 % n / n - 0.5) * math.sqrt(12))
        x.append(math.cos(0.7) * a[i] - math.sin(0.7) * b[i])
        y.append(math.sin(0.7) * a[i] + math.cos(0.7) * b[i])
    top = -1.0
    best = 0.0
    for k in range(tries):
        q = k * math.pi / 2 / tries
        four = 0.0
        for i in range(n):
            u = math.cos(q) * x[i] + math.sin(q) * y[i]
            v = -math.sin(q) * x[i] + math.cos(q) * y[i]
            four += (u * u * u * u + v * v * v * v) / n
        far = abs(four / 2 - 3)
        if far > top:
            top = far
            best = q
    for i in range(n):
        u = math.cos(best) * x[i] + math.sin(best) * y[i]
        ma += u * a[i] / n
        mb += u * b[i] / n
    return [ma, mb]
```

```typescript
function ica(n: number, tries: number): number[] {
  // 元の信号は 2 つ(sin と、のこぎり)。混ぜてから、広がりをそろえてある
  const a: number[] = [];
  const b: number[] = [];
  const x: number[] = [];
  const y: number[] = [];
  let ma = 0.0;
  let mb = 0.0;
  for (let i = 0; i < n; i++) {
    a.push(Math.sin(2 * Math.PI * i * 3 / n) * Math.sqrt(2));
    b.push((i * 7 % n / n - 0.5) * Math.sqrt(12));
    x.push(Math.cos(0.7) * a[i] - Math.sin(0.7) * b[i]);
    y.push(Math.sin(0.7) * a[i] + Math.cos(0.7) * b[i]);
  }
  let top = -1.0;
  let best = 0.0;
  for (let k = 0; k < tries; k++) {
    const q = k * Math.PI / 2 / tries;
    let four = 0.0;
    for (let i = 0; i < n; i++) {
      const u = Math.cos(q) * x[i] + Math.sin(q) * y[i];
      const v = -Math.sin(q) * x[i] + Math.cos(q) * y[i];
      four += (u * u * u * u + v * v * v * v) / n;
    }
    const far = Math.abs(four / 2 - 3);
    if (far > top) {
      top = far;
      best = q;
    }
  }
  for (let i = 0; i < n; i++) {
    const u = Math.cos(best) * x[i] + Math.sin(best) * y[i];
    ma += u * a[i] / n;
    mb += u * b[i] / n;
  }
  return [ma, mb];
}
```

```cpp
#include <cmath>
#include <numbers>
#include <vector>

std::vector<double> ica(int n, int tries) {
    // 元の信号は 2 つ(sin と、のこぎり)。混ぜてから、広がりをそろえてある
    std::vector<double> a;
    std::vector<double> b;
    std::vector<double> x;
    std::vector<double> y;
    double ma = 0.0;
    double mb = 0.0;
    for (int i = 0; i < n; i++) {
        a.push_back(std::sin(2 * std::numbers::pi * i * 3 / n) * std::sqrt(2));
        b.push_back(((double)(i * 7 % n) / n - 0.5) * std::sqrt(12));
        x.push_back(std::cos(0.7) * a[i] - std::sin(0.7) * b[i]);
        y.push_back(std::sin(0.7) * a[i] + std::cos(0.7) * b[i]);
    }
    double top = -1.0;
    double best = 0.0;
    for (int k = 0; k < tries; k++) {
        double q = k * std::numbers::pi / 2 / tries;
        double four = 0.0;
        for (int i = 0; i < n; i++) {
            double u = std::cos(q) * x[i] + std::sin(q) * y[i];
            double v = -std::sin(q) * x[i] + std::cos(q) * y[i];
            four += (u * u * u * u + v * v * v * v) / n;
        }
        double far_ = std::abs(four / 2 - 3);
        if (far_ > top) {
            top = far_;
            best = q;
        }
    }
    for (int i = 0; i < n; i++) {
        double u = std::cos(best) * x[i] + std::sin(best) * y[i];
        ma += u * a[i] / n;
        mb += u * b[i] / n;
    }
    return std::vector<double>{ma, mb};
}
```

```rust
fn ica(n: i32, tries: i32) -> Vec<f64> {
    // 元の信号は 2 つ(sin と、のこぎり)。混ぜてから、広がりをそろえてある
    let mut a: Vec<f64> = vec![];
    let mut b: Vec<f64> = vec![];
    let mut x: Vec<f64> = vec![];
    let mut y: Vec<f64> = vec![];
    let mut ma: f64 = 0.0;
    let mut mb: f64 = 0.0;
    for i in 0..n {
        a.push((2.0 * std::f64::consts::PI * i as f64 * 3.0 / n as f64).sin() * 2.0_f64.sqrt());
        b.push(((i * 7 % n) as f64 / n as f64 - 0.5) * 12.0_f64.sqrt());
        x.push(0.7_f64.cos() * a[i as usize] - 0.7_f64.sin() * b[i as usize]);
        y.push(0.7_f64.sin() * a[i as usize] + 0.7_f64.cos() * b[i as usize]);
    }
    let mut top: f64 = -1.0;
    let mut best: f64 = 0.0;
    for k in 0..tries {
        let q = k as f64 * std::f64::consts::PI / 2.0 / tries as f64;
        let mut four: f64 = 0.0;
        for i in 0..n {
            let u = q.cos() * x[i as usize] + q.sin() * y[i as usize];
            let v = -q.sin() * x[i as usize] + q.cos() * y[i as usize];
            four += (u * u * u * u + v * v * v * v) / n as f64;
        }
        let far = (four / 2.0 - 3.0).abs();
        if far > top {
            top = far;
            best = q;
        }
    }
    for i in 0..n {
        let u = best.cos() * x[i as usize] + best.sin() * y[i as usize];
        ma += u * a[i as usize] / n as f64;
        mb += u * b[i as usize] / n as f64;
    }
    vec![ma, mb]
}
```

```csharp
static List<double> Ica(int n, int tries)
{
    // 元の信号は 2 つ(sin と、のこぎり)。混ぜてから、広がりをそろえてある
    var a = new List<double>();
    var b = new List<double>();
    var x = new List<double>();
    var y = new List<double>();
    double ma = 0.0;
    double mb = 0.0;
    for (int i = 0; i < n; i++)
    {
        a.Add(Math.Sin(2 * Math.PI * i * 3 / n) * Math.Sqrt(2));
        b.Add(((double)(i * 7 % n) / n - 0.5) * Math.Sqrt(12));
        x.Add(Math.Cos(0.7) * a[i] - Math.Sin(0.7) * b[i]);
        y.Add(Math.Sin(0.7) * a[i] + Math.Cos(0.7) * b[i]);
    }
    double top = -1.0;
    double best = 0.0;
    for (int k = 0; k < tries; k++)
    {
        double q = k * Math.PI / 2 / tries;
        double four = 0.0;
        for (int i = 0; i < n; i++)
        {
            double u = Math.Cos(q) * x[i] + Math.Sin(q) * y[i];
            double v = -Math.Sin(q) * x[i] + Math.Cos(q) * y[i];
            four += (u * u * u * u + v * v * v * v) / n;
        }
        double far = Math.Abs(four / 2 - 3);
        if (far > top)
        {
            top = far;
            best = q;
        }
    }
    for (int i = 0; i < n; i++)
    {
        double u = Math.Cos(best) * x[i] + Math.Sin(best) * y[i];
        ma += u * a[i] / n;
        mb += u * b[i] / n;
    }
    return new List<double> { ma, mb };
}
```
