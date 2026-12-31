---
name: ジャヤ法
category: シミュレーション・群知能
subcategory: 群知能最適化
complexity: "1 回が O(数)"
summary: 「いちばん良い点へ近づき、いちばん悪い点から離れる」という 1 つの式だけで探す、最も短い群れの探索。
---

## 概要

サンスクリット語で「勝利」。2016 年、ラオが、前に作った方法をさらに削って、式を 1 つにした。近づくだけだと全員が同じ所に集まるが、悪い点から離れる動きも足すので、早く固まりにくい。決める値は人数と回数だけで、数行で書ける。

## 仕組み

1. いちばん良い点と、いちばん悪い点を探す
2. x + r1(良い − |x|) − r2(悪い − |x|) へ動いてみる
3. 良くなったときだけ採る

## 特性・トレードオフ

- **長所**: 調整の値がなく、短く書ける
- **弱点**: 谷が多い問題では、別の方法と組み合わせる

## 実装例

`jaya(9,28,3)` の結果は `0.0008`(図と同じ入力)。

```python
def cost(x: float, y: float) -> float:
    return (x - 1.2) * (x - 1.2) + (y + 0.8) * (y + 0.8)


def jaya(n: int, rounds: int, seed: int) -> float:
    p: list[list[float]] = []
    s = seed
    best = 0
    for i in range(n):
        s = s * 16807 % 2147483647
        x = s / 2147483647 * 8 - 4
        s = s * 16807 % 2147483647
        p.append([x, s / 2147483647 * 8 - 4])
    for t in range(1, rounds + 1):
        bad = 0
        best = 0
        for i in range(1, n):
            if cost(p[i][0], p[i][1]) < cost(p[best][0], p[best][1]):
                best = i
            if cost(p[i][0], p[i][1]) > cost(p[bad][0], p[bad][1]):
                bad = i
        g = p[best][:]
        b = p[bad][:]
        for i in range(n):
            q: list[float] = []
            for k in range(2):
                s = s * 16807 % 2147483647
                r1 = s / 2147483647
                s = s * 16807 % 2147483647
                r2 = s / 2147483647
                a = abs(p[i][k])
                q.append(p[i][k] + r1 * (g[k] - a) - r2 * (b[k] - a))
            if cost(q[0], q[1]) < cost(p[i][0], p[i][1]):
                p[i] = q
    return cost(p[best][0], p[best][1])
```

```typescript
function cost(x: number, y: number): number {
  return (x - 1.2) * (x - 1.2) + (y + 0.8) * (y + 0.8);
}

function jaya(n: number, rounds: number, seed: number): number {
  const p: number[][] = [];
  let s = seed;
  let best = 0;
  for (let i = 0; i < n; i++) {
    s = (s * 16807) % 2147483647;
    const x = s / 2147483647 * 8 - 4;
    s = (s * 16807) % 2147483647;
    p.push([x, s / 2147483647 * 8 - 4]);
  }
  for (let t = 1; t <= rounds; t++) {
    let bad = 0;
    best = 0;
    for (let i = 1; i < n; i++) {
      if (cost(p[i][0], p[i][1]) < cost(p[best][0], p[best][1])) {
        best = i;
      }
      if (cost(p[i][0], p[i][1]) > cost(p[bad][0], p[bad][1])) {
        bad = i;
      }
    }
    const g = [...p[best]];
    const b = [...p[bad]];
    for (let i = 0; i < n; i++) {
      const q: number[] = [];
      for (let k = 0; k < 2; k++) {
        s = (s * 16807) % 2147483647;
        const r1 = s / 2147483647;
        s = (s * 16807) % 2147483647;
        const r2 = s / 2147483647;
        const a = Math.abs(p[i][k]);
        q.push(p[i][k] + r1 * (g[k] - a) - r2 * (b[k] - a));
      }
      if (cost(q[0], q[1]) < cost(p[i][0], p[i][1])) {
        p[i] = q;
      }
    }
  }
  return cost(p[best][0], p[best][1]);
}
```

