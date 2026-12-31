---
name: ハーモニーサーチ
category: シミュレーション・群知能
subcategory: 群知能最適化
complexity: "1 回が O(値の数)"
summary: 音楽家が即興で音を合わせるように、覚えている良い組から音を借り、少しずらして、悪い組と入れ替える。
---

## 概要

2001 年、ギームたちは、即興の演奏で「よく知っている音を出す・少しずらす・でたらめに出す」の 3 つで良い響きを探すことを、そのまま探索の手順にした。値ごとに別々の組から借りられるので、良い部分どうしが混ざりやすい。

## 仕組み

1. 良い組をいくつか覚えておく
2. 値ごとに、覚えた中から借りるか、でたらめに作る。借りたら少しずらすこともある
3. いちばん悪い組より良ければ入れ替える

## 特性・トレードオフ

- **調整**: 借りる割合は 9 割、ずらす割合は 3 割ほど
- **注意**: たとえは音楽だが、中身は進化的な探索に近い

## 実装例

`harmony(6,90,4)` の結果は `0.0029`(図と同じ入力)。

```python
def cost(x: float, y: float) -> float:
    return (x - 1.2) * (x - 1.2) + (y + 0.8) * (y + 0.8)


def harmony(size: int, steps: int, seed: int) -> float:
    mem: list[list[float]] = []
    s = seed
    for i in range(size):
        p: list[float] = []
        for k in range(2):
            s = s * 16807 % 2147483647
            p.append(s / 2147483647 * 8 - 4)
        mem.append(p)
    best = 0
    for t in range(1, steps + 1):
        p: list[float] = []
        for k in range(2):
            s = s * 16807 % 2147483647
            pick = s % 100
            s = s * 16807 % 2147483647
            v = s / 2147483647 * 8 - 4
            if pick < 90:
                v = mem[s // 64 % size][k]
                s = s * 16807 % 2147483647
                if s // 64 % 100 < 35:
                    s = s * 16807 % 2147483647
                    v += s / 2147483647 * 0.8 - 0.4
            p.append(v)
        bad = 0
        best = 0
        for i in range(1, size):
            if cost(mem[i][0], mem[i][1]) > cost(mem[bad][0], mem[bad][1]):
                bad = i
            if cost(mem[i][0], mem[i][1]) < cost(mem[best][0], mem[best][1]):
                best = i
        good = cost(p[0], p[1]) < cost(mem[bad][0], mem[bad][1])
        if good:
            mem[bad] = p
    return cost(mem[best][0], mem[best][1])
```

```typescript
function cost(x: number, y: number): number {
  return (x - 1.2) * (x - 1.2) + (y + 0.8) * (y + 0.8);
}

function harmony(size: number, steps: number, seed: number): number {
  const mem: number[][] = [];
  let s = seed;
  for (let i = 0; i < size; i++) {
    const p: number[] = [];
    for (let k = 0; k < 2; k++) {
      s = (s * 16807) % 2147483647;
      p.push(s / 2147483647 * 8 - 4);
    }
    mem.push(p);
  }
  let best = 0;
  for (let t = 1; t <= steps; t++) {
    const p: number[] = [];
    for (let k = 0; k < 2; k++) {
      s = (s * 16807) % 2147483647;
      const pick = s % 100;
      s = (s * 16807) % 2147483647;
      let v = s / 2147483647 * 8 - 4;
      if (pick < 90) {
        v = mem[Math.floor(s / 64) % size][k];
        s = (s * 16807) % 2147483647;
        if (Math.floor(s / 64) % 100 < 35) {
          s = (s * 16807) % 2147483647;
          v += s / 2147483647 * 0.8 - 0.4;
        }
      }
      p.push(v);
    }
    let bad = 0;
    best = 0;
    for (let i = 1; i < size; i++) {
      if (cost(mem[i][0], mem[i][1]) > cost(mem[bad][0], mem[bad][1])) {
        bad = i;
      }
      if (cost(mem[i][0], mem[i][1]) < cost(mem[best][0], mem[best][1])) {
        best = i;
      }
    }
    const good = cost(p[0], p[1]) < cost(mem[bad][0], mem[bad][1]);
    if (good) {
      mem[bad] = p;
    }
  }
  return cost(mem[best][0], mem[best][1]);
}
```

