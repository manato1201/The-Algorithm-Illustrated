---
name: LMS 適応フィルタ
category: 音響・信号処理
subcategory: 音響効果・DSP
complexity: "1 標本が O(係数の数)"
summary: 消し残りを見ながら係数を少しずつ直し、知らない部屋の反響をまねて打ち消す。
---

## 概要

1960 年、ウィドロウとホフは、答えとのずれに入力を掛けて係数に足すだけで、最もよいフィルタに自然に近づくことを示した。電話で自分の声が返ってくるのを消すしくみや、騒音を消すヘッドホンに使われ、のちのニューラルネットの学習の元にもなった。

## 仕組み

1. いまの係数で、反響を予想する
2. マイクの音から予想を引く。これが消し残り
3. 消し残り × 入力 × 小さな数を、係数に足す

## 特性・トレードオフ

- **計算量**: 1 標本につき、係数の数の 2 倍の掛け算
- **歩幅**: 大きいと速いが不安定。入力の強さで割ると安定する(NLMS)

## 実装例

`lms([50,-30,20],120,4)` の結果は `[0.5,-0.3,0.2]`(図と同じ入力)。

```python
def lms(echo: list[int], n: int, seed: int) -> list[float]:
    m = len(echo)
    w = [0.0] * m
    x = [0.0] * m
    s = seed
    for t in range(n):
        s = s * 16807 % 2147483647
        x.append(s / 1073741824 - 1)
        x.pop(0)
        mic = 0.0
        guess = 0.0
        for k in range(m):
            mic += echo[k] / 100 * x[m - 1 - k]
            guess += w[k] * x[m - 1 - k]
        e = mic - guess
        for k in range(m):
            w[k] += 0.2 * e * x[m - 1 - k]
    return w
```

```typescript
function lms(echo: number[], n: number, seed: number): number[] {
  const m = echo.length;
  const w = Array<number>(m).fill(0.0);
  const x = Array<number>(m).fill(0.0);
  let s = seed;
  for (let t = 0; t < n; t++) {
    s = (s * 16807) % 2147483647;
    x.push(s / 1073741824 - 1);
    x.shift()!;
    let mic = 0.0;
    let guess = 0.0;
    for (let k = 0; k < m; k++) {
      mic += echo[k] / 100 * x[m - 1 - k];
      guess += w[k] * x[m - 1 - k];
    }
    const e = mic - guess;
    for (let k = 0; k < m; k++) {
      w[k] += 0.2 * e * x[m - 1 - k];
    }
  }
  return w;
}
```

```cpp
#include <vector>

std::vector<double> lms(const std::vector<long long>& echo, long long n, long long seed) {
    long long m = (long long)echo.size();
    std::vector<double> w(m, 0.0);
    std::vector<double> x(m, 0.0);
    long long s = seed;
    for (long long t = 0; t < n; t++) {
        s = s * 16807 % 2147483647;
        x.push_back(s / 1073741824.0 - 1);
        x.erase(x.begin());
        double mic = 0.0;
        double guess = 0.0;
        for (long long k = 0; k < m; k++) {
            mic += echo[k] / 100.0 * x[m - 1 - k];
            guess += w[k] * x[m - 1 - k];
        }
        double e = mic - guess;
        for (long long k = 0; k < m; k++) {
            w[k] += 0.2 * e * x[m - 1 - k];
        }
    }
    return w;
}
```

```rust
fn lms(echo: &[i64], n: i64, seed: i64) -> Vec<f64> {
    let m = echo.len() as i64;
    let mut w = vec![0.0_f64; m as usize];
    let mut x = vec![0.0_f64; m as usize];
    let mut s = seed;
    for t in 0..n {
        s = s * 16807 % 2147483647;
        x.push(s as f64 / 1073741824.0 - 1.0);
        x.remove(0);
        let mut mic: f64 = 0.0;
        let mut guess: f64 = 0.0;
        for k in 0..m {
            mic += echo[k as usize] as f64 / 100.0 * x[(m - 1 - k) as usize];
            guess += w[k as usize] * x[(m - 1 - k) as usize];
        }
        let e = mic - guess;
        for k in 0..m {
            w[k as usize] += 0.2 * e * x[(m - 1 - k) as usize];
        }
    }
    w
}
```

```csharp
static List<double> Lms(List<long> echo, long n, long seed)
{
    long m = echo.Count;
    List<double> w = Enumerable.Repeat(0.0, (int)m).ToList();
    List<double> x = Enumerable.Repeat(0.0, (int)m).ToList();
    long s = seed;
    for (long t = 0; t < n; t++)
    {
        s = s * 16807 % 2147483647;
        x.Add(s / 1073741824.0 - 1);
        x.RemoveAt(0);
        double mic = 0.0;
        double guess = 0.0;
        for (long k = 0; k < m; k++)
        {
            mic += echo[(int)k] / 100.0 * x[(int)(m - 1 - k)];
            guess += w[(int)k] * x[(int)(m - 1 - k)];
        }
        double e = mic - guess;
        for (long k = 0; k < m; k++)
        {
            w[(int)k] += 0.2 * e * x[(int)(m - 1 - k)];
        }
    }
    return w;
}
```
