---
name: 分布推定アルゴリズム
category: 最適化・確率的手法
subcategory: 進化的・確率的手法
complexity: 世代 × 人数 × ビット数
summary: よい解に共通する傾向を確率で覚え、その確率から次の解を作る。
---

## 概要

遺伝的アルゴリズムは、交叉でよい並びを壊してしまうことがある。親を混ぜる代わりに「よい解では、この場所が 1 の割合は何 % か」を数え、その確率で次の世代をくじ引きすれば、よい傾向だけが受け継がれる。

## 仕組み

1. 各場所が 1 になる確率を 50% から始める
2. 確率に従って解をいくつも作り、点数を付ける
3. 上位の解で 1 の割合を数え、確率を近づける

## 特性・トレードオフ

- **長所**: 学んだ確率を見れば、何が大切かが分かる
- **弱点**: 場所どうしの関係は見ていない。関係も学ぶ版(BOA など)がある

## 実装例

`eda([1,0,1,1,0,1,0,1],6,8,5)` の結果は `[0.9992,0.0092,0.9992,0.9865,0.0022,0.9879,0.0004,0.9996]`(図と同じ入力)。

```python
def eda(goal: list[int], rounds: int, size: int, seed: int) -> list[float]:
    n = len(goal)
    prob = [0.5] * n
    s = seed
    for r in range(rounds):
        pop: list[list[int]] = []
        for k in range(size):
            x: list[int] = []
            score = 0
            for i in range(n):
                s = s * 16807 % 2147483647
                bit = 1 if s % 1000 / 1000 < prob[i] else 0
                x.append(bit)
                if bit == goal[i]:
                    score += 1
            x.append(score)
            pop.append(x)
        pop.sort(key=lambda x: -x[n])
        top = size // 2
        for i in range(n):
            one = 0
            for k in range(top):
                one += pop[k][i]
            prob[i] = 0.3 * prob[i] + 0.7 * one / top
    return prob
```

```typescript
function eda(goal: number[], rounds: number, size: number, seed: number): number[] {
  const n = goal.length;
  const prob: number[] = Array<number>(n).fill(0.5);
  let s = seed;
  for (let r = 0; r < rounds; r++) {
    const pop: number[][] = [];
    for (let k = 0; k < size; k++) {
      const x: number[] = [];
      let score = 0;
      for (let i = 0; i < n; i++) {
        s = (s * 16807) % 2147483647;
        const bit = s % 1000 / 1000 < prob[i] ? 1 : 0;
        x.push(bit);
        if (bit === goal[i]) {
          score++;
        }
      }
      x.push(score);
      pop.push(x);
    }
    pop.sort((x, y) => -x[n] - -y[n]);
    const top = Math.floor(size / 2);
    for (let i = 0; i < n; i++) {
      let one = 0;
      for (let k = 0; k < top; k++) {
        one += pop[k][i];
      }
      prob[i] = 0.3 * prob[i] + 0.7 * one / top;
    }
  }
  return prob;
}
```

```cpp
#include <algorithm>
#include <vector>

std::vector<double> eda(const std::vector<long long>& goal, long long rounds, long long size, long long seed) {
    long long n = (long long)goal.size();
    std::vector<double> prob(n, 0.5);
    long long s = seed;
    for (long long r = 0; r < rounds; r++) {
        std::vector<std::vector<long long>> pop;
        for (long long k = 0; k < size; k++) {
            std::vector<long long> x;
            long long score = 0;
            for (long long i = 0; i < n; i++) {
                s = s * 16807 % 2147483647;
                long long bit = s % 1000 / 1000.0 < prob[i] ? 1 : 0;
                x.push_back(bit);
                if (bit == goal[i]) {
                    score++;
                }
            }
            x.push_back(score);
            pop.push_back(x);
        }
        std::stable_sort(pop.begin(), pop.end(), [&](const auto& x, const auto& y) { return -x[n] < -y[n]; });
        long long top = size / 2;
        for (long long i = 0; i < n; i++) {
            long long one = 0;
            for (long long k = 0; k < top; k++) {
                one += pop[k][i];
            }
            prob[i] = 0.3 * prob[i] + 0.7 * one / top;
        }
    }
    return prob;
}
```

```rust
fn eda(goal: &[i64], rounds: i64, size: i64, seed: i64) -> Vec<f64> {
    let n = goal.len() as i64;
    let mut prob = vec![0.5_f64; n as usize];
    let mut s = seed;
    for r in 0..rounds {
        let mut pop: Vec<Vec<i64>> = vec![];
        for k in 0..size {
            let mut x: Vec<i64> = vec![];
            let mut score: i64 = 0;
            for i in 0..n {
                s = s * 16807 % 2147483647;
                let bit = if (s % 1000) as f64 / 1000.0 < prob[i as usize] { 1 } else { 0 };
                x.push(bit);
                if bit == goal[i as usize] {
                    score += 1;
                }
            }
            x.push(score);
            pop.push(x.clone());
        }
        pop.sort_by_key(|x| -x[n as usize]);
        let top = size / 2;
        for i in 0..n {
            let mut one: i64 = 0;
            for k in 0..top {
                one += pop[k as usize][i as usize];
            }
            prob[i as usize] = 0.3 * prob[i as usize] + 0.7 * one as f64 / top as f64;
        }
    }
    prob
}
```

```csharp
static List<double> Eda(List<long> goal, long rounds, long size, long seed)
{
    long n = goal.Count;
    List<double> prob = Enumerable.Repeat(0.5, (int)n).ToList();
    long s = seed;
    for (long r = 0; r < rounds; r++)
    {
        var pop = new List<List<long>>();
        for (long k = 0; k < size; k++)
        {
            var x = new List<long>();
            long score = 0;
            for (long i = 0; i < n; i++)
            {
                s = s * 16807 % 2147483647;
                long bit = s % 1000 / 1000.0 < prob[(int)i] ? 1 : 0;
                x.Add(bit);
                if (bit == goal[(int)i])
                {
                    score++;
                }
            }
            x.Add(score);
            pop.Add(x);
        }
        pop = pop.OrderBy(x => -x[(int)n]).ToList();
        long top = size / 2;
        for (long i = 0; i < n; i++)
        {
            long one = 0;
            for (long k = 0; k < top; k++)
            {
                one += pop[(int)k][(int)i];
            }
            prob[(int)i] = 0.3 * prob[(int)i] + 0.7 * one / top;
        }
    }
    return prob;
}
```
