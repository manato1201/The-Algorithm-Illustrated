---
name: N 体問題(総当たりの重力)
category: 数値計算
subcategory: 数値積分・微分方程式
complexity: "1 歩が O(数²)"
summary: すべての星の組の引き合う力を足し合わせ、少しずつ動かして、互いに回り合う星の動きを追う。
---

## 概要

2 つの星の動きは式で解けるが、3 つ以上になると、きれいな式では書けない。1960 年代にアーセスたちが計算機で星の群れを追い始め、いまの銀河の計算へつながった。総当たりは数の 2 乗の手間がかかるので、大きな計算では、遠くの星をまとめる木の方法と組み合わせる。

## 仕組み

1. 星の組ごとに、質量 ÷ 距離² の力を足す
2. 速さを半歩進め、場所を 1 歩進める
3. 新しい場所の力で、残りの半歩を進める

## 特性・トレードオフ

- **確かめ方**: 動く勢いとエネルギーの合計が、変わらないこと
- **注意**: 近づきすぎると力が爆発するので、距離を少しだけ水増しする

## 実装例

`nBody([[0,0,0,-0.09,10],[3,0,0,1.8,0.4],[-5,0,0,-1.4,0.3]],240,0.05)` の結果は `[0]`(図と同じ入力)。

```python
import math

def pull(p: list[list[float]]) -> list[list[float]]:
    out: list[list[float]] = []
    for i in range(len(p)):
        ax = 0.0
        ay = 0.0
        for j in range(len(p)):
            if i == j:
                continue
            dx = p[j][0] - p[i][0]
            dy = p[j][1] - p[i][1]
            r = math.sqrt(dx * dx + dy * dy + 0.001)
            ax += p[j][4] * dx / (r * r * r)
            ay += p[j][4] * dy / (r * r * r)
        out.append([ax, ay])
    return out


def energy(p: list[list[float]]) -> float:
    e = 0.0
    for i in range(len(p)):
        e += 0.5 * p[i][4] * (p[i][2] * p[i][2] + p[i][3] * p[i][3])
        for j in range(i):
            e -= p[i][4] * p[j][4] / math.hypot(p[i][0] - p[j][0], p[i][1] - p[j][1])
    return e


def n_body(star: list[list[float]], steps: int, dt: float) -> list[float]:
    p = [row[:] for row in star]
    e0 = energy(star)
    a = pull(p)
    for t in range(1, steps + 1):
        for i in range(len(p)):
            for k in range(2):
                p[i][k + 2] += a[i][k] * dt / 2
                p[i][k] += p[i][k + 2] * dt
        a = pull(p)
        for i in range(len(p)):
            for k in range(2):
                p[i][k + 2] += a[i][k] * dt / 2
    return [(energy(p) - e0) / abs(e0)]
```

```typescript
function pull(p: number[][]): number[][] {
  const out: number[][] = [];
  for (let i = 0; i < p.length; i++) {
    let ax = 0.0;
    let ay = 0.0;
    for (let j = 0; j < p.length; j++) {
      if (i === j) {
        continue;
      }
      const dx = p[j][0] - p[i][0];
      const dy = p[j][1] - p[i][1];
      const r = Math.sqrt(dx * dx + dy * dy + 0.001);
      ax += p[j][4] * dx / (r * r * r);
      ay += p[j][4] * dy / (r * r * r);
    }
    out.push([ax, ay]);
  }
  return out;
}

function energy(p: number[][]): number {
  let e = 0.0;
  for (let i = 0; i < p.length; i++) {
    e += 0.5 * p[i][4] * (p[i][2] * p[i][2] + p[i][3] * p[i][3]);
    for (let j = 0; j < i; j++) {
      e -= p[i][4] * p[j][4] / Math.hypot(p[i][0] - p[j][0], p[i][1] - p[j][1]);
    }
  }
  return e;
}

function nBody(star: number[][], steps: number, dt: number): number[] {
  const p = star.map((row) => [...row]);
  const e0 = energy(star);
  let a = pull(p);
  for (let t = 1; t <= steps; t++) {
    for (let i = 0; i < p.length; i++) {
      for (let k = 0; k < 2; k++) {
        p[i][k + 2] += a[i][k] * dt / 2;
        p[i][k] += p[i][k + 2] * dt;
      }
    }
    a = pull(p);
    for (let i = 0; i < p.length; i++) {
      for (let k = 0; k < 2; k++) {
        p[i][k + 2] += a[i][k] * dt / 2;
      }
    }
  }
  return [(energy(p) - e0) / Math.abs(e0)];
}
```

