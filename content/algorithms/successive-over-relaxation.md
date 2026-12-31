---
name: SOR 法
category: 数値計算
subcategory: 線形代数計算
complexity: "1 回が O(n²)"
summary: ガウス・ザイデル法の直す量を少し大きめにして、早く答えに着く。
---

## 概要

くり返しの方法では、毎回同じ向きに少しずつ直すことが多い。それなら、初めから少し行きすぎるくらい直せばよい。1950 年にヤングが、どのくらい行きすぎるのがいちばんよいかを理論で示し、回数が何分の 1 にも減った。

## 仕組み

1. ガウス・ザイデル法で、次の値を計算する
2. いまの値からの変化を ω 倍して動かす
3. ω は 1 と 2 の間。変化が小さくなるまでくり返す

## 特性・トレードオフ

- **ω = 1**: ただのガウス・ザイデル法
- **ω ≧ 2**: 発散する

## 実装例

`sor(10,1.6,24)` の結果は `[0,1.1113,2.2223,3.3334,4.4445,5.5556,6.6667,7.7778,8.8889,10]`(図と同じ入力)。

```python
def sor(n: int, omega: float, rounds: int) -> list[float]:
    # 両端の温度が 0 と 10 に決まった棒。中は両どなりの平均になる
    x = [0.0] * n
    x[n - 1] = 10.0
    for t in range(rounds):
        for i in range(1, n - 1):
            want = (x[i - 1] + x[i + 1]) / 2
            x[i] += omega * (want - x[i])
    return x
```

```typescript
function sor(n: number, omega: number, rounds: number): number[] {
  // 両端の温度が 0 と 10 に決まった棒。中は両どなりの平均になる
  const x: number[] = Array<number>(n).fill(0.0);
  x[n - 1] = 10.0;
  for (let t = 0; t < rounds; t++) {
    for (let i = 1; i < n - 1; i++) {
      const want = (x[i - 1] + x[i + 1]) / 2;
      x[i] += omega * (want - x[i]);
    }
  }
  return x;
}
```

```cpp
#include <vector>

std::vector<double> sor(int n, double omega, int rounds) {
    // 両端の温度が 0 と 10 に決まった棒。中は両どなりの平均になる
    std::vector<double> x(n, 0.0);
    x[n - 1] = 10.0;
    for (int t = 0; t < rounds; t++) {
        for (int i = 1; i < n - 1; i++) {
            double want = (x[i - 1] + x[i + 1]) / 2;
            x[i] += omega * (want - x[i]);
        }
    }
    return x;
}
```

```rust
fn sor(n: i32, omega: f64, rounds: i32) -> Vec<f64> {
    // 両端の温度が 0 と 10 に決まった棒。中は両どなりの平均になる
    let mut x = vec![0.0_f64; n as usize];
    x[(n - 1) as usize] = 10.0;
    for t in 0..rounds {
        for i in 1..n - 1 {
            let want = (x[(i - 1) as usize] + x[(i + 1) as usize]) / 2.0;
            x[i as usize] += omega * (want - x[i as usize]);
        }
    }
    x
}
```

```csharp
static List<double> Sor(int n, double omega, int rounds)
{
    // 両端の温度が 0 と 10 に決まった棒。中は両どなりの平均になる
    List<double> x = Enumerable.Repeat(0.0, n).ToList();
    x[n - 1] = 10.0;
    for (int t = 0; t < rounds; t++)
    {
        for (int i = 1; i < n - 1; i++)
        {
            double want = (x[i - 1] + x[i + 1]) / 2;
            x[i] += omega * (want - x[i]);
        }
    }
    return x;
}
```
