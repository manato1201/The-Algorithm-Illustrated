---
name: ロム・スカーグル法
category: 数値計算
subcategory: 信号処理
complexity: O(標本の数 × 試す周期の数)
summary: 測った時刻がばらばらでも、いろいろな速さの波を最小二乗で当てはめ、かくれた周期を見つける。
---

## 概要

星の明るさは、晴れた夜にしか測れない。ふつうのフーリエ変換は、同じ間隔で測った値が前提なので使えない。1976 年にロム、1982 年にスカーグルが、時刻がばらばらでも正しく比べられる式にまとめた。太陽の外の惑星や、明るさの変わる星を探すのに使われている。

## 仕組み

1. 試す速さ ω ごとに、sin と cos がちょうど直角になるずらし τ を決める
2. それぞれの波と値を掛けて足し、強さを出す
3. いちばん強い ω が、かくれた周期

## 特性・トレードオフ

- **長所**: 測り忘れや、穴のある記録でもそのまま使える
- **注意**: 観測の間隔そのものの周期(1 日など)が、にせの山になる

## 実装例

`lombScargle(26,1.7,40,4)` の結果は `1.68`(図と同じ入力)。

```python
import math

def lomb_scargle(n: int, truth: float, tries: int, seed: int) -> float:
    t: list[float] = []
    y: list[float] = []
    s = seed
    now = 0.0
    for i in range(n):
        s = s * 16807 % 2147483647
        now += 0.2 + s / 2147483647 * 1.1
        t.append(now)
        s = s * 16807 % 2147483647
        y.append(math.sin(truth * now + 0.6) + (s / 2147483647 - 0.5) * 0.6)
    best = 0.0
    top = -1.0
    for k in range(1, tries + 1):
        w = k * 0.08
        a = 0.0
        b = 0.0
        for v in t:
            a += math.sin(2 * w * v)
            b += math.cos(2 * w * v)
        tau = math.atan2(a, b) / (2 * w)
        yc = 0.0
        ys = 0.0
        cc = 0.0
        ss = 0.0
        for i in range(n):
            c = math.cos(w * (t[i] - tau))
            d = math.sin(w * (t[i] - tau))
            yc += y[i] * c
            ys += y[i] * d
            cc += c * c
            ss += d * d
        p = (yc * yc / cc + ys * ys / ss) / 2
        if p > top:
            top = p
            best = w
    return best
```

```typescript
function lombScargle(n: number, truth: number, tries: number, seed: number): number {
  const t: number[] = [];
  const y: number[] = [];
  let s = seed;
  let now = 0.0;
  for (let i = 0; i < n; i++) {
    s = (s * 16807) % 2147483647;
    now += 0.2 + s / 2147483647 * 1.1;
    t.push(now);
    s = (s * 16807) % 2147483647;
    y.push(Math.sin(truth * now + 0.6) + (s / 2147483647 - 0.5) * 0.6);
  }
  let best = 0.0;
  let top = -1.0;
  for (let k = 1; k <= tries; k++) {
    const w = k * 0.08;
    let a = 0.0;
    let b = 0.0;
    for (const v of t) {
      a += Math.sin(2 * w * v);
      b += Math.cos(2 * w * v);
    }
    const tau = Math.atan2(a, b) / (2 * w);
    let yc = 0.0;
    let ys = 0.0;
    let cc = 0.0;
    let ss = 0.0;
    for (let i = 0; i < n; i++) {
      const c = Math.cos(w * (t[i] - tau));
      const d = Math.sin(w * (t[i] - tau));
      yc += y[i] * c;
      ys += y[i] * d;
      cc += c * c;
      ss += d * d;
    }
    const p = (yc * yc / cc + ys * ys / ss) / 2;
    if (p > top) {
      top = p;
      best = w;
    }
  }
  return best;
}
```