```cpp
#include <cmath>
#include <vector>

std::vector<std::vector<double>> pull(const std::vector<std::vector<double>>& p) {
    std::vector<std::vector<double>> out;
    for (int i = 0; i < (int)p.size(); i++) {
        double ax = 0.0;
        double ay = 0.0;
        for (int j = 0; j < (int)p.size(); j++) {
            if (i == j) {
                continue;
            }
            double dx = p[j][0] - p[i][0];
            double dy = p[j][1] - p[i][1];
            double r = std::sqrt(dx * dx + dy * dy + 0.001);
            ax += p[j][4] * dx / (r * r * r);
            ay += p[j][4] * dy / (r * r * r);
        }
        out.push_back(std::vector<double>{ax, ay});
    }
    return out;
}

double energy(const std::vector<std::vector<double>>& p) {
    double e = 0.0;
    for (int i = 0; i < (int)p.size(); i++) {
        e += 0.5 * p[i][4] * (p[i][2] * p[i][2] + p[i][3] * p[i][3]);
        for (int j = 0; j < i; j++) {
            e -= p[i][4] * p[j][4] / std::hypot(p[i][0] - p[j][0], p[i][1] - p[j][1]);
        }
    }
    return e;
}

std::vector<double> nBody(const std::vector<std::vector<double>>& star, int steps, double dt) {
    std::vector<std::vector<double>> p = star;
    double e0 = energy(star);
    std::vector<std::vector<double>> a = pull(p);
    for (int t = 1; t <= steps; t++) {
        for (int i = 0; i < (int)p.size(); i++) {
            for (int k = 0; k < 2; k++) {
                p[i][k + 2] += a[i][k] * dt / 2;
                p[i][k] += p[i][k + 2] * dt;
            }
        }
        a = pull(p);
        for (int i = 0; i < (int)p.size(); i++) {
            for (int k = 0; k < 2; k++) {
                p[i][k + 2] += a[i][k] * dt / 2;
            }
        }
    }
    return std::vector<double>{(energy(p) - e0) / std::abs(e0)};
}
```

```rust
fn pull(p: &[Vec<f64>]) -> Vec<Vec<f64>> {
    let mut out: Vec<Vec<f64>> = vec![];
    for i in 0..p.len() as i32 {
        let mut ax: f64 = 0.0;
        let mut ay: f64 = 0.0;
        for j in 0..p.len() as i32 {
            if i == j {
                continue;
            }
            let dx = p[j as usize][0] - p[i as usize][0];
            let dy = p[j as usize][1] - p[i as usize][1];
            let r = (dx * dx + dy * dy + 0.001).sqrt();
            ax += p[j as usize][4] * dx / (r * r * r);
            ay += p[j as usize][4] * dy / (r * r * r);
        }
        out.push(vec![ax, ay]);
    }
    out
}

fn energy(p: &[Vec<f64>]) -> f64 {
    let mut e: f64 = 0.0;
    for i in 0..p.len() as i32 {
        e += 0.5 * p[i as usize][4] * (p[i as usize][2] * p[i as usize][2] + p[i as usize][3] * p[i as usize][3]);
        for j in 0..i {
            e -= p[i as usize][4] * p[j as usize][4] / (p[i as usize][0] - p[j as usize][0]).hypot(p[i as usize][1] - p[j as usize][1]);
        }
    }
    e
}

fn n_body(star: &[Vec<f64>], steps: i32, dt: f64) -> Vec<f64> {
    let mut p = star.to_vec();
    let e0 = energy(star);
    let mut a = pull(&p);
    for t in 1..=steps {
        for i in 0..p.len() as i32 {
            for k in 0..2 {
                p[i as usize][(k + 2) as usize] += a[i as usize][k as usize] * dt / 2.0;
                p[i as usize][k as usize] += p[i as usize][(k + 2) as usize] * dt;
            }
        }
        a = pull(&p);
        for i in 0..p.len() as i32 {
            for k in 0..2 {
                p[i as usize][(k + 2) as usize] += a[i as usize][k as usize] * dt / 2.0;
            }
        }
    }
    vec![(energy(&p) - e0) / e0.abs()]
}
```

```csharp
static List<List<double>> Pull(List<List<double>> p)
{
    var @out = new List<List<double>>();
    for (int i = 0; i < p.Count; i++)
    {
        double ax = 0.0;
        double ay = 0.0;
        for (int j = 0; j < p.Count; j++)
        {
            if (i == j)
            {
                continue;
            }
            double dx = p[j][0] - p[i][0];
            double dy = p[j][1] - p[i][1];
            double r = Math.Sqrt(dx * dx + dy * dy + 0.001);
            ax += p[j][4] * dx / (r * r * r);
            ay += p[j][4] * dy / (r * r * r);
        }
        @out.Add(new List<double> { ax, ay });
    }
    return @out;
}

static double Energy(List<List<double>> p)
{
    double e = 0.0;
    for (int i = 0; i < p.Count; i++)
    {
        e += 0.5 * p[i][4] * (p[i][2] * p[i][2] + p[i][3] * p[i][3]);
        for (int j = 0; j < i; j++)
        {
            e -= p[i][4] * p[j][4] / Math.Sqrt((p[i][0] - p[j][0]) * (p[i][0] - p[j][0]) + (p[i][1] - p[j][1]) * (p[i][1] - p[j][1]));
        }
    }
    return e;
}

static List<double> NBody(List<List<double>> star, int steps, double dt)
{
    List<List<double>> p = star.Select(row => new List<double>(row)).ToList();
    double e0 = Energy(star);
    List<List<double>> a = Pull(p);
    for (int t = 1; t <= steps; t++)
    {
        for (int i = 0; i < p.Count; i++)
        {
            for (int k = 0; k < 2; k++)
            {
                p[i][k + 2] += a[i][k] * dt / 2;
                p[i][k] += p[i][k + 2] * dt;
            }
        }
        a = Pull(p);
        for (int i = 0; i < p.Count; i++)
        {
            for (int k = 0; k < 2; k++)
            {
                p[i][k + 2] += a[i][k] * dt / 2;
            }
        }
    }
    return new List<double> { (Energy(p) - e0) / Math.Abs(e0) };
}
```