```cpp
#include <vector>

double cost(double x, double y) {
    return (x - 1.2) * (x - 1.2) + (y + 0.8) * (y + 0.8);
}

double harmony(long long size, long long steps, long long seed) {
    std::vector<std::vector<double>> mem;
    long long s = seed;
    for (long long i = 0; i < size; i++) {
        std::vector<double> p;
        for (long long k = 0; k < 2; k++) {
            s = s * 16807 % 2147483647;
            p.push_back(s / 2147483647.0 * 8 - 4);
        }
        mem.push_back(p);
    }
    long long best = 0;
    for (long long t = 1; t <= steps; t++) {
        std::vector<double> p;
        for (long long k = 0; k < 2; k++) {
            s = s * 16807 % 2147483647;
            long long pick = s % 100;
            s = s * 16807 % 2147483647;
            double v = s / 2147483647.0 * 8 - 4;
            if (pick < 90) {
                v = mem[s / 64 % size][k];
                s = s * 16807 % 2147483647;
                if (s / 64 % 100 < 35) {
                    s = s * 16807 % 2147483647;
                    v += s / 2147483647.0 * 0.8 - 0.4;
                }
            }
            p.push_back(v);
        }
        long long bad = 0;
        best = 0;
        for (long long i = 1; i < size; i++) {
            if (cost(mem[i][0], mem[i][1]) > cost(mem[bad][0], mem[bad][1])) {
                bad = i;
            }
            if (cost(mem[i][0], mem[i][1]) < cost(mem[best][0], mem[best][1])) {
                best = i;
            }
        }
        bool good = cost(p[0], p[1]) < cost(mem[bad][0], mem[bad][1]);
        if (good) {
            mem[bad] = p;
        }
    }
    return cost(mem[best][0], mem[best][1]);
}
```

```rust
fn cost(x: f64, y: f64) -> f64 {
    (x - 1.2) * (x - 1.2) + (y + 0.8) * (y + 0.8)
}

fn harmony(size: i64, steps: i64, seed: i64) -> f64 {
    let mut mem: Vec<Vec<f64>> = vec![];
    let mut s = seed;
    for i in 0..size {
        let mut p: Vec<f64> = vec![];
        for k in 0..2 {
            s = s * 16807 % 2147483647;
            p.push(s as f64 / 2147483647.0 * 8.0 - 4.0);
        }
        mem.push(p.clone());
    }
    let mut best: i64 = 0;
    for t in 1..=steps {
        let mut p: Vec<f64> = vec![];
        for k in 0..2 {
            s = s * 16807 % 2147483647;
            let pick = s % 100;
            s = s * 16807 % 2147483647;
            let mut v = s as f64 / 2147483647.0 * 8.0 - 4.0;
            if pick < 90 {
                v = mem[(s / 64 % size) as usize][k as usize];
                s = s * 16807 % 2147483647;
                if s / 64 % 100 < 35 {
                    s = s * 16807 % 2147483647;
                    v += s as f64 / 2147483647.0 * 0.8 - 0.4;
                }
            }
            p.push(v);
        }
        let mut bad: i64 = 0;
        best = 0;
        for i in 1..size {
            if cost(mem[i as usize][0], mem[i as usize][1]) > cost(mem[bad as usize][0], mem[bad as usize][1]) {
                bad = i;
            }
            if cost(mem[i as usize][0], mem[i as usize][1]) < cost(mem[best as usize][0], mem[best as usize][1]) {
                best = i;
            }
        }
        let good = cost(p[0], p[1]) < cost(mem[bad as usize][0], mem[bad as usize][1]);
        if good {
            mem[bad as usize] = p.clone();
        }
    }
    cost(mem[best as usize][0], mem[best as usize][1])
}
```

```csharp
static double Cost(double x, double y)
{
    return (x - 1.2) * (x - 1.2) + (y + 0.8) * (y + 0.8);
}

static double Harmony(long size, long steps, long seed)
{
    var mem = new List<List<double>>();
    long s = seed;
    for (long i = 0; i < size; i++)
    {
        var p = new List<double>();
        for (long k = 0; k < 2; k++)
        {
            s = s * 16807 % 2147483647;
            p.Add(s / 2147483647.0 * 8 - 4);
        }
        mem.Add(p);
    }
    long best = 0;
    for (long t = 1; t <= steps; t++)
    {
        var p = new List<double>();
        for (long k = 0; k < 2; k++)
        {
            s = s * 16807 % 2147483647;
            long pick = s % 100;
            s = s * 16807 % 2147483647;
            double v = s / 2147483647.0 * 8 - 4;
            if (pick < 90)
            {
                v = mem[(int)(s / 64 % size)][(int)k];
                s = s * 16807 % 2147483647;
                if (s / 64 % 100 < 35)
                {
                    s = s * 16807 % 2147483647;
                    v += s / 2147483647.0 * 0.8 - 0.4;
                }
            }
            p.Add(v);
        }
        long bad = 0;
        best = 0;
        for (long i = 1; i < size; i++)
        {
            if (Cost(mem[(int)i][0], mem[(int)i][1]) > Cost(mem[(int)bad][0], mem[(int)bad][1]))
            {
                bad = i;
            }
            if (Cost(mem[(int)i][0], mem[(int)i][1]) < Cost(mem[(int)best][0], mem[(int)best][1]))
            {
                best = i;
            }
        }
        bool good = Cost(p[0], p[1]) < Cost(mem[(int)bad][0], mem[(int)bad][1]);
        if (good)
        {
            mem[(int)bad] = p;
        }
    }
    return Cost(mem[(int)best][0], mem[(int)best][1]);
}
```
