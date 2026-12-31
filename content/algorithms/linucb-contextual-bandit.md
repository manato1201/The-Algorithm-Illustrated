---
name: LinUCB(文脈つきバンディット)
category: 強化学習
subcategory: モデルベース・探索
complexity: "1 回が O(腕 × 特徴²)"
summary: 人の特徴から得を 1 次式で予想し、「まだ分からない分」を足して、相手に合わせて選ぶものを変える。
---

## 概要

同じ記事でも、喜ぶ人と喜ばない人がいる。2010 年、リーたちは、人と記事の特徴から反応を予想し、自信のない組ほど試しに見せる方法を作り、ニュースのサイトで、文脈を使わない方法より多く読まれることを確かめた。おすすめを「試しながら直す」仕組みの基本の形。

## 仕組み

1. 腕ごとに、特徴から得を予想する式を持つ
2. 予想 + 自信のなさ × α が最も大きい腕を選ぶ
3. もらった得で、その腕の式だけを直す

## 特性・トレードオフ

- **自信のなさ**: 似た特徴の人に見せた回数が少ないほど大きい
- **計算量**: 特徴の数の表を、1 回ごとに直す

## 実装例

`linUcb([[0.9,0.1],[0.4,0.5],[0.1,0.8]],45,0.9,5)` の結果は `[0,2]`(図と同じ入力)。

```python
import math

def lin_ucb(like: list[list[float]], steps: int, alpha: float, seed: int) -> list[int]:
    # 特徴が 0 か 1 なので、逆行列は「1 ÷ (1 + 見せた回数)」になる
    n = len(like)
    seen = [[0] * 2 for _ in range(n)]
    gain = [[0.0] * 2 for _ in range(n)]
    out = [0, 0]
    s = seed
    for t in range(steps):
        s = s * 16807 % 2147483647
        who = s // 512 % 2
        k = 0
        high = -1.0
        for i in range(n):
            inv = 1 / (1 + seen[i][who])
            guess = gain[i][who] * inv
            bonus = alpha * math.sqrt(inv)
            if guess + bonus > high:
                high = guess + bonus
                k = i
        s = s * 16807 % 2147483647
        r = 1.0 if s / 2147483647 < like[k][who] else 0.0
        seen[k][who] += 1
        gain[k][who] += r
        out[who] = k
    # 最後に、見せた回数がいちばん多い記事を答えにする
    for w in range(2):
        b = 0
        for i in range(1, n):
            if seen[i][w] > seen[b][w]:
                b = i
        out[w] = b
    return out
```

```typescript
function linUcb(like: number[][], steps: number, alpha: number, seed: number): number[] {
  // 特徴が 0 か 1 なので、逆行列は「1 ÷ (1 + 見せた回数)」になる
  const n = like.length;
  const seen = Array.from({ length: n }, () => Array<number>(2).fill(0));
  const gain = Array.from({ length: n }, () => Array<number>(2).fill(0.0));
  const out = [0, 0];
  let s = seed;
  for (let t = 0; t < steps; t++) {
    s = (s * 16807) % 2147483647;
    const who = Math.floor(s / 512) % 2;
    let k = 0;
    let high = -1.0;
    for (let i = 0; i < n; i++) {
      const inv = 1 / (1 + seen[i][who]);
      const guess = gain[i][who] * inv;
      const bonus = alpha * Math.sqrt(inv);
      if (guess + bonus > high) {
        high = guess + bonus;
        k = i;
      }
    }
    s = (s * 16807) % 2147483647;
    const r = s / 2147483647 < like[k][who] ? 1.0 : 0.0;
    seen[k][who]++;
    gain[k][who] += r;
    out[who] = k;
  }
  // 最後に、見せた回数がいちばん多い記事を答えにする
  for (let w = 0; w < 2; w++) {
    let b = 0;
    for (let i = 1; i < n; i++) {
      if (seen[i][w] > seen[b][w]) {
        b = i;
      }
    }
    out[w] = b;
  }
  return out;
}
```