```cpp
#include <cmath>
#include <vector>

double cost(double x, double y) {
    return (x - 1.2) * (x - 1.2) + (y + 0.8) * (y + 0.8);
}

double jaya(long long n, long long rounds, long long seed) {
    std::vector<std::vector<double>> p;
    long long s = seed;
    long long best = 0;
    for (long long i = 0; i < n; i++) {
        s = s * 16807 % 2147483647;
        double x = s / 2147483647.0 * 8 - 4;
        s = s * 16807 % 2147483647;
        p.push_back(std::vector<double>{x, s / 2147483647.0 * 8 - 4});
    }
    for (long long t = 1; t <= rounds; t++) {
        long long bad = 0;
        best = 0;
        for (long long i = 1; i < n; i++) {
            if (cost(p[i][0], p[i][1]) < cost(p[best][0], p[best][1])) {
                best = i;
            }
            if (cost(p[i][0], p[i][1]) > cost(p[bad][0], p[bad][1])) {
                bad = i;
            }
        }
        std::vector<double> g = p[best];
        std::vector<double> b = p[bad];
        for (long long i = 0; i < n; i++) {
            std::vector<double> q;
            for (long long k = 0; k < 2; k++) {
                s = s * 16807 % 2147483647;
                double r1 = s / 2147483647.0;
                s = s * 16807 % 2147483647;
                double r2 = s / 2147483647.0;
                double a = std::abs(p[i][k]);
                q.push_back(p[i][k] + r1 * (g[k] - a) - r2 * (b[k] - a));
            }
            if (cost(q[0], q[1]) < cost(p[i][0], p[i][1])) {
                p[i] = q;
            }
        }
    }
    return cost(p[best][0], p[best][1]);
}
```

```rust
fn cost(x: f64, y: f64) -> f64 {
    (x - 1.2) * (x - 1.2) + (y + 0.8) * (y + 0.8)
}

fn jaya(n: i64, rounds: i64, seed: i64) -> f64 {
    let mut p: Vec<Vec<f64>> = vec![];
    let mut s = seed;
    let mut best: i64 = 0;
    for i in 0..n {
        s = s * 16807 % 2147483647;
        let x = s as f64 / 2147483647.0 * 8.0 - 4.0;
        s = s * 16807 % 2147483647;
        p.push(vec![x, s as f64 / 2147483647.0 * 8.0 - 4.0]);
    }
    for t in 1..=rounds {
        let mut bad: i64 = 0;
        best = 0;
        for i in 1..n {
            if cost(p[i as usize][0], p[i as usize][1]) < cost(p[best as usize][0], p[best as usize][1]) {
                best = i;
            }
            if cost(p[i as usize][0], p[i as usize][1]) > cost(p[bad as usize][0], p[bad as usize][1]) {
                bad = i;
            }
        }
        let g = p[best as usize].clone();
        let b = p[bad as usize].clone();
        for i in 0..n {
            let mut q: Vec<f64> = vec![];
            for k in 0..2 {
                s = s * 16807 % 2147483647;
                let r1 = s as f64 / 2147483647.0;
                s = s * 16807 % 2147483647;
                let r2 = s as f64 / 2147483647.0;
                let a = p[i as usize][k as usize].abs();
                q.push(p[i as usize][k as usize] + r1 * (g[k as usize] - a) - r2 * (b[k as usize] - a));
            }
            if cost(q[0], q[1]) < cost(p[i as usize][0], p[i as usize][1]) {
                p[i as usize] = q.clone();
            }
        }
    }
    cost(p[best as usize][0], p[best as usize][1])
}
```

```csharp
static double Cost(double x, double y)
{
    return (x - 1.2) * (x - 1.2) + (y + 0.8) * (y + 0.8);
}

static double Jaya(long n, long rounds, long seed)
{
    var p = new List<List<double>>();
    long s = seed;
    long best = 0;
    for (long i = 0; i < n; i++)
    {
        s = s * 16807 % 2147483647;
        double x = s / 2147483647.0 * 8 - 4;
        s = s * 16807 % 2147483647;
        p.Add(new List<double> { x, s / 2147483647.0 * 8 - 4 });
    }
    for (long t = 1; t <= rounds; t++)
    {
        long bad = 0;
        best = 0;
        for (long i = 1; i < n; i++)
        {
            if (Cost(p[(int)i][0], p[(int)i][1]) < Cost(p[(int)best][0], p[(int)best][1]))
            {
                best = i;
            }
            if (Cost(p[(int)i][0], p[(int)i][1]) > Cost(p[(int)bad][0], p[(int)bad][1]))
            {
                bad = i;
            }
        }
        var g = new List<double>(p[(int)best]);
        var b = new List<double>(p[(int)bad]);
        for (long i = 0; i < n; i++)
        {
            var q = new List<double>();
            for (long k = 0; k < 2; k++)
            {
                s = s * 16807 % 2147483647;
                double r1 = s / 2147483647.0;
                s = s * 16807 % 2147483647;
                double r2 = s / 2147483647.0;
                double a = Math.Abs(p[(int)i][(int)k]);
                q.Add(p[(int)i][(int)k] + r1 * (g[(int)k] - a) - r2 * (b[(int)k] - a));
            }
            if (Cost(q[0], q[1]) < Cost(p[(int)i][0], p[(int)i][1]))
            {
                p[(int)i] = q;
            }
        }
    }
    return Cost(p[(int)best][0], p[(int)best][1]);
}
```
