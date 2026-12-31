---
name: レプリカ交換法
category: 最適化・確率的手法
subcategory: 進化的・確率的手法
complexity: O(段の数 × 歩数)
summary: 熱い探索と冷たい探索を同時に走らせ、ときどき居場所を取りかえて、冷たい方が浅い谷に閉じこめられるのを防ぐ。
---

## 概要

焼きなましは、冷やす速さを決めるのが難しく、冷えたら戻れない。1986 年にスウェンドセンとワンが考え、1990 年代に福島孝治さんたちが磨いた方法は、冷やさずに、いろいろな温度を並べて走らせる。熱い方が見つけた谷を、冷たい方が受け取って深く調べる。

## 仕組み

1. 温度の違う探索を、同時に少しずつ進める
2. となりの温度どうしで、場所を取りかえるか決める
3. 冷たい方が高い所にいれば必ず、そうでなくても確率で取りかえる
4. いちばん冷たい探索の答えを使う

## 特性・トレードオフ

- **正しさ**: 取りかえの確率を決まり通りにすれば、つりあいが崩れない
- **並列**: 温度ごとに別の計算機で走らせられる

## 実装例

`temper([0.08,0.5,2.5],160,4)` の結果は `-1.6`(図と同じ入力)。

```python
import math

def temper(temp: list[float], steps: int, seed: int) -> float:
    n = len(temp)
    x = [-3.0] * n
    e: list[float] = []
    for v in x:
        e.append(0.12 * (v - 2) * (v - 2) - 1.6 * math.exp(-(v - 2) * (v - 2) * 4) - 0.9 * math.exp(-(v + 3) * (v + 3) * 2))
    s = seed
    best = e[0]
    swaps = 0
    for t in range(1, steps + 1):
        for i in range(n):
            s = s * 16807 % 2147483647
            y = max(-5, min(5, x[i] + (s / 2147483647 - 0.5) * 1.2))
            h = 0.12 * (y - 2) * (y - 2) - 1.6 * math.exp(-(y - 2) * (y - 2) * 4) - 0.9 * math.exp(-(y + 3) * (y + 3) * 2)
            s = s * 16807 % 2147483647
            if h <= e[i] or s / 2147483647 < math.exp((e[i] - h) / temp[i]):
                x[i] = y
                e[i] = h
            best = min(best, e[i])
        if t % 4 == 0:
            i = t // 4 % (n - 1)
            gain = (1 / temp[i] - 1 / temp[i + 1]) * (e[i] - e[i + 1])
            s = s * 16807 % 2147483647
            if gain >= 0 or s / 2147483647 < math.exp(gain):
                a = x[i]
                b = e[i]
                x[i] = x[i + 1]
                e[i] = e[i + 1]
                x[i + 1] = a
                e[i + 1] = b
                swaps += 1
    return best
```

```typescript
function temper(temp: number[], steps: number, seed: number): number {
  const n = temp.length;
  const x = Array<number>(n).fill(-3.0);
  const e: number[] = [];
  for (const v of x) {
    e.push(0.12 * (v - 2) * (v - 2) - 1.6 * Math.exp(-(v - 2) * (v - 2) * 4) - 0.9 * Math.exp(-(v + 3) * (v + 3) * 2));
  }
  let s = seed;
  let best = e[0];
  let swaps = 0;
  for (let t = 1; t <= steps; t++) {
    for (let i = 0; i < n; i++) {
      s = (s * 16807) % 2147483647;
      const y = Math.max(-5, Math.min(5, x[i] + (s / 2147483647 - 0.5) * 1.2));
      const h = 0.12 * (y - 2) * (y - 2) - 1.6 * Math.exp(-(y - 2) * (y - 2) * 4) - 0.9 * Math.exp(-(y + 3) * (y + 3) * 2);
      s = (s * 16807) % 2147483647;
      if (h <= e[i] || s / 2147483647 < Math.exp((e[i] - h) / temp[i])) {
        x[i] = y;
        e[i] = h;
      }
      best = Math.min(best, e[i]);
    }
    if (t % 4 === 0) {
      const i = Math.floor(t / 4) % (n - 1);
      const gain = (1 / temp[i] - 1 / temp[i + 1]) * (e[i] - e[i + 1]);
      s = (s * 16807) % 2147483647;
      if (gain >= 0 || s / 2147483647 < Math.exp(gain)) {
        const a = x[i];
        const b = e[i];
        x[i] = x[i + 1];
        e[i] = e[i + 1];
        x[i + 1] = a;
        e[i + 1] = b;
        swaps++;
      }
    }
  }
  return best;
}
```

