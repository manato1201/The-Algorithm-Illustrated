---
name: カーネル法(カーネルパーセプトロン)
category: 機械学習
subcategory: 教師あり学習
complexity: 予測 1 回が O(間違えた数)
summary: 点どうしの「似ている度合い」だけを使い、遠くの次元へ移した計算をせずに、曲がった境目を学ぶ。
---

## 概要

まっすぐな線では分けられない点も、次元を増やせば平らな面で分けられることがある。しかし次元を増やすと計算が爆発する。1964 年、アイゼルマンたちは、必要なのは点どうしの内積だけなので、それを直接出す関数(カーネル)に置きかえればよいと示した。サポートベクターマシンの土台の考え方。

## 仕組み

1. これまで間違えた点を、向き付きで覚えておく
2. 新しい点との似ている度合いを、覚えた点ごとに足す
3. 合計の符号で答える。間違えたら、その点も覚える

## 特性・トレードオフ

- **カーネルの例**: exp(−距離²/幅) なら、近い点だけが効く
- **弱点**: 覚える点が増えると、予測が遅くなる

## 実装例

`kernelPerceptron(26,5,4)` の結果は `0`(図と同じ入力)。

```python
import math

def score(x: float, y: float, keep: list[int], px: list[float], py: list[float], label: list[int]) -> float:
    v = 0.0
    for k in keep:
        v += label[k] * math.exp(-((x - px[k]) * (x - px[k]) + (y - py[k]) * (y - py[k])) / 0.5)
    return v


def kernel_perceptron(n: int, rounds: int, seed: int) -> int:
    px: list[float] = []
    py: list[float] = []
    label: list[int] = []
    keep: list[int] = []
    s = seed
    wrong = 0
    for i in range(n):
        s = s * 16807 % 2147483647
        a = s / 2147483647 * 2 * math.pi
        s = s * 16807 % 2147483647
        r = 0.6 * (s / 2147483647) if i % 2 == 0 else 1.2 + 0.5 * (s / 2147483647)
        px.append(r * math.cos(a))
        py.append(r * math.sin(a))
        label.append(1 if i % 2 == 0 else -1)
    for t in range(rounds):
        wrong = 0
        for i in range(n):
            v = score(px[i], py[i], keep, px, py, label)
            if v * label[i] > 0:
                continue
            wrong += 1
            keep.append(i)
        if wrong == 0:
            break
    return wrong
```

```typescript
function score(x: number, y: number, keep: number[], px: number[], py: number[], label: number[]): number {
  let v = 0.0;
  for (const k of keep) {
    v += label[k] * Math.exp(-((x - px[k]) * (x - px[k]) + (y - py[k]) * (y - py[k])) / 0.5);
  }
  return v;
}

function kernelPerceptron(n: number, rounds: number, seed: number): number {
  const px: number[] = [];
  const py: number[] = [];
  const label: number[] = [];
  const keep: number[] = [];
  let s = seed;
  let wrong = 0;
  for (let i = 0; i < n; i++) {
    s = (s * 16807) % 2147483647;
    const a = s / 2147483647 * 2 * Math.PI;
    s = (s * 16807) % 2147483647;
    const r = i % 2 === 0 ? 0.6 * (s / 2147483647) : 1.2 + 0.5 * (s / 2147483647);
    px.push(r * Math.cos(a));
    py.push(r * Math.sin(a));
    label.push(i % 2 === 0 ? 1 : -1);
  }
  for (let t = 0; t < rounds; t++) {
    wrong = 0;
    for (let i = 0; i < n; i++) {
      const v = score(px[i], py[i], keep, px, py, label);
      if (v * label[i] > 0) {
        continue;
      }
      wrong++;
      keep.push(i);
    }
    if (wrong === 0) {
      break;
    }
  }
  return wrong;
}
```

