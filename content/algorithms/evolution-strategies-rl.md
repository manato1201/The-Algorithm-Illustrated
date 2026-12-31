---
name: 進化戦略による方策の学習
category: 強化学習
subcategory: 方策勾配法
complexity: "1 回が O(試す数 × 重みの数)"
summary: 重みをわずかに揺らした分身をたくさん試し、点のよかった揺れの向きへ少しずつ動かす。
---

## 概要

2017 年、ある研究所が、逆向きに傾きを計算しなくても、1000 台の計算機で分身を試すだけで、歩く人形を 10 分で学ばせられると示した。計算機どうしが送り合うのは「乱数の種」と点だけなので、台数を増やすほど速くなる。もとの考えは 1960 年代のドイツの研究にさかのぼる。

## 仕組み

1. 重みに、小さな揺れを足した分身と、反対向きの分身を作る
2. それぞれを試して、点の差を求める
3. 点の差 × 揺れの平均の向きへ、重みを動かす

## 特性・トレードオフ

- **反対向きも試す理由**: 揺れの当たり外れを打ち消せる
- **長所**: 途中の計算が微分できなくてもよい

## 実装例

`evolution([-2,2.2],14,6,3)` の結果は `[1.353,-0.5125]`(図と同じ入力)。

```python
import math

def score(x: float, y: float) -> float:
    return -(x - 1.5) * (x - 1.5) - 2 * (y + 0.5) * (y + 0.5)


def evolution(start: list[float], rounds: int, pairs: int, seed: int) -> list[float]:
    p = start[:]
    sigma = 0.4
    s = seed
    for t in range(rounds):
        gx = 0.0
        gy = 0.0
        for k in range(pairs):
            s = s * 16807 % 2147483647
            a = 2 * math.pi * s / 2147483647
            ex = math.cos(a) * 1.4
            ey = math.sin(a) * 1.4
            d = score(p[0] + sigma * ex, p[1] + sigma * ey) - score(p[0] - sigma * ex, p[1] - sigma * ey)
            gx += d * ex / (2 * sigma * pairs)
            gy += d * ey / (2 * sigma * pairs)
        p[0] += 0.12 * gx
        p[1] += 0.12 * gy
    return p
```

```typescript
function score(x: number, y: number): number {
  return -(x - 1.5) * (x - 1.5) - 2 * (y + 0.5) * (y + 0.5);
}

function evolution(start: number[], rounds: number, pairs: number, seed: number): number[] {
  const p = [...start];
  const sigma = 0.4;
  let s = seed;
  for (let t = 0; t < rounds; t++) {
    let gx = 0.0;
    let gy = 0.0;
    for (let k = 0; k < pairs; k++) {
      s = (s * 16807) % 2147483647;
      const a = 2 * Math.PI * s / 2147483647;
      const ex = Math.cos(a) * 1.4;
      const ey = Math.sin(a) * 1.4;
      const d = score(p[0] + sigma * ex, p[1] + sigma * ey) - score(p[0] - sigma * ex, p[1] - sigma * ey);
      gx += d * ex / (2 * sigma * pairs);
      gy += d * ey / (2 * sigma * pairs);
    }
    p[0] += 0.12 * gx;
    p[1] += 0.12 * gy;
  }
  return p;
}
```

```cpp
#include <cmath>
#include <numbers>
#include <vector>

double score(double x, double y) {
    return -(x - 1.5) * (x - 1.5) - 2 * (y + 0.5) * (y + 0.5);
}

std::vector<double> evolution(const std::vector<double>& start, long long rounds, long long pairs, long long seed) {
    std::vector<double> p = start;
    double sigma = 0.4;
    long long s = seed;
    for (long long t = 0; t < rounds; t++) {
        double gx = 0.0;
        double gy = 0.0;
        for (long long k = 0; k < pairs; k++) {
            s = s * 16807 % 2147483647;
            double a = 2 * std::numbers::pi * s / 2147483647;
            double ex = std::cos(a) * 1.4;
            double ey = std::sin(a) * 1.4;
            double d = score(p[0] + sigma * ex, p[1] + sigma * ey) - score(p[0] - sigma * ex, p[1] - sigma * ey);
            gx += d * ex / (2 * sigma * pairs);
            gy += d * ey / (2 * sigma * pairs);
        }
        p[0] += 0.12 * gx;
        p[1] += 0.12 * gy;
    }
    return p;
}
```

```rust
fn score(x: f64, y: f64) -> f64 {
    -(x - 1.5) * (x - 1.5) - 2.0 * (y + 0.5) * (y + 0.5)
}

fn evolution(start: &[f64], rounds: i64, pairs: i64, seed: i64) -> Vec<f64> {
    let mut p = start.to_vec();
    let sigma = 0.4;
    let mut s = seed;
    for t in 0..rounds {
        let mut gx: f64 = 0.0;
        let mut gy: f64 = 0.0;
        for k in 0..pairs {
            s = s * 16807 % 2147483647;
            let a = 2.0 * std::f64::consts::PI * s as f64 / 2147483647.0;
            let ex = a.cos() * 1.4;
            let ey = a.sin() * 1.4;
            let d = score(p[0] + sigma * ex, p[1] + sigma * ey) - score(p[0] - sigma * ex, p[1] - sigma * ey);
            gx += d * ex / (2.0 * sigma * pairs as f64);
            gy += d * ey / (2.0 * sigma * pairs as f64);
        }
        p[0] += 0.12 * gx;
        p[1] += 0.12 * gy;
    }
    p
}
```

```csharp
static double Score(double x, double y)
{
    return -(x - 1.5) * (x - 1.5) - 2 * (y + 0.5) * (y + 0.5);
}

static List<double> Evolution(List<double> start, long rounds, long pairs, long seed)
{
    var p = new List<double>(start);
    double sigma = 0.4;
    long s = seed;
    for (long t = 0; t < rounds; t++)
    {
        double gx = 0.0;
        double gy = 0.0;
        for (long k = 0; k < pairs; k++)
        {
            s = s * 16807 % 2147483647;
            double a = 2 * Math.PI * s / 2147483647;
            double ex = Math.Cos(a) * 1.4;
            double ey = Math.Sin(a) * 1.4;
            double d = Score(p[0] + sigma * ex, p[1] + sigma * ey) - Score(p[0] - sigma * ex, p[1] - sigma * ey);
            gx += d * ex / (2 * sigma * pairs);
            gy += d * ey / (2 * sigma * pairs);
        }
        p[0] += 0.12 * gx;
        p[1] += 0.12 * gy;
    }
    return p;
}
```
