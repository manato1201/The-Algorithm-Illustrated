---
name: 教える・学び合う最適化(TLBO)
category: シミュレーション・群知能
subcategory: 群知能最適化
complexity: "1 回が O(数)"
summary: いちばんの先生へ平均を近づける「授業」と、2 人で良い方をまねる「学び合い」だけで探す。調整の値が要らない。
---

## 概要

群れをまねた探索は、強さや割合の調整が多く、それ自体が難しい問題になる。2011 年、ラオたちは、教室の様子から「人数と回数」だけで動く方法を作った。授業で全体の平均が上がり、学び合いで細かく直る。設計の問題で広く試されている。

## 仕組み

1. 授業: 先生と平均の差だけ、全員を動かす
2. 良くなった人だけ、新しい場所を採る
3. 学び合い: 2 人を比べ、良い人の方へ動く

## 特性・トレードオフ

- **長所**: 決める値が、人数と回数だけ
- **計算量**: 1 回に、1 人あたり 2 度の計算

## 実装例

`teaching(9,16,12)` の結果は `0`(図と同じ入力)。

```python
def cost(x: float, y: float) -> float:
    return (x - 1.2) * (x - 1.2) + (y + 0.8) * (y + 0.8)


def teaching(n: int, rounds: int, seed: int) -> float:
    p: list[list[float]] = []
    s = seed
    best = 0
    for i in range(n):
        s = s * 16807 % 2147483647
        x = s / 2147483647 * 8 - 4
        s = s * 16807 % 2147483647
        p.append([x, s / 2147483647 * 8 - 4])
    for t in range(rounds):
        mx = 0.0
        my = 0.0
        best = 0
        for i in range(n):
            mx += p[i][0] / n
            my += p[i][1] / n
            if cost(p[i][0], p[i][1]) < cost(p[best][0], p[best][1]):
                best = i
        tx = p[best][0]
        ty = p[best][1]
        for i in range(n):
            s = s * 16807 % 2147483647
            r = s / 2147483647
            k = 1 + s // 64 % 2
            x = p[i][0] + r * (tx - k * mx)
            y = p[i][1] + r * (ty - k * my)
            if cost(x, y) < cost(p[i][0], p[i][1]):
                p[i] = [x, y]
        for i in range(n):
            s = s * 16807 % 2147483647
            j = (i + 1 + s // 64 % (n - 1)) % n
            r = s / 2147483647
            w = r if cost(p[j][0], p[j][1]) < cost(p[i][0], p[i][1]) else -r
            x = p[i][0] + w * (p[j][0] - p[i][0])
            y = p[i][1] + w * (p[j][1] - p[i][1])
            if cost(x, y) < cost(p[i][0], p[i][1]):
                p[i] = [x, y]
    return cost(p[best][0], p[best][1])
```

```typescript
function cost(x: number, y: number): number {
  return (x - 1.2) * (x - 1.2) + (y + 0.8) * (y + 0.8);
}

function teaching(n: number, rounds: number, seed: number): number {
  const p: number[][] = [];
  let s = seed;
  let best = 0;
  for (let i = 0; i < n; i++) {
    s = (s * 16807) % 2147483647;
    const x = s / 2147483647 * 8 - 4;
    s = (s * 16807) % 2147483647;
    p.push([x, s / 2147483647 * 8 - 4]);
  }
  for (let t = 0; t < rounds; t++) {
    let mx = 0.0;
    let my = 0.0;
    best = 0;
    for (let i = 0; i < n; i++) {
      mx += p[i][0] / n;
      my += p[i][1] / n;
      if (cost(p[i][0], p[i][1]) < cost(p[best][0], p[best][1])) {
        best = i;
      }
    }
    const tx = p[best][0];
    const ty = p[best][1];
    for (let i = 0; i < n; i++) {
      s = (s * 16807) % 2147483647;
      const r = s / 2147483647;
      const k = 1 + Math.floor(s / 64) % 2;
      const x = p[i][0] + r * (tx - k * mx);
      const y = p[i][1] + r * (ty - k * my);
      if (cost(x, y) < cost(p[i][0], p[i][1])) {
        p[i] = [x, y];
      }
    }
    for (let i = 0; i < n; i++) {
      s = (s * 16807) % 2147483647;
      const j = (i + 1 + Math.floor(s / 64) % (n - 1)) % n;
      const r = s / 2147483647;
      const w = cost(p[j][0], p[j][1]) < cost(p[i][0], p[i][1]) ? r : -r;
      const x = p[i][0] + w * (p[j][0] - p[i][0]);
      const y = p[i][1] + w * (p[j][1] - p[i][1]);
      if (cost(x, y) < cost(p[i][0], p[i][1])) {
        p[i] = [x, y];
      }
    }
  }
  return cost(p[best][0], p[best][1]);
}
```