```cpp
#include <cmath>
#include <numbers>
#include <vector>

double score(double x, double y, const std::vector<long long>& keep, const std::vector<double>& px, const std::vector<double>& py, const std::vector<long long>& label) {
    double v = 0.0;
    for (long long k : keep) {
        v += label[k] * std::exp(-((x - px[k]) * (x - px[k]) + (y - py[k]) * (y - py[k])) / 0.5);
    }
    return v;
}

long long kernelPerceptron(long long n, long long rounds, long long seed) {
    std::vector<double> px;
    std::vector<double> py;
    std::vector<long long> label;
    std::vector<long long> keep;
    long long s = seed;
    long long wrong = 0;
    for (long long i = 0; i < n; i++) {
        s = s * 16807 % 2147483647;
        double a = s / 2147483647.0 * 2 * std::numbers::pi;
        s = s * 16807 % 2147483647;
        double r = i % 2 == 0 ? 0.6 * (s / 2147483647.0) : 1.2 + 0.5 * (s / 2147483647.0);
        px.push_back(r * std::cos(a));
        py.push_back(r * std::sin(a));
        label.push_back(i % 2 == 0 ? 1 : -1);
    }
    for (long long t = 0; t < rounds; t++) {
        wrong = 0;
        for (long long i = 0; i < n; i++) {
            double v = score(px[i], py[i], keep, px, py, label);
            if (v * label[i] > 0) {
                continue;
            }
            wrong++;
            keep.push_back(i);
        }
        if (wrong == 0) {
            break;
        }
    }
    return wrong;
}
```

```rust
fn score(x: f64, y: f64, keep: &[i64], px: &[f64], py: &[f64], label: &[i64]) -> f64 {
    let mut v: f64 = 0.0;
    for &k in keep {
        v += label[k as usize] as f64 * (-((x - px[k as usize]) * (x - px[k as usize]) + (y - py[k as usize]) * (y - py[k as usize])) / 0.5).exp();
    }
    v
}

fn kernel_perceptron(n: i64, rounds: i64, seed: i64) -> i64 {
    let mut px: Vec<f64> = vec![];
    let mut py: Vec<f64> = vec![];
    let mut label: Vec<i64> = vec![];
    let mut keep: Vec<i64> = vec![];
    let mut s = seed;
    let mut wrong: i64 = 0;
    for i in 0..n {
        s = s * 16807 % 2147483647;
        let a = s as f64 / 2147483647.0 * 2.0 * std::f64::consts::PI;
        s = s * 16807 % 2147483647;
        let r = if i % 2 == 0 { 0.6 * (s as f64 / 2147483647.0) } else { 1.2 + 0.5 * (s as f64 / 2147483647.0) };
        px.push(r * a.cos());
        py.push(r * a.sin());
        label.push(if i % 2 == 0 { 1 } else { -1 });
    }
    for t in 0..rounds {
        wrong = 0;
        for i in 0..n {
            let v = score(px[i as usize], py[i as usize], &keep, &px, &py, &label);
            if v * label[i as usize] as f64 > 0.0 {
                continue;
            }
            wrong += 1;
            keep.push(i);
        }
        if wrong == 0 {
            break;
        }
    }
    wrong
}
```

```csharp
static double Score(double x, double y, List<long> keep, List<double> px, List<double> py, List<long> label)
{
    double v = 0.0;
    foreach (long k in keep)
    {
        v += label[(int)k] * Math.Exp(-((x - px[(int)k]) * (x - px[(int)k]) + (y - py[(int)k]) * (y - py[(int)k])) / 0.5);
    }
    return v;
}

static long KernelPerceptron(long n, long rounds, long seed)
{
    var px = new List<double>();
    var py = new List<double>();
    var label = new List<long>();
    var keep = new List<long>();
    long s = seed;
    long wrong = 0;
    for (long i = 0; i < n; i++)
    {
        s = s * 16807 % 2147483647;
        double a = s / 2147483647.0 * 2 * Math.PI;
        s = s * 16807 % 2147483647;
        double r = i % 2 == 0 ? 0.6 * (s / 2147483647.0) : 1.2 + 0.5 * (s / 2147483647.0);
        px.Add(r * Math.Cos(a));
        py.Add(r * Math.Sin(a));
        label.Add(i % 2 == 0 ? 1 : -1);
    }
    for (long t = 0; t < rounds; t++)
    {
        wrong = 0;
        for (long i = 0; i < n; i++)
        {
            double v = Score(px[(int)i], py[(int)i], keep, px, py, label);
            if (v * label[(int)i] > 0)
            {
                continue;
            }
            wrong++;
            keep.Add(i);
        }
        if (wrong == 0)
        {
            break;
        }
    }
    return wrong;
}
```