```cpp
#include <algorithm>
#include <cmath>
#include <vector>

double temper(const std::vector<double>& temp, long long steps, long long seed) {
    long long n = (long long)temp.size();
    std::vector<double> x(n, -3.0);
    std::vector<double> e;
    for (double v : x) {
        e.push_back(0.12 * (v - 2) * (v - 2) - 1.6 * std::exp(-(v - 2) * (v - 2) * 4) - 0.9 * std::exp(-(v + 3) * (v + 3) * 2));
    }
    long long s = seed;
    double best = e[0];
    long long swaps = 0;
    for (long long t = 1; t <= steps; t++) {
        for (long long i = 0; i < n; i++) {
            s = s * 16807 % 2147483647;
            double y = std::max<double>(-5, std::min<double>(5.0, x[i] + (s / 2147483647.0 - 0.5) * 1.2));
            double h = 0.12 * (y - 2) * (y - 2) - 1.6 * std::exp(-(y - 2) * (y - 2) * 4) - 0.9 * std::exp(-(y + 3) * (y + 3) * 2);
            s = s * 16807 % 2147483647;
            if (h <= e[i] || s / 2147483647.0 < std::exp((e[i] - h) / temp[i])) {
                x[i] = y;
                e[i] = h;
            }
            best = std::min<double>(best, e[i]);
        }
        if (t % 4 == 0) {
            long long i = t / 4 % (n - 1);
            double gain = (1 / temp[i] - 1 / temp[i + 1]) * (e[i] - e[i + 1]);
            s = s * 16807 % 2147483647;
            if (gain >= 0 || s / 2147483647.0 < std::exp(gain)) {
                double a = x[i];
                double b = e[i];
                x[i] = x[i + 1];
                e[i] = e[i + 1];
                x[i + 1] = a;
                e[i + 1] = b;
                swaps++;
            }
        }
    }
    return best;
}
```

```rust
fn temper(temp: &[f64], steps: i64, seed: i64) -> f64 {
    let n = temp.len() as i64;
    let mut x = vec![-3.0_f64; n as usize];
    let mut e: Vec<f64> = vec![];
    for &v in &x {
        e.push(0.12 * (v - 2.0) * (v - 2.0) - 1.6 * (-(v - 2.0) * (v - 2.0) * 4.0).exp() - 0.9 * (-(v + 3.0) * (v + 3.0) * 2.0).exp());
    }
    let mut s = seed;
    let mut best = e[0];
    let mut swaps: i64 = 0;
    for t in 1..=steps {
        for i in 0..n {
            s = s * 16807 % 2147483647;
            let y = (-5.0_f64).max(5.0_f64.min(x[i as usize] + (s as f64 / 2147483647.0 - 0.5) * 1.2));
            let h = 0.12 * (y - 2.0) * (y - 2.0) - 1.6 * (-(y - 2.0) * (y - 2.0) * 4.0).exp() - 0.9 * (-(y + 3.0) * (y + 3.0) * 2.0).exp();
            s = s * 16807 % 2147483647;
            if h <= e[i as usize] || s as f64 / 2147483647.0 < ((e[i as usize] - h) / temp[i as usize]).exp() {
                x[i as usize] = y;
                e[i as usize] = h;
            }
            best = best.min(e[i as usize]);
        }
        if t % 4 == 0 {
            let mut i = t / 4 % (n - 1);
            let gain = (1.0 / temp[i as usize] - 1.0 / temp[(i + 1) as usize]) * (e[i as usize] - e[(i + 1) as usize]);
            s = s * 16807 % 2147483647;
            if gain >= 0.0 || s as f64 / 2147483647.0 < gain.exp() {
                let a = x[i as usize];
                let b = e[i as usize];
                x[i as usize] = x[(i + 1) as usize];
                e[i as usize] = e[(i + 1) as usize];
                x[(i + 1) as usize] = a;
                e[(i + 1) as usize] = b;
                swaps += 1;
            }
        }
    }
    best
}
```

```csharp
static double Temper(List<double> temp, long steps, long seed)
{
    long n = temp.Count;
    List<double> x = Enumerable.Repeat(-3.0, (int)n).ToList();
    var e = new List<double>();
    foreach (double v in x)
    {
        e.Add(0.12 * (v - 2) * (v - 2) - 1.6 * Math.Exp(-(v - 2) * (v - 2) * 4) - 0.9 * Math.Exp(-(v + 3) * (v + 3) * 2));
    }
    long s = seed;
    double best = e[0];
    long swaps = 0;
    for (long t = 1; t <= steps; t++)
    {
        for (long i = 0; i < n; i++)
        {
            s = s * 16807 % 2147483647;
            double y = Math.Max(-5, Math.Min(5.0, x[(int)i] + (s / 2147483647.0 - 0.5) * 1.2));
            double h = 0.12 * (y - 2) * (y - 2) - 1.6 * Math.Exp(-(y - 2) * (y - 2) * 4) - 0.9 * Math.Exp(-(y + 3) * (y + 3) * 2);
            s = s * 16807 % 2147483647;
            if (h <= e[(int)i] || s / 2147483647.0 < Math.Exp((e[(int)i] - h) / temp[(int)i]))
            {
                x[(int)i] = y;
                e[(int)i] = h;
            }
            best = Math.Min(best, e[(int)i]);
        }
        if (t % 4 == 0)
        {
            long i = t / 4 % (n - 1);
            double gain = (1 / temp[(int)i] - 1 / temp[(int)(i + 1)]) * (e[(int)i] - e[(int)(i + 1)]);
            s = s * 16807 % 2147483647;
            if (gain >= 0 || s / 2147483647.0 < Math.Exp(gain))
            {
                double a = x[(int)i];
                double b = e[(int)i];
                x[(int)i] = x[(int)(i + 1)];
                e[(int)i] = e[(int)(i + 1)];
                x[(int)(i + 1)] = a;
                e[(int)(i + 1)] = b;
                swaps++;
            }
        }
    }
    return best;
}
```
