---
name: バギング
category: 機械学習
subcategory: 教師あり学習
complexity: 木の数に比例
summary: データをくじで引き直した組をいくつも作り、それぞれで学んだ答えの平均を取って、ぶれを小さくする。
---

## 概要

1 本の木は、データが少し変わるだけで大きく形を変える。1996 年、ブライマンは、同じデータから重なりを許して引き直した組をたくさん作り、答えを平均すれば、ぶれが打ち消し合うことを示した。これに「質問もくじで選ぶ」工夫を足したのが、ランダムフォレストである。

## 仕組み

1. データから、同じ数だけ重なりを許して引く
2. その組だけで学ぶ
3. くり返し、答えの平均(または多数決)を取る

## 特性・トレードオフ

- **効く場面**: 1 つ 1 つがぶれやすい方法ほど、効き目が大きい
- **おまけ**: 引かれなかった約 37% の点で、成績を確かめられる

## 実装例

`bagging(18,9,3)` の結果は `[0.3346,0.14]`(図と同じ入力)。

```python
import math

def bagging(n: int, rounds: int, seed: int) -> list[float]:
    # 本当の形は sin。1 本 = 「いちばん近い点の値を答える」だけの、ぶれやすい方法
    y: list[float] = []
    total = [0.0] * (n * 2)
    s = seed
    one = 0.0
    all = 0.0
    for i in range(n):
        s = s * 16807 % 2147483647
        y.append(math.sin(i * 0.35) + (s / 2147483647 - 0.5) * 1.4)
    for t in range(1, rounds + 1):
        pick: list[int] = []
        for k in range(n):
            s = s * 16807 % 2147483647
            pick.append(s // 64 % n)
        guess: list[float] = []
        one = 0
        all = 0
        for q in range(n * 2):
            x = q / 2
            best = pick[0]
            for p in pick:
                if abs(p - x) < abs(best - x):
                    best = p
            guess.append(y[best])
            total[q] += y[best]
            truth = math.sin(x * 0.35)
            one += (y[best] - truth) * (y[best] - truth) / (n * 2)
            all += (total[q] / t - truth) * (total[q] / t - truth) / (n * 2)
    return [one, all]
```

```typescript
function bagging(n: number, rounds: number, seed: number): number[] {
  // 本当の形は sin。1 本 = 「いちばん近い点の値を答える」だけの、ぶれやすい方法
  const y: number[] = [];
  const total = Array<number>(n * 2).fill(0.0);
  let s = seed;
  let one = 0.0;
  let all = 0.0;
  for (let i = 0; i < n; i++) {
    s = (s * 16807) % 2147483647;
    y.push(Math.sin(i * 0.35) + (s / 2147483647 - 0.5) * 1.4);
  }
  for (let t = 1; t <= rounds; t++) {
    const pick: number[] = [];
    for (let k = 0; k < n; k++) {
      s = (s * 16807) % 2147483647;
      pick.push(Math.floor(s / 64) % n);
    }
    const guess: number[] = [];
    one = 0;
    all = 0;
    for (let q = 0; q < n * 2; q++) {
      const x = q / 2;
      let best = pick[0];
      for (const p of pick) {
        if (Math.abs(p - x) < Math.abs(best - x)) {
          best = p;
        }
      }
      guess.push(y[best]);
      total[q] += y[best];
      const truth = Math.sin(x * 0.35);
      one += (y[best] - truth) * (y[best] - truth) / (n * 2);
      all += (total[q] / t - truth) * (total[q] / t - truth) / (n * 2);
    }
  }
  return [one, all];
}
```