```cpp
#include <vector>

double cost(double x, double y) {
    return (x - 1.2) * (x - 1.2) + (y + 0.8) * (y + 0.8);
}

double teaching(long long n, long long rounds, long long seed) {
    std::vector<std::vector<double>> p;
    long long s = seed;
    long long best = 0;
    for (long long i = 0; i < n; i++) {
        s = s * 16807 % 2147483647;
        double x = s / 2147483647.0 * 8 - 4;
        s = s * 16807 % 2147483647;
        p.push_back(std::vector<double>{x, s / 2147483647.0 * 8 - 4});
    }
    for (long long t = 0; t < rounds; t++) {
        double mx = 0.0;
        double my = 0.0;
        best = 0;
        for (long long i = 0; i < n; i++) {
            mx += p[i][0] / n;
            my += p[i][1] / n;
            if (cost(p[i][0], p[i][1]) < cost(p[best][0], p[best][1])) {
                best = i;
            }
        }
        double tx = p[best][0];
        double ty = p[best][1];
        for (long long i = 0; i < n; i++) {
            s = s * 16807 % 2147483647;
            double r = s / 2147483647.0;
            long long k = 1 + s / 64 % 2;
            double x = p[i][0] + r * (tx - k * mx);
            double y = p[i][1] + r * (ty - k * my);
            if (cost(x, y) < cost(p[i][0], p[i][1])) {
                p[i] = std::vector<double>{x, y};
            }
        }
        for (long long i = 0; i < n; i++) {
            s = s * 16807 % 2147483647;
            long long j = (i + 1 + s / 64 % (n - 1)) % n;
            double r = s / 2147483647.0;
            double w = cost(p[j][0], p[j][1]) < cost(p[i][0], p[i][1]) ? r : -r;
            double x = p[i][0] + w * (p[j][0] - p[i][0]);
            double y = p[i][1] + w * (p[j][1] - p[i][1]);
            if (cost(x, y) < cost(p[i][0], p[i][1])) {
                p[i] = std::vector<double>{x, y};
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

fn teaching(n: i64, rounds: i64, seed: i64) -> f64 {
    let mut p: Vec<Vec<f64>> = vec![];
    let mut s = seed;
    let mut best: i64 = 0;
    for i in 0..n {
        s = s * 16807 % 2147483647;
        let x = s as f64 / 2147483647.0 * 8.0 - 4.0;
        s = s * 16807 % 2147483647;
        p.push(vec![x, s as f64 / 2147483647.0 * 8.0 - 4.0]);
    }
    for t in 0..rounds {
        let mut mx: f64 = 0.0;
        let mut my: f64 = 0.0;
        best = 0;
        for i in 0..n {
            mx += p[i as usize][0] / n as f64;
            my += p[i as usize][1] / n as f64;
            if cost(p[i as usize][0], p[i as usize][1]) < cost(p[best as usize][0], p[best as usize][1]) {
                best = i;
            }
        }
        let tx = p[best as usize][0];
        let ty = p[best as usize][1];
        for i in 0..n {
            s = s * 16807 % 2147483647;
            let r = s as f64 / 2147483647.0;
            let k = 1 + s / 64 % 2;
            let x = p[i as usize][0] + r * (tx - k as f64 * mx);
            let y = p[i as usize][1] + r * (ty - k as f64 * my);
            if cost(x, y) < cost(p[i as usize][0], p[i as usize][1]) {
                p[i as usize] = vec![x, y];
            }
        }
        for i in 0..n {
            s = s * 16807 % 2147483647;
            let j = (i + 1 + s / 64 % (n - 1)) % n;
            let r = s as f64 / 2147483647.0;
            let w = if cost(p[j as usize][0], p[j as usize][1]) < cost(p[i as usize][0], p[i as usize][1]) { r } else { -r };
            let x = p[i as usize][0] + w * (p[j as usize][0] - p[i as usize][0]);
            let y = p[i as usize][1] + w * (p[j as usize][1] - p[i as usize][1]);
            if cost(x, y) < cost(p[i as usize][0], p[i as usize][1]) {
                p[i as usize] = vec![x, y];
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

static double Teaching(long n, long rounds, long seed)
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
    for (long t = 0; t < rounds; t++)
    {
        double mx = 0.0;
        double my = 0.0;
        best = 0;
        for (long i = 0; i < n; i++)
        {
            mx += p[(int)i][0] / n;
            my += p[(int)i][1] / n;
            if (Cost(p[(int)i][0], p[(int)i][1]) < Cost(p[(int)best][0], p[(int)best][1]))
            {
                best = i;
            }
        }
        double tx = p[(int)best][0];
        double ty = p[(int)best][1];
        for (long i = 0; i < n; i++)
        {
            s = s * 16807 % 2147483647;
            double r = s / 2147483647.0;
            long k = 1 + s / 64 % 2;
            double x = p[(int)i][0] + r * (tx - k * mx);
            double y = p[(int)i][1] + r * (ty - k * my);
            if (Cost(x, y) < Cost(p[(int)i][0], p[(int)i][1]))
            {
                p[(int)i] = new List<double> { x, y };
            }
        }
        for (long i = 0; i < n; i++)
        {
            s = s * 16807 % 2147483647;
            long j = (i + 1 + s / 64 % (n - 1)) % n;
            double r = s / 2147483647.0;
            double w = Cost(p[(int)j][0], p[(int)j][1]) < Cost(p[(int)i][0], p[(int)i][1]) ? r : -r;
            double x = p[(int)i][0] + w * (p[(int)j][0] - p[(int)i][0]);
            double y = p[(int)i][1] + w * (p[(int)j][1] - p[(int)i][1]);
            if (Cost(x, y) < Cost(p[(int)i][0], p[(int)i][1]))
            {
                p[(int)i] = new List<double> { x, y };
            }
        }
    }
    return Cost(p[(int)best][0], p[(int)best][1]);
}
```
