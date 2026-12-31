---
name: 窓関数法による FIR フィルタ設計
category: 数値計算
subcategory: 信号処理
complexity: O(係数の数)
summary: 理想のフィルタの波を途中で切り、端をなだらかに 0 へ落とす窓を掛けて、作れるフィルタの係数にする。
---

## 概要

「ここより高い音だけ消す」理想のフィルタは、波が無限に続くので作れない。途中でばっさり切ると、消したい所に波打つもれが残る。1950 年代からハミングたちは、端をなめらかにする窓を掛ける工夫を広めた。計算が短く、いまもまず初めに試される作り方。

## 仕組み

1. 理想の低音だけを通す波 sin(ωk) ÷ (πk) を並べる
2. 窓の値を掛けて、端を小さくする
3. 合計が 1 になるように割る

## 特性・トレードオフ

- **窓の選び方**: もれを小さくするほど、境目はなだらかになる
- **長所**: 位相がずれず、必ず安定する

## 実装例

`firDesign(21,0.25)` の結果は `[0.0025,0.0026,0,-0.0086,-0.021,-0.0242,0,0.0606,0.1446,0.2191,0.249,0.2191,0.1446,0.0606,0,-0.0242,-0.021,-0.0086,0,0.0026,0.0025]`(図と同じ入力)。

```python
import math

def fir_design(n: int, cut: float) -> list[float]:
    h: list[float] = []
    raw: list[float] = []
    mid = (n - 1) / 2
    total = 0.0
    for k in range(n):
        x = k - mid
        v = cut if x == 0 else math.sin(math.pi * cut * x) / (math.pi * x)
        w = 0.54 - 0.46 * math.cos(2 * math.pi * k / (n - 1))
        raw.append(v)
        h.append(v * w)
        total += v * w
    for k in range(n):
        h[k] /= total
    return h
```

```typescript
function firDesign(n: number, cut: number): number[] {
  const h: number[] = [];
  const raw: number[] = [];
  const mid = (n - 1) / 2;
  let total = 0.0;
  for (let k = 0; k < n; k++) {
    const x = k - mid;
    const v = x === 0 ? cut : Math.sin(Math.PI * cut * x) / (Math.PI * x);
    const w = 0.54 - 0.46 * Math.cos(2 * Math.PI * k / (n - 1));
    raw.push(v);
    h.push(v * w);
    total += v * w;
  }
  for (let k = 0; k < n; k++) {
    h[k] /= total;
  }
  return h;
}
```

```cpp
#include <cmath>
#include <numbers>
#include <vector>

std::vector<double> firDesign(int n, double cut) {
    std::vector<double> h;
    std::vector<double> raw;
    double mid = (n - 1) / 2.0;
    double total = 0.0;
    for (int k = 0; k < n; k++) {
        double x = k - mid;
        double v = x == 0 ? cut : std::sin(std::numbers::pi * cut * x) / (std::numbers::pi * x);
        double w = 0.54 - 0.46 * std::cos(2 * std::numbers::pi * k / (n - 1));
        raw.push_back(v);
        h.push_back(v * w);
        total += v * w;
    }
    for (int k = 0; k < n; k++) {
        h[k] /= total;
    }
    return h;
}
```

```rust
fn fir_design(n: i32, cut: f64) -> Vec<f64> {
    let mut h: Vec<f64> = vec![];
    let mut raw: Vec<f64> = vec![];
    let mid = (n - 1) as f64 / 2.0;
    let mut total: f64 = 0.0;
    for k in 0..n {
        let x = k as f64 - mid;
        let v = if x == 0.0 { cut } else { (std::f64::consts::PI * cut * x).sin() / (std::f64::consts::PI * x) };
        let w = 0.54 - 0.46 * (2.0 * std::f64::consts::PI * k as f64 / (n - 1) as f64).cos();
        raw.push(v);
        h.push(v * w);
        total += v * w;
    }
    for k in 0..n {
        h[k as usize] /= total;
    }
    h
}
```

```csharp
static List<double> FirDesign(int n, double cut)
{
    var h = new List<double>();
    var raw = new List<double>();
    double mid = (n - 1) / 2.0;
    double total = 0.0;
    for (int k = 0; k < n; k++)
    {
        double x = k - mid;
        double v = x == 0 ? cut : Math.Sin(Math.PI * cut * x) / (Math.PI * x);
        double w = 0.54 - 0.46 * Math.Cos(2 * Math.PI * k / (n - 1));
        raw.Add(v);
        h.Add(v * w);
        total += v * w;
    }
    for (int k = 0; k < n; k++)
    {
        h[k] /= total;
    }
    return h;
}
```
