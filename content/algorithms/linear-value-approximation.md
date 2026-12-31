---
name: 線形関数近似による価値の学習
category: 強化学習
subcategory: 価値ベース手法
complexity: "1 歩が O(特徴の数)"
summary: 場所ごとに表を持たず、いくつかの特徴の重み付きの和で価値を表して、似た場所でまとめて学ぶ。
---

## 概要

場所が何億もあると、表には書けないし、一度も行ったことのない場所の価値は分からない。1959 年、サミュエルのチェッカーの計算機は、「駒の数」などの特徴に重みを付けて盤面の価値を表し、自分と戦って重みを直した。深い学習が広まるまで、強いゲームの計算機の土台だった。

## 仕組み

1. 場所を、いくつかの特徴の値で表す
2. 価値 = 重み × 特徴の合計、として予想する
3. 予想とのずれを、特徴の大きさに応じて重みに戻す

## 特性・トレードオフ

- **長所**: 行ったことのない場所でも予想できる
- **注意**: 特徴の選び方が悪いと、どれだけ学んでもずれる

## 実装例

`linearValue(20,5,240,4)` の結果は `0.0868`(図と同じ入力)。

```python
import math

def linear_value(n: int, feats: int, steps: int, seed: int) -> float:
    # 特徴は、少しずつ重なる三角の山
    w = [0.0] * feats
    gap = (n - 1) / (feats - 1)
    s = seed
    worst = 0.0
    for t in range(steps):
        s = s * 16807 % 2147483647
        x = s // 512 % n
        phi: list[float] = []
        guess = 0.0
        for k in range(feats):
            phi.append(max(0.0, 1 - abs(x / gap - k)))
            guess += w[k] * phi[k]
        err = 0.5 + 0.4 * math.sin(x * 2 * math.pi / n) - guess
        for k in range(feats):
            w[k] += 0.4 * err * phi[k]
    for x in range(n):
        guess = 0.0
        for k in range(feats):
            guess += w[k] * max(0.0, 1 - abs(x / gap - k))
        worst = max(worst, abs(0.5 + 0.4 * math.sin(x * 2 * math.pi / n) - guess))
    return worst
```

```typescript
function linearValue(n: number, feats: number, steps: number, seed: number): number {
  // 特徴は、少しずつ重なる三角の山
  const w = Array<number>(feats).fill(0.0);
  const gap = (n - 1) / (feats - 1);
  let s = seed;
  let worst = 0.0;
  for (let t = 0; t < steps; t++) {
    s = (s * 16807) % 2147483647;
    const x = Math.floor(s / 512) % n;
    const phi: number[] = [];
    let guess = 0.0;
    for (let k = 0; k < feats; k++) {
      phi.push(Math.max(0.0, 1 - Math.abs(x / gap - k)));
      guess += w[k] * phi[k];
    }
    const err = 0.5 + 0.4 * Math.sin(x * 2 * Math.PI / n) - guess;
    for (let k = 0; k < feats; k++) {
      w[k] += 0.4 * err * phi[k];
    }
  }
  for (let x = 0; x < n; x++) {
    let guess = 0.0;
    for (let k = 0; k < feats; k++) {
      guess += w[k] * Math.max(0.0, 1 - Math.abs(x / gap - k));
    }
    worst = Math.max(worst, Math.abs(0.5 + 0.4 * Math.sin(x * 2 * Math.PI / n) - guess));
  }
  return worst;
}
```

```cpp
#include <algorithm>
#include <cmath>
#include <numbers>
#include <vector>

double linearValue(long long n, long long feats, long long steps, long long seed) {
    // 特徴は、少しずつ重なる三角の山
    std::vector<double> w(feats, 0.0);
    double gap = (double)(n - 1) / (feats - 1);
    long long s = seed;
    double worst = 0.0;
    for (long long t = 0; t < steps; t++) {
        s = s * 16807 % 2147483647;
        long long x = s / 512 % n;
        std::vector<double> phi;
        double guess = 0.0;
        for (long long k = 0; k < feats; k++) {
            phi.push_back(std::max<double>(0.0, 1 - std::abs(x / gap - k)));
            guess += w[k] * phi[k];
        }
        double err = 0.5 + 0.4 * std::sin(x * 2 * std::numbers::pi / n) - guess;
        for (long long k = 0; k < feats; k++) {
            w[k] += 0.4 * err * phi[k];
        }
    }
    for (long long x = 0; x < n; x++) {
        double guess = 0.0;
        for (long long k = 0; k < feats; k++) {
            guess += w[k] * std::max<double>(0.0, 1 - std::abs(x / gap - k));
        }
        worst = std::max<double>(worst, std::abs(0.5 + 0.4 * std::sin(x * 2 * std::numbers::pi / n) - guess));
    }
    return worst;
}
```

```rust
fn linear_value(n: i64, feats: i64, steps: i64, seed: i64) -> f64 {
    // 特徴は、少しずつ重なる三角の山
    let mut w = vec![0.0_f64; feats as usize];
    let gap = (n - 1) as f64 / (feats - 1) as f64;
    let mut s = seed;
    let mut worst: f64 = 0.0;
    for t in 0..steps {
        s = s * 16807 % 2147483647;
        let mut x = s / 512 % n;
        let mut phi: Vec<f64> = vec![];
        let mut guess: f64 = 0.0;
        for k in 0..feats {
            phi.push(0.0_f64.max(1.0 - (x as f64 / gap - k as f64).abs()));
            guess += w[k as usize] * phi[k as usize];
        }
        let err = 0.5 + 0.4 * ((x * 2) as f64 * std::f64::consts::PI / n as f64).sin() - guess;
        for k in 0..feats {
            w[k as usize] += 0.4 * err * phi[k as usize];
        }
    }
    for x in 0..n {
        let mut guess: f64 = 0.0;
        for k in 0..feats {
            guess += w[k as usize] * 0.0_f64.max(1.0 - (x as f64 / gap - k as f64).abs());
        }
        worst = worst.max((0.5 + 0.4 * ((x * 2) as f64 * std::f64::consts::PI / n as f64).sin() - guess).abs());
    }
    worst
}
```

```csharp
static double LinearValue(long n, long feats, long steps, long seed)
{
    // 特徴は、少しずつ重なる三角の山
    List<double> w = Enumerable.Repeat(0.0, (int)feats).ToList();
    double gap = (double)(n - 1) / (feats - 1);
    long s = seed;
    double worst = 0.0;
    for (long t = 0; t < steps; t++)
    {
        s = s * 16807 % 2147483647;
        long x = s / 512 % n;
        var phi = new List<double>();
        double guess = 0.0;
        for (long k = 0; k < feats; k++)
        {
            phi.Add(Math.Max(0.0, 1 - Math.Abs(x / gap - k)));
            guess += w[(int)k] * phi[(int)k];
        }
        double err = 0.5 + 0.4 * Math.Sin(x * 2 * Math.PI / n) - guess;
        for (long k = 0; k < feats; k++)
        {
            w[(int)k] += 0.4 * err * phi[(int)k];
        }
    }
    for (long x = 0; x < n; x++)
    {
        double guess = 0.0;
        for (long k = 0; k < feats; k++)
        {
            guess += w[(int)k] * Math.Max(0.0, 1 - Math.Abs(x / gap - k));
        }
        worst = Math.Max(worst, Math.Abs(0.5 + 0.4 * Math.Sin(x * 2 * Math.PI / n) - guess));
    }
    return worst;
}
```
