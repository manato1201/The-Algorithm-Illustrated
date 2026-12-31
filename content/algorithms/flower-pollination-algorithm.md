---
name: 花の受粉アルゴリズム
category: シミュレーション・群知能
subcategory: 群知能最適化
complexity: "1 回が O(数)"
summary: 虫が遠くへ運ぶ「大きな移動」と、となりの花どうしの「小さな移動」を、くじで切り替えて探す。
---

## 概要

2012 年、ヤンは、花粉の運ばれ方に、遠くへの大きな移動と近くの小さな移動の 2 つがあることを、探索の広さと細かさに当てはめた。遠くへの移動には、たまに大きく飛ぶレヴィ飛行を使う。虫は同じ種類の花を選ぶので、良い花へ向かって運ばれる。

## 仕組み

1. くじで、遠くへ運ぶか近くで済ませるかを決める
2. 遠く: いちばん良い花の方へ、たまに大きく飛ぶ歩幅で動く
3. 近く: 別の 2 つの花の差だけ動く。良くなれば採る

## 特性・トレードオフ

- **割合**: 遠くへ運ぶのを 8 割にすることが多い
- **仲間**: カッコウ探索も、同じレヴィ飛行を使う

## 実装例

`pollination(9,36,2)` の結果は `0.0703`(図と同じ入力)。

```python
import math

def cost(x: float, y: float) -> float:
    return (x - 1.2) * (x - 1.2) + (y + 0.8) * (y + 0.8)


def pollination(n: int, rounds: int, seed: int) -> float:
    p: list[list[float]] = []
    s = seed
    best = 0
    for i in range(n):
        s = s * 16807 % 2147483647
        x = s / 2147483647 * 8 - 4
        s = s * 16807 % 2147483647
        p.append([x, s / 2147483647 * 8 - 4])
    for t in range(1, rounds + 1):
        for i in range(n):
            if cost(p[i][0], p[i][1]) < cost(p[best][0], p[best][1]):
                best = i
        for i in range(n):
            s = s * 16807 % 2147483647
            far = s // 64 % 10 < 8
            s = s * 16807 % 2147483647
            u = s / 2147483647
            x = 0.0
            y = 0.0
            if far:
                # たまに大きな値になる歩幅
                step = 0.25 * math.pow(u + 0.01, -0.6)
                x = p[i][0] + step * (p[best][0] - p[i][0])
                y = p[i][1] + step * (p[best][1] - p[i][1])
            else:
                s = s * 16807 % 2147483647
                a = s // 64 % n
                b = s // 4096 % n
                x = p[i][0] + u * (p[a][0] - p[b][0])
                y = p[i][1] + u * (p[a][1] - p[b][1])
            if cost(x, y) < cost(p[i][0], p[i][1]):
                p[i] = [x, y]
    return cost(p[best][0], p[best][1])
```