```cpp
#include <cmath>
#include <vector>

std::vector<long long> linUcb(const std::vector<std::vector<double>>& like, long long steps, double alpha, long long seed) {
    // 特徴が 0 か 1 なので、逆行列は「1 ÷ (1 + 見せた回数)」になる
    long long n = (long long)like.size();
    std::vector<std::vector<long long>> seen(n, std::vector<long long>(2, 0));
    std::vector<std::vector<double>> gain(n, std::vector<double>(2, 0.0));
    std::vector<long long> out = {0, 0};
    long long s = seed;
    for (long long t = 0; t < steps; t++) {
        s = s * 16807 % 2147483647;
        long long who = s / 512 % 2;
        long long k = 0;
        double high = -1.0;
        for (long long i = 0; i < n; i++) {
            double inv = (double)1 / (1 + seen[i][who]);
            double guess = gain[i][who] * inv;
            double bonus = alpha * std::sqrt(inv);
            if (guess + bonus > high) {
                high = guess + bonus;
                k = i;
            }
        }
        s = s * 16807 % 2147483647;
        double r = s / 2147483647.0 < like[k][who] ? 1.0 : 0.0;
        seen[k][who]++;
        gain[k][who] += r;
        out[who] = k;
    }
    // 最後に、見せた回数がいちばん多い記事を答えにする
    for (long long w = 0; w < 2; w++) {
        long long b = 0;
        for (long long i = 1; i < n; i++) {
            if (seen[i][w] > seen[b][w]) {
                b = i;
            }
        }
        out[w] = b;
    }
    return out;
}
```

```rust
fn lin_ucb(like: &[Vec<f64>], steps: i64, alpha: f64, seed: i64) -> Vec<i64> {
    // 特徴が 0 か 1 なので、逆行列は「1 ÷ (1 + 見せた回数)」になる
    let n = like.len() as i64;
    let mut seen = vec![vec![0; 2]; n as usize];
    let mut gain = vec![vec![0.0_f64; 2]; n as usize];
    let mut out = vec![0, 0];
    let mut s = seed;
    for t in 0..steps {
        s = s * 16807 % 2147483647;
        let who = s / 512 % 2;
        let mut k: i64 = 0;
        let mut high: f64 = -1.0;
        for i in 0..n {
            let inv = 1.0 / (1 + seen[i as usize][who as usize]) as f64;
            let guess = gain[i as usize][who as usize] * inv;
            let bonus = alpha * inv.sqrt();
            if guess + bonus > high {
                high = guess + bonus;
                k = i;
            }
        }
        s = s * 16807 % 2147483647;
        let r = if s as f64 / 2147483647.0 < like[k as usize][who as usize] { 1.0 } else { 0.0 };
        seen[k as usize][who as usize] += 1;
        gain[k as usize][who as usize] += r;
        out[who as usize] = k;
    }
    // 最後に、見せた回数がいちばん多い記事を答えにする
    for w in 0..2 {
        let mut b: i64 = 0;
        for i in 1..n {
            if seen[i as usize][w as usize] > seen[b as usize][w as usize] {
                b = i;
            }
        }
        out[w as usize] = b;
    }
    out
}
```

```csharp
static List<long> LinUcb(List<List<double>> like, long steps, double alpha, long seed)
{
    // 特徴が 0 か 1 なので、逆行列は「1 ÷ (1 + 見せた回数)」になる
    long n = like.Count;
    List<List<long>> seen = Enumerable.Range(0, (int)n).Select(_ => Enumerable.Repeat((long)0, 2).ToList()).ToList();
    List<List<double>> gain = Enumerable.Range(0, (int)n).Select(_ => Enumerable.Repeat(0.0, 2).ToList()).ToList();
    var @out = new List<long> { 0, 0 };
    long s = seed;
    for (long t = 0; t < steps; t++)
    {
        s = s * 16807 % 2147483647;
        long who = s / 512 % 2;
        long k = 0;
        double high = -1.0;
        for (long i = 0; i < n; i++)
        {
            double inv = (double)1 / (1 + seen[(int)i][(int)who]);
            double guess = gain[(int)i][(int)who] * inv;
            double bonus = alpha * Math.Sqrt(inv);
            if (guess + bonus > high)
            {
                high = guess + bonus;
                k = i;
            }
        }
        s = s * 16807 % 2147483647;
        double r = s / 2147483647.0 < like[(int)k][(int)who] ? 1.0 : 0.0;
        seen[(int)k][(int)who]++;
        gain[(int)k][(int)who] += r;
        @out[(int)who] = k;
    }
    // 最後に、見せた回数がいちばん多い記事を答えにする
    for (long w = 0; w < 2; w++)
    {
        long b = 0;
        for (long i = 1; i < n; i++)
        {
            if (seen[(int)i][(int)w] > seen[(int)b][(int)w])
            {
                b = i;
            }
        }
        @out[(int)w] = b;
    }
    return @out;
}
```