```cpp
#include <cmath>
#include <vector>

std::vector<double> bagging(long long n, long long rounds, long long seed) {
    // 本当の形は sin。1 本 = 「いちばん近い点の値を答える」だけの、ぶれやすい方法
    std::vector<double> y;
    std::vector<double> total(n * 2, 0.0);
    long long s = seed;
    double one = 0.0;
    double all = 0.0;
    for (long long i = 0; i < n; i++) {
        s = s * 16807 % 2147483647;
        y.push_back(std::sin(i * 0.35) + (s / 2147483647.0 - 0.5) * 1.4);
    }
    for (long long t = 1; t <= rounds; t++) {
        std::vector<long long> pick;
        for (long long k = 0; k < n; k++) {
            s = s * 16807 % 2147483647;
            pick.push_back(s / 64 % n);
        }
        std::vector<double> guess;
        one = 0.0;
        all = 0.0;
        for (long long q = 0; q < n * 2; q++) {
            double x = q / 2.0;
            long long best = pick[0];
            for (long long p : pick) {
                if (std::abs(p - x) < std::abs(best - x)) {
                    best = p;
                }
            }
            guess.push_back(y[best]);
            total[q] += y[best];
            double truth = std::sin(x * 0.35);
            one += (y[best] - truth) * (y[best] - truth) / (n * 2);
            all += (total[q] / t - truth) * (total[q] / t - truth) / (n * 2);
        }
    }
    return std::vector<double>{one, all};
}
```

```rust
fn bagging(n: i64, rounds: i64, seed: i64) -> Vec<f64> {
    // 本当の形は sin。1 本 = 「いちばん近い点の値を答える」だけの、ぶれやすい方法
    let mut y: Vec<f64> = vec![];
    let mut total = vec![0.0_f64; (n * 2) as usize];
    let mut s = seed;
    let mut one: f64 = 0.0;
    let mut all: f64 = 0.0;
    for i in 0..n {
        s = s * 16807 % 2147483647;
        y.push((i as f64 * 0.35).sin() + (s as f64 / 2147483647.0 - 0.5) * 1.4);
    }
    for t in 1..=rounds {
        let mut pick: Vec<i64> = vec![];
        for k in 0..n {
            s = s * 16807 % 2147483647;
            pick.push(s / 64 % n);
        }
        let mut guess: Vec<f64> = vec![];
        one = 0.0;
        all = 0.0;
        for q in 0..n * 2 {
            let x = q as f64 / 2.0;
            let mut best = pick[0];
            for &p in &pick {
                if (p as f64 - x).abs() < (best as f64 - x).abs() {
                    best = p;
                }
            }
            guess.push(y[best as usize]);
            total[q as usize] += y[best as usize];
            let truth = (x * 0.35).sin();
            one += (y[best as usize] - truth) * (y[best as usize] - truth) / (n * 2) as f64;
            all += (total[q as usize] / t as f64 - truth) * (total[q as usize] / t as f64 - truth) / (n * 2) as f64;
        }
    }
    vec![one, all]
}
```

```csharp
static List<double> Bagging(long n, long rounds, long seed)
{
    // 本当の形は sin。1 本 = 「いちばん近い点の値を答える」だけの、ぶれやすい方法
    var y = new List<double>();
    List<double> total = Enumerable.Repeat(0.0, (int)(n * 2)).ToList();
    long s = seed;
    double one = 0.0;
    double all = 0.0;
    for (long i = 0; i < n; i++)
    {
        s = s * 16807 % 2147483647;
        y.Add(Math.Sin(i * 0.35) + (s / 2147483647.0 - 0.5) * 1.4);
    }
    for (long t = 1; t <= rounds; t++)
    {
        var pick = new List<long>();
        for (long k = 0; k < n; k++)
        {
            s = s * 16807 % 2147483647;
            pick.Add(s / 64 % n);
        }
        var guess = new List<double>();
        one = 0.0;
        all = 0.0;
        for (long q = 0; q < n * 2; q++)
        {
            double x = q / 2.0;
            long best = pick[0];
            foreach (long p in pick)
            {
                if (Math.Abs(p - x) < Math.Abs(best - x))
                {
                    best = p;
                }
            }
            guess.Add(y[(int)best]);
            total[(int)q] += y[(int)best];
            double truth = Math.Sin(x * 0.35);
            one += (y[(int)best] - truth) * (y[(int)best] - truth) / (n * 2);
            all += (total[(int)q] / t - truth) * (total[(int)q] / t - truth) / (n * 2);
        }
    }
    return new List<double> { one, all };
}
```
