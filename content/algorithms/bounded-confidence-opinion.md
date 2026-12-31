---
name: 限られた信頼の意見モデル
category: シミュレーション・群知能
subcategory: 群れ行動シミュレーション
complexity: "1 歩が O(人数²)"
summary: 意見の近い人の平均だけを取り入れることをくり返すと、社会がいくつかの意見に分かれて固まる。
---

## 概要

2002 年、ヘグセルマンとクラウゼは「人は、遠すぎる意見には耳を貸さない」という性質を式にした。耳を貸す幅が広ければ全員が 1 つの意見にまとまり、狭ければいくつかに分かれる。話し合えば必ず分かり合える、とは限らない理由を示す。

## 仕組み

1. 全員が、意見の差が ε 以内の人を探す
2. その人たちの平均に、自分の意見を移す
3. 動かなくなるまでくり返す

## 特性・トレードオフ

- **ε が大きい**: 1 つにまとまる。小さい: いくつにも分かれる
- **目安**: 分かれる数は、およそ 1 ÷ (2ε)

## 実装例

`opinions(24,0.12,9,3)` の結果は `3`(図と同じ入力)。

```python
def opinions(n: int, trust: float, steps: int, seed: int) -> int:
    x: list[float] = []
    s = seed
    for i in range(n):
        s = s * 16807 % 2147483647
        x.append(s / 2147483647)
    x.sort()
    for t in range(1, steps + 1):
        next_: list[float] = []
        for v in x:
            total = 0.0
            many = 0
            for w in x:
                if abs(v - w) <= trust:
                    total += w
                    many += 1
            next_.append(total / many)
        x = next_
    groups = 1
    for i in range(1, n):
        if x[i] - x[i - 1] > 0.02:
            groups += 1
    return groups
```

```typescript
function opinions(n: number, trust: number, steps: number, seed: number): number {
  let x: number[] = [];
  let s = seed;
  for (let i = 0; i < n; i++) {
    s = (s * 16807) % 2147483647;
    x.push(s / 2147483647);
  }
  x.sort((x, y) => x - y);
  for (let t = 1; t <= steps; t++) {
    const next: number[] = [];
    for (const v of x) {
      let total = 0.0;
      let many = 0;
      for (const w of x) {
        if (Math.abs(v - w) <= trust) {
          total += w;
          many++;
        }
      }
      next.push(total / many);
    }
    x = next;
  }
  let groups = 1;
  for (let i = 1; i < n; i++) {
    if (x[i] - x[i - 1] > 0.02) {
      groups++;
    }
  }
  return groups;
}
```

```cpp
#include <algorithm>
#include <cmath>
#include <vector>

long long opinions(long long n, double trust, long long steps, long long seed) {
    std::vector<double> x;
    long long s = seed;
    for (long long i = 0; i < n; i++) {
        s = s * 16807 % 2147483647;
        x.push_back(s / 2147483647.0);
    }
    std::sort(x.begin(), x.end());
    for (long long t = 1; t <= steps; t++) {
        std::vector<double> next;
        for (double v : x) {
            double total = 0.0;
            long long many = 0;
            for (double w : x) {
                if (std::abs(v - w) <= trust) {
                    total += w;
                    many++;
                }
            }
            next.push_back(total / many);
        }
        x = next;
    }
    long long groups = 1;
    for (long long i = 1; i < n; i++) {
        if (x[i] - x[i - 1] > 0.02) {
            groups++;
        }
    }
    return groups;
}
```

```rust
fn opinions(n: i64, trust: f64, steps: i64, seed: i64) -> i64 {
    let mut x: Vec<f64> = vec![];
    let mut s = seed;
    for i in 0..n {
        s = s * 16807 % 2147483647;
        x.push(s as f64 / 2147483647.0);
    }
    x.sort_by(|x, y| x.partial_cmp(y).unwrap());
    for t in 1..=steps {
        let mut next: Vec<f64> = vec![];
        for &v in &x {
            let mut total: f64 = 0.0;
            let mut many: i64 = 0;
            for &w in &x {
                if (v - w).abs() <= trust {
                    total += w;
                    many += 1;
                }
            }
            next.push(total / many as f64);
        }
        x = next.clone();
    }
    let mut groups: i64 = 1;
    for i in 1..n {
        if x[i as usize] - x[(i - 1) as usize] > 0.02 {
            groups += 1;
        }
    }
    groups
}
```

```csharp
static long Opinions(long n, double trust, long steps, long seed)
{
    var x = new List<double>();
    long s = seed;
    for (long i = 0; i < n; i++)
    {
        s = s * 16807 % 2147483647;
        x.Add(s / 2147483647.0);
    }
    x.Sort();
    for (long t = 1; t <= steps; t++)
    {
        var next = new List<double>();
        foreach (double v in x)
        {
            double total = 0.0;
            long many = 0;
            foreach (double w in x)
            {
                if (Math.Abs(v - w) <= trust)
                {
                    total += w;
                    many++;
                }
            }
            next.Add(total / many);
        }
        x = next;
    }
    long groups = 1;
    for (long i = 1; i < n; i++)
    {
        if (x[(int)i] - x[(int)(i - 1)] > 0.02)
        {
            groups++;
        }
    }
    return groups;
}
```
