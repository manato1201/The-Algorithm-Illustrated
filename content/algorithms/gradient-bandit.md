---
name: 勾配バンディット
category: 強化学習
subcategory: モデルベース・探索
complexity: "1 回が O(腕の数)"
summary: 腕ごとの「好み」をソフトマックスで確率に変え、平均よりよければ選んだ腕の好みを上げ、ほかを下げる。
---

## 概要

それぞれの腕の点を正確に知らなくても、「どれがほかよりよいか」だけ分かれば選べる。好みを直接動かすこの方法は、確率の上り坂をのぼっていることが数学で示せる。方策勾配法の最も単純な形で、強化学習の教科書では、難しい方法に入る前の入口になっている。

## 仕組み

1. 好みをソフトマックスで確率に変え、くじで腕を選ぶ
2. 得が平均よりよければ、選んだ腕の好みを上げる
3. ほかの腕の好みを、確率に合わせて下げる

## 特性・トレードオフ

- **平均を引く理由**: 全部の得が大きくても、差だけを学べる
- **計算量**: 1 回に腕の数だけの足し算

## 実装例

`gradientBandit([0.2,0.5,0.8],90,12)` の結果は `[0.0182,0.047,0.9348]`(図と同じ入力)。

```python
import math

def gradient_bandit(win: list[float], steps: int, seed: int) -> list[float]:
    n = len(win)
    like = [0.0] * n
    mean = 0.0
    s = seed
    p = [1 / n] * n
    for t in range(1, steps + 1):
        s = s * 16807 % 2147483647
        r = s / 2147483647
        k = 0
        while k < n - 1 and r >= p[k]:
            r -= p[k]
            k += 1
        s = s * 16807 % 2147483647
        gain = 1.0 if s / 2147483647 < win[k] else 0.0
        d = gain - mean
        mean += d / t
        for i in range(n):
            like[i] += 0.4 * d * ((1.0 if i == k else 0.0) - p[i])
        total = 0.0
        e: list[float] = []
        for i in range(n):
            e.append(math.exp(like[i]))
            total += e[i]
        for i in range(n):
            e[i] /= total
        p = e
    return p
```

```typescript
function gradientBandit(win: number[], steps: number, seed: number): number[] {
  const n = win.length;
  const like = Array<number>(n).fill(0.0);
  let mean = 0.0;
  let s = seed;
  let p = Array<number>(n).fill(1 / n);
  for (let t = 1; t <= steps; t++) {
    s = (s * 16807) % 2147483647;
    let r = s / 2147483647;
    let k = 0;
    while (k < n - 1 && r >= p[k]) {
      r -= p[k];
      k++;
    }
    s = (s * 16807) % 2147483647;
    const gain = s / 2147483647 < win[k] ? 1.0 : 0.0;
    const d = gain - mean;
    mean += d / t;
    for (let i = 0; i < n; i++) {
      like[i] += 0.4 * d * ((i === k ? 1.0 : 0.0) - p[i]);
    }
    let total = 0.0;
    const e: number[] = [];
    for (let i = 0; i < n; i++) {
      e.push(Math.exp(like[i]));
      total += e[i];
    }
    for (let i = 0; i < n; i++) {
      e[i] /= total;
    }
    p = e;
  }
  return p;
}
```

```cpp
#include <cmath>
#include <vector>

std::vector<double> gradientBandit(const std::vector<double>& win, long long steps, long long seed) {
    long long n = (long long)win.size();
    std::vector<double> like(n, 0.0);
    double mean = 0.0;
    long long s = seed;
    std::vector<double> p(n, (double)1 / n);
    for (long long t = 1; t <= steps; t++) {
        s = s * 16807 % 2147483647;
        double r = s / 2147483647.0;
        long long k = 0;
        while (k < n - 1 && r >= p[k]) {
            r -= p[k];
            k++;
        }
        s = s * 16807 % 2147483647;
        double gain = s / 2147483647.0 < win[k] ? 1.0 : 0.0;
        double d = gain - mean;
        mean += d / t;
        for (long long i = 0; i < n; i++) {
            like[i] += 0.4 * d * ((i == k ? 1.0 : 0.0) - p[i]);
        }
        double total = 0.0;
        std::vector<double> e;
        for (long long i = 0; i < n; i++) {
            e.push_back(std::exp(like[i]));
            total += e[i];
        }
        for (long long i = 0; i < n; i++) {
            e[i] /= total;
        }
        p = e;
    }
    return p;
}
```

```rust
fn gradient_bandit(win: &[f64], steps: i64, seed: i64) -> Vec<f64> {
    let n = win.len() as i64;
    let mut like = vec![0.0_f64; n as usize];
    let mut mean: f64 = 0.0;
    let mut s = seed;
    let mut p = vec![1.0 / n as f64; n as usize];
    for t in 1..=steps {
        s = s * 16807 % 2147483647;
        let mut r = s as f64 / 2147483647.0;
        let mut k: i64 = 0;
        while k < n - 1 && r >= p[k as usize] {
            r -= p[k as usize];
            k += 1;
        }
        s = s * 16807 % 2147483647;
        let gain = if s as f64 / 2147483647.0 < win[k as usize] { 1.0 } else { 0.0 };
        let d = gain - mean;
        mean += d / t as f64;
        for i in 0..n {
            like[i as usize] += 0.4 * d * ((if i == k { 1.0 } else { 0.0 }) - p[i as usize]);
        }
        let mut total: f64 = 0.0;
        let mut e: Vec<f64> = vec![];
        for i in 0..n {
            e.push(like[i as usize].exp());
            total += e[i as usize];
        }
        for i in 0..n {
            e[i as usize] /= total;
        }
        p = e.clone();
    }
    p
}
```

```csharp
static List<double> GradientBandit(List<double> win, long steps, long seed)
{
    long n = win.Count;
    List<double> like = Enumerable.Repeat(0.0, (int)n).ToList();
    double mean = 0.0;
    long s = seed;
    List<double> p = Enumerable.Repeat((double)1 / n, (int)n).ToList();
    for (long t = 1; t <= steps; t++)
    {
        s = s * 16807 % 2147483647;
        double r = s / 2147483647.0;
        long k = 0;
        while (k < n - 1 && r >= p[(int)k])
        {
            r -= p[(int)k];
            k++;
        }
        s = s * 16807 % 2147483647;
        double gain = s / 2147483647.0 < win[(int)k] ? 1.0 : 0.0;
        double d = gain - mean;
        mean += d / t;
        for (long i = 0; i < n; i++)
        {
            like[(int)i] += 0.4 * d * ((i == k ? 1.0 : 0.0) - p[(int)i]);
        }
        double total = 0.0;
        var e = new List<double>();
        for (long i = 0; i < n; i++)
        {
            e.Add(Math.Exp(like[(int)i]));
            total += e[(int)i];
        }
        for (long i = 0; i < n; i++)
        {
            e[(int)i] /= total;
        }
        p = e;
    }
    return p;
}
```