```cpp
#include <cmath>
#include <vector>

double lombScargle(long long n, double truth, long long tries, long long seed) {
    std::vector<double> t;
    std::vector<double> y;
    long long s = seed;
    double now = 0.0;
    for (long long i = 0; i < n; i++) {
        s = s * 16807 % 2147483647;
        now += 0.2 + s / 2147483647.0 * 1.1;
        t.push_back(now);
        s = s * 16807 % 2147483647;
        y.push_back(std::sin(truth * now + 0.6) + (s / 2147483647.0 - 0.5) * 0.6);
    }
    double best = 0.0;
    double top = -1.0;
    for (long long k = 1; k <= tries; k++) {
        double w = k * 0.08;
        double a = 0.0;
        double b = 0.0;
        for (double v : t) {
            a += std::sin(2 * w * v);
            b += std::cos(2 * w * v);
        }
        double tau = std::atan2(a, b) / (2 * w);
        double yc = 0.0;
        double ys = 0.0;
        double cc = 0.0;
        double ss = 0.0;
        for (long long i = 0; i < n; i++) {
            double c = std::cos(w * (t[i] - tau));
            double d = std::sin(w * (t[i] - tau));
            yc += y[i] * c;
            ys += y[i] * d;
            cc += c * c;
            ss += d * d;
        }
        double p = (yc * yc / cc + ys * ys / ss) / 2;
        if (p > top) {
            top = p;
            best = w;
        }
    }
    return best;
}
```

```rust
fn lomb_scargle(n: i64, truth: f64, tries: i64, seed: i64) -> f64 {
    let mut t: Vec<f64> = vec![];
    let mut y: Vec<f64> = vec![];
    let mut s = seed;
    let mut now: f64 = 0.0;
    for i in 0..n {
        s = s * 16807 % 2147483647;
        now += 0.2 + s as f64 / 2147483647.0 * 1.1;
        t.push(now);
        s = s * 16807 % 2147483647;
        y.push((truth * now + 0.6).sin() + (s as f64 / 2147483647.0 - 0.5) * 0.6);
    }
    let mut best: f64 = 0.0;
    let mut top: f64 = -1.0;
    for k in 1..=tries {
        let w = k as f64 * 0.08;
        let mut a: f64 = 0.0;
        let mut b: f64 = 0.0;
        for &v in &t {
            a += (2.0 * w * v).sin();
            b += (2.0 * w * v).cos();
        }
        let tau = a.atan2(b) / (2.0 * w);
        let mut yc: f64 = 0.0;
        let mut ys: f64 = 0.0;
        let mut cc: f64 = 0.0;
        let mut ss: f64 = 0.0;
        for i in 0..n {
            let c = (w * (t[i as usize] - tau)).cos();
            let d = (w * (t[i as usize] - tau)).sin();
            yc += y[i as usize] * c;
            ys += y[i as usize] * d;
            cc += c * c;
            ss += d * d;
        }
        let p = (yc * yc / cc + ys * ys / ss) / 2.0;
        if p > top {
            top = p;
            best = w;
        }
    }
    best
}
```

```csharp
static double LombScargle(long n, double truth, long tries, long seed)
{
    var t = new List<double>();
    var y = new List<double>();
    long s = seed;
    double now = 0.0;
    for (long i = 0; i < n; i++)
    {
        s = s * 16807 % 2147483647;
        now += 0.2 + s / 2147483647.0 * 1.1;
        t.Add(now);
        s = s * 16807 % 2147483647;
        y.Add(Math.Sin(truth * now + 0.6) + (s / 2147483647.0 - 0.5) * 0.6);
    }
    double best = 0.0;
    double top = -1.0;
    for (long k = 1; k <= tries; k++)
    {
        double w = k * 0.08;
        double a = 0.0;
        double b = 0.0;
        foreach (double v in t)
        {
            a += Math.Sin(2 * w * v);
            b += Math.Cos(2 * w * v);
        }
        double tau = Math.Atan2(a, b) / (2 * w);
        double yc = 0.0;
        double ys = 0.0;
        double cc = 0.0;
        double ss = 0.0;
        for (long i = 0; i < n; i++)
        {
            double c = Math.Cos(w * (t[(int)i] - tau));
            double d = Math.Sin(w * (t[(int)i] - tau));
            yc += y[(int)i] * c;
            ys += y[(int)i] * d;
            cc += c * c;
            ss += d * d;
        }
        double p = (yc * yc / cc + ys * ys / ss) / 2;
        if (p > top)
        {
            top = p;
            best = w;
        }
    }
    return best;
}
```
