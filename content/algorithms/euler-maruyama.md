---
name: オイラー・丸山法
category: 数値計算
subcategory: 数値積分・微分方程式
complexity: "1 歩が O(1)"
summary: ゆっくりした流れと、でたらめな揺れの両方を持つ動きを、揺れだけは刻みの平方根に比例させて 1 歩ずつ進める。
---

## 概要

株価や、水中の細かい粒の動きは、毎回違う道をたどる。ふつうの微分方程式の解き方では、この「でたらめ」を扱えない。1955 年、丸山儀四郎は、伊藤清の考えた確率の微積分に合う形で、オイラー法を広げた方法が正しく近づくことを示した。

## 仕組み

1. 流れの分: 傾き × dt を足す
2. 揺れの分: 幅 × √dt × 標準正規のくじ を足す
3. 何本もの道を作り、平均や広がりを見る

## 特性・トレードオフ

- **√dt の理由**: でたらめな歩みの広がりは、時間の平方根に比例する
- **精度**: 1 本の道の誤差は √dt に比例する。改良したミルシュタイン法もある

## 実装例

`eulerMaruyama(8,40,0.1,6)` の結果は `0.1371`(図と同じ入力)。

```python
import math

def euler_maruyama(paths: int, steps: int, dt: float, seed: int) -> float:
    # 0 へ引き戻されながら揺れる動き(オルンシュタイン・ウーレンベック過程)
    all: list[list[float]] = []
    s = seed
    for k in range(paths):
        x = 2.0
        path = [x]
        for i in range(steps):
            s = s * 16807 % 2147483647
            u = s / 2147483647
            s = s * 16807 % 2147483647
            z = math.sqrt(-2 * math.log(u)) * math.cos(2 * math.pi * s / 2147483647)
            x = x - x * dt + 0.5 * math.sqrt(dt) * z
            path.append(x)
        all.append(path)
    mean = 0.0
    for p in all:
        mean += p[steps] / paths
    return mean
```

```typescript
function eulerMaruyama(paths: number, steps: number, dt: number, seed: number): number {
  // 0 へ引き戻されながら揺れる動き(オルンシュタイン・ウーレンベック過程)
  const all: number[][] = [];
  let s = seed;
  for (let k = 0; k < paths; k++) {
    let x = 2.0;
    const path = [x];
    for (let i = 0; i < steps; i++) {
      s = (s * 16807) % 2147483647;
      const u = s / 2147483647;
      s = (s * 16807) % 2147483647;
      const z = Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * s / 2147483647);
      x = x - x * dt + 0.5 * Math.sqrt(dt) * z;
      path.push(x);
    }
    all.push(path);
  }
  let mean = 0.0;
  for (const p of all) {
    mean += p[steps] / paths;
  }
  return mean;
}
```

```cpp
#include <cmath>
#include <numbers>
#include <vector>

double eulerMaruyama(long long paths, long long steps, double dt, long long seed) {
    // 0 へ引き戻されながら揺れる動き(オルンシュタイン・ウーレンベック過程)
    std::vector<std::vector<double>> all;
    long long s = seed;
    for (long long k = 0; k < paths; k++) {
        double x = 2.0;
        std::vector<double> path = {x};
        for (long long i = 0; i < steps; i++) {
            s = s * 16807 % 2147483647;
            double u = s / 2147483647.0;
            s = s * 16807 % 2147483647;
            double z = std::sqrt(-2 * std::log(u)) * std::cos(2 * std::numbers::pi * s / 2147483647);
            x = x - x * dt + 0.5 * std::sqrt(dt) * z;
            path.push_back(x);
        }
        all.push_back(path);
    }
    double mean = 0.0;
    for (const std::vector<double>& p : all) {
        mean += p[steps] / paths;
    }
    return mean;
}
```

```rust
fn euler_maruyama(paths: i64, steps: i64, dt: f64, seed: i64) -> f64 {
    // 0 へ引き戻されながら揺れる動き(オルンシュタイン・ウーレンベック過程)
    let mut all: Vec<Vec<f64>> = vec![];
    let mut s = seed;
    for k in 0..paths {
        let mut x: f64 = 2.0;
        let mut path = vec![x];
        for i in 0..steps {
            s = s * 16807 % 2147483647;
            let u = s as f64 / 2147483647.0;
            s = s * 16807 % 2147483647;
            let z = (-2.0 * u.ln()).sqrt() * (2.0 * std::f64::consts::PI * s as f64 / 2147483647.0).cos();
            x = x - x * dt + 0.5 * dt.sqrt() * z;
            path.push(x);
        }
        all.push(path.clone());
    }
    let mut mean: f64 = 0.0;
    for p in &all {
        mean += p[steps as usize] / paths as f64;
    }
    mean
}
```

```csharp
static double EulerMaruyama(long paths, long steps, double dt, long seed)
{
    // 0 へ引き戻されながら揺れる動き(オルンシュタイン・ウーレンベック過程)
    var all = new List<List<double>>();
    long s = seed;
    for (long k = 0; k < paths; k++)
    {
        double x = 2.0;
        var path = new List<double> { x };
        for (long i = 0; i < steps; i++)
        {
            s = s * 16807 % 2147483647;
            double u = s / 2147483647.0;
            s = s * 16807 % 2147483647;
            double z = Math.Sqrt(-2 * Math.Log(u)) * Math.Cos(2 * Math.PI * s / 2147483647);
            x = x - x * dt + 0.5 * Math.Sqrt(dt) * z;
            path.Add(x);
        }
        all.Add(path);
    }
    double mean = 0.0;
    foreach (List<double> p in all)
    {
        mean += p[(int)steps] / paths;
    }
    return mean;
}
```