```typescript
function cost(x: number, y: number): number {
  return (x - 1.2) * (x - 1.2) + (y + 0.8) * (y + 0.8);
}

function pollination(n: number, rounds: number, seed: number): number {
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
    for (let i = 0; i < n; i++) {
      if (cost(p[i][0], p[i][1]) < cost(p[best][0], p[best][1])) {
        best = i;
      }
    }
    for (let i = 0; i < n; i++) {
      s = (s * 16807) % 2147483647;
      const far = Math.floor(s / 64) % 10 < 8;
      s = (s * 16807) % 2147483647;
      const u = s / 2147483647;
      let x = 0.0;
      let y = 0.0;
      if (far) {
        // たまに大きな値になる歩幅
        const step = 0.25 * Math.pow(u + 0.01, -0.6);
        x = p[i][0] + step * (p[best][0] - p[i][0]);
        y = p[i][1] + step * (p[best][1] - p[i][1]);
      } else {
        s = (s * 16807) % 2147483647;
        const a = Math.floor(s / 64) % n;
        const b = Math.floor(s / 4096) % n;
        x = p[i][0] + u * (p[a][0] - p[b][0]);
        y = p[i][1] + u * (p[a][1] - p[b][1]);
      }
      if (cost(x, y) < cost(p[i][0], p[i][1])) {
        p[i] = [x, y];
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

double pollination(long long n, long long rounds, long long seed) {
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
        for (long long i = 0; i < n; i++) {
            if (cost(p[i][0], p[i][1]) < cost(p[best][0], p[best][1])) {
                best = i;
            }
        }
        for (long long i = 0; i < n; i++) {
            s = s * 16807 % 2147483647;
            bool far_ = s / 64 % 10 < 8;
            s = s * 16807 % 2147483647;
            double u = s / 2147483647.0;
            double x = 0.0;
            double y = 0.0;
            if (far_) {
                // たまに大きな値になる歩幅
                double step = 0.25 * std::pow(u + 0.01, -0.6);
                x = p[i][0] + step * (p[best][0] - p[i][0]);
                y = p[i][1] + step * (p[best][1] - p[i][1]);
            } else {
                s = s * 16807 % 2147483647;
                long long a = s / 64 % n;
                long long b = s / 4096 % n;
                x = p[i][0] + u * (p[a][0] - p[b][0]);
                y = p[i][1] + u * (p[a][1] - p[b][1]);
            }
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

fn pollination(n: i64, rounds: i64, seed: i64) -> f64 {
    let mut p: Vec<Vec<f64>> = vec![];
    let mut s = seed;
    let mut best: i64 = 0;
    for i in 0..n {
        s = s * 16807 % 2147483647;
        let mut x = s as f64 / 2147483647.0 * 8.0 - 4.0;
        s = s * 16807 % 2147483647;
        p.push(vec![x, s as f64 / 2147483647.0 * 8.0 - 4.0]);
    }
    for t in 1..=rounds {
        for i in 0..n {
            if cost(p[i as usize][0], p[i as usize][1]) < cost(p[best as usize][0], p[best as usize][1]) {
                best = i;
            }
        }
        for i in 0..n {
            s = s * 16807 % 2147483647;
            let far = s / 64 % 10 < 8;
            s = s * 16807 % 2147483647;
            let u = s as f64 / 2147483647.0;
            let mut x: f64 = 0.0;
            let mut y: f64 = 0.0;
            if far {
                // たまに大きな値になる歩幅
                let step = 0.25 * (u + 0.01).powf(-0.6);
                x = p[i as usize][0] + step * (p[best as usize][0] - p[i as usize][0]);
                y = p[i as usize][1] + step * (p[best as usize][1] - p[i as usize][1]);
            } else {
                s = s * 16807 % 2147483647;
                let a = s / 64 % n;
                let b = s / 4096 % n;
                x = p[i as usize][0] + u * (p[a as usize][0] - p[b as usize][0]);
                y = p[i as usize][1] + u * (p[a as usize][1] - p[b as usize][1]);
            }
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

static double Pollination(long n, long rounds, long seed)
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
        for (long i = 0; i < n; i++)
        {
            if (Cost(p[(int)i][0], p[(int)i][1]) < Cost(p[(int)best][0], p[(int)best][1]))
            {
                best = i;
            }
        }
        for (long i = 0; i < n; i++)
        {
            s = s * 16807 % 2147483647;
            bool far = s / 64 % 10 < 8;
            s = s * 16807 % 2147483647;
            double u = s / 2147483647.0;
            double x = 0.0;
            double y = 0.0;
            if (far)
            {
                // たまに大きな値になる歩幅
                double step = 0.25 * Math.Pow(u + 0.01, -0.6);
                x = p[(int)i][0] + step * (p[(int)best][0] - p[(int)i][0]);
                y = p[(int)i][1] + step * (p[(int)best][1] - p[(int)i][1]);
            }
            else
            {
                s = s * 16807 % 2147483647;
                long a = s / 64 % n;
                long b = s / 4096 % n;
                x = p[(int)i][0] + u * (p[(int)a][0] - p[(int)b][0]);
                y = p[(int)i][1] + u * (p[(int)a][1] - p[(int)b][1]);
            }
            if (Cost(x, y) < Cost(p[(int)i][0], p[(int)i][1]))
            {
                p[(int)i] = new List<double> { x, y };
            }
        }
    }
    return Cost(p[(int)best][0], p[(int)best][1]);
}
```
