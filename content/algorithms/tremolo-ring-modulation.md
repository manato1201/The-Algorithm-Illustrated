---
name: トレモロとリングモジュレーション
category: 音響・信号処理
subcategory: 音響効果・DSP
complexity: "1 標本が O(1)"
summary: 音にゆっくりした波を掛けると大きさが揺れ、速い波を掛けると、もとにない高さの音が生まれる。
---

## 概要

同じ「波を掛ける」計算なのに、掛ける波がゆっくりなら音の大きさが揺れるトレモロに、速くなると金属のような別の音色になる。掛け算すると、2 つの高さの和と差の音に変わるからだ。1960 年代のイギリスのドラマで、ロボットの声を作るのにも使われた。

## 仕組み

1. もとの音に、低い波(1 秒に数回)を掛ける → 大きさが揺れる
2. 掛ける波を速くしていく
3. もとの高さ f と掛ける g が、f + g と f − g の 2 つに変わる

## 特性・トレードオフ

- **式**: sin(a) × sin(b) = (cos(a−b) − cos(a+b)) ÷ 2
- **使いどころ**: ギターの効果、ロボットの声

## 実装例

`ringMod(20,[1,2,5,9],96)` の結果は `[[19,21],[18,22],[15,25],[11,29]]`(図と同じ入力)。

```python
import math

def ring_mod(f0: int, mod: list[int], n: int) -> list[list[int]]:
    out: list[list[int]] = []
    for g in mod:
        y: list[float] = []
        top: list[int] = []
        for i in range(n):
            y.append(math.sin(2 * math.pi * f0 * i / n) * math.sin(2 * math.pi * g * i / n))
        # 高さごとの大きさを、直接計算して調べる
        for k in range(40):
            s = 0.0
            c = 0.0
            for i in range(n):
                s += y[i] * math.sin(2 * math.pi * k * i / n)
                c += y[i] * math.cos(2 * math.pi * k * i / n)
            p = 2 * math.hypot(s, c) / n
            if p > 0.3:
                top.append(k)
        out.append(top)
    return out
```

```typescript
function ringMod(f0: number, mod: number[], n: number): number[][] {
  const out: number[][] = [];
  for (const g of mod) {
    const y: number[] = [];
    const top: number[] = [];
    for (let i = 0; i < n; i++) {
      y.push(Math.sin(2 * Math.PI * f0 * i / n) * Math.sin(2 * Math.PI * g * i / n));
    }
    // 高さごとの大きさを、直接計算して調べる
    for (let k = 0; k < 40; k++) {
      let s = 0.0;
      let c = 0.0;
      for (let i = 0; i < n; i++) {
        s += y[i] * Math.sin(2 * Math.PI * k * i / n);
        c += y[i] * Math.cos(2 * Math.PI * k * i / n);
      }
      const p = 2 * Math.hypot(s, c) / n;
      if (p > 0.3) {
        top.push(k);
      }
    }
    out.push(top);
  }
  return out;
}
```

```cpp
#include <cmath>
#include <numbers>
#include <vector>

std::vector<std::vector<int>> ringMod(int f0, const std::vector<int>& mod, int n) {
    std::vector<std::vector<int>> out;
    for (int g : mod) {
        std::vector<double> y;
        std::vector<int> top;
        for (int i = 0; i < n; i++) {
            y.push_back(std::sin(2 * std::numbers::pi * f0 * i / n) * std::sin(2 * std::numbers::pi * g * i / n));
        }
        // 高さごとの大きさを、直接計算して調べる
        for (int k = 0; k < 40; k++) {
            double s = 0.0;
            double c = 0.0;
            for (int i = 0; i < n; i++) {
                s += y[i] * std::sin(2 * std::numbers::pi * k * i / n);
                c += y[i] * std::cos(2 * std::numbers::pi * k * i / n);
            }
            double p = 2 * std::hypot(s, c) / n;
            if (p > 0.3) {
                top.push_back(k);
            }
        }
        out.push_back(top);
    }
    return out;
}
```

```rust
fn ring_mod(f0: i32, mod_: &[i32], n: i32) -> Vec<Vec<i32>> {
    let mut out: Vec<Vec<i32>> = vec![];
    for &g in mod_ {
        let mut y: Vec<f64> = vec![];
        let mut top: Vec<i32> = vec![];
        for i in 0..n {
            y.push((2.0 * std::f64::consts::PI * f0 as f64 * i as f64 / n as f64).sin() * (2.0 * std::f64::consts::PI * g as f64 * i as f64 / n as f64).sin());
        }
        // 高さごとの大きさを、直接計算して調べる
        for k in 0..40 {
            let mut s: f64 = 0.0;
            let mut c: f64 = 0.0;
            for i in 0..n {
                s += y[i as usize] * (2.0 * std::f64::consts::PI * k as f64 * i as f64 / n as f64).sin();
                c += y[i as usize] * (2.0 * std::f64::consts::PI * k as f64 * i as f64 / n as f64).cos();
            }
            let p = 2.0 * s.hypot(c) / n as f64;
            if p > 0.3 {
                top.push(k);
            }
        }
        out.push(top.clone());
    }
    out
}
```

```csharp
static List<List<int>> RingMod(int f0, List<int> mod, int n)
{
    var @out = new List<List<int>>();
    foreach (int g in mod)
    {
        var y = new List<double>();
        var top = new List<int>();
        for (int i = 0; i < n; i++)
        {
            y.Add(Math.Sin(2 * Math.PI * f0 * i / n) * Math.Sin(2 * Math.PI * g * i / n));
        }
        // 高さごとの大きさを、直接計算して調べる
        for (int k = 0; k < 40; k++)
        {
            double s = 0.0;
            double c = 0.0;
            for (int i = 0; i < n; i++)
            {
                s += y[i] * Math.Sin(2 * Math.PI * k * i / n);
                c += y[i] * Math.Cos(2 * Math.PI * k * i / n);
            }
            double p = 2 * Math.Sqrt(s * s + c * c) / n;
            if (p > 0.3)
            {
                top.Add(k);
            }
        }
        @out.Add(top);
    }
    return @out;
}
```
