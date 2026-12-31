---
name: シンク補間(標本から元の波へ)
category: 数値計算
subcategory: 信号処理
complexity: "1 点が O(標本の数)"
summary: とびとびに測った値の 1 つずつに波の形を掛けて足し合わせ、測っていない所の値まで正しく元に戻す。
---

## 概要

とびとびに測っただけで、間が分かるはずはなさそうに見える。1949 年に広く知られるようにしたシャノンの標本化定理は、「いちばん速い揺れの 2 倍より細かく測れば、元の波は完全に決まる」と述べる。日本の染谷も同じころに同じ結果を示した。音を数字で録音できる理由である。

## 仕組み

1. 標本ごとに、sin(πx) ÷ (πx) の形の波を置く
2. 標本の値を掛けて、全部足す
3. ほかの標本の場所ではどれも 0 なので、測った点は必ず通る

## 特性・トレードオフ

- **条件**: 測る速さの半分より速い揺れが入っていないこと
- **実際には**: 波は無限に続くので、窓を掛けて途中で切る

## 実装例

`sincSum(16,41)` の結果は `[0,-0.0386,-0.0147,0.0035,0.002,-0.001,0.0043,0.008,0,-0.0113,-0.0096,0.0057,0.016,0.0065,-0.0128,-0.0177,0,0.0197,0.0158,-0.009,-0.0248,-0.01,0.0195,…`(図と同じ入力)。

```python
import math

def wave(t: float) -> float:
    return math.sin(0.9 * t) + 0.5 * math.cos(1.7 * t)


def sinc_sum(n: int, points: int) -> list[float]:
    total = [0.0] * points
    err: list[float] = []
    step = (n - 1) / (points - 1)
    for k in range(n):
        v = wave(k)
        for i in range(points):
            x = math.pi * (i * step - k)
            w = 1.0 if abs(x) < 1e-9 else math.sin(x) / x
            total[i] += v * w
    for i in range(points):
        err.append(total[i] - wave(i * step))
    return err
```

```typescript
function wave(t: number): number {
  return Math.sin(0.9 * t) + 0.5 * Math.cos(1.7 * t);
}

function sincSum(n: number, points: number): number[] {
  const total = Array<number>(points).fill(0.0);
  const err: number[] = [];
  const step = (n - 1) / (points - 1);
  for (let k = 0; k < n; k++) {
    const v = wave(k);
    for (let i = 0; i < points; i++) {
      const x = Math.PI * (i * step - k);
      const w = Math.abs(x) < 1e-9 ? 1.0 : Math.sin(x) / x;
      total[i] += v * w;
    }
  }
  for (let i = 0; i < points; i++) {
    err.push(total[i] - wave(i * step));
  }
  return err;
}
```

```cpp
#include <cmath>
#include <numbers>
#include <vector>

double wave(double t) {
    return std::sin(0.9 * t) + 0.5 * std::cos(1.7 * t);
}

std::vector<double> sincSum(int n, int points) {
    std::vector<double> total(points, 0.0);
    std::vector<double> err;
    double step = (double)(n - 1) / (points - 1);
    for (int k = 0; k < n; k++) {
        double v = wave(k);
        for (int i = 0; i < points; i++) {
            double x = std::numbers::pi * (i * step - k);
            double w = std::abs(x) < 1e-9 ? 1.0 : std::sin(x) / x;
            total[i] += v * w;
        }
    }
    for (int i = 0; i < points; i++) {
        err.push_back(total[i] - wave(i * step));
    }
    return err;
}
```

```rust
fn wave(t: f64) -> f64 {
    (0.9 * t).sin() + 0.5 * (1.7 * t).cos()
}

fn sinc_sum(n: i32, points: i32) -> Vec<f64> {
    let mut total = vec![0.0_f64; points as usize];
    let mut err: Vec<f64> = vec![];
    let step = (n - 1) as f64 / (points - 1) as f64;
    for k in 0..n {
        let v = wave(k as f64);
        for i in 0..points {
            let x = std::f64::consts::PI * (i as f64 * step - k as f64);
            let w = if x.abs() < 1e-9 { 1.0 } else { x.sin() / x };
            total[i as usize] += v * w;
        }
    }
    for i in 0..points {
        err.push(total[i as usize] - wave(i as f64 * step));
    }
    err
}
```

```csharp
static double Wave(double t)
{
    return Math.Sin(0.9 * t) + 0.5 * Math.Cos(1.7 * t);
}

static List<double> SincSum(int n, int points)
{
    List<double> total = Enumerable.Repeat(0.0, points).ToList();
    var err = new List<double>();
    double step = (double)(n - 1) / (points - 1);
    for (int k = 0; k < n; k++)
    {
        double v = Wave(k);
        for (int i = 0; i < points; i++)
        {
            double x = Math.PI * (i * step - k);
            double w = Math.Abs(x) < 1e-9 ? 1.0 : Math.Sin(x) / x;
            total[i] += v * w;
        }
    }
    for (int i = 0; i < points; i++)
    {
        err.Add(total[i] - Wave(i * step));
    }
    return err;
}
```
