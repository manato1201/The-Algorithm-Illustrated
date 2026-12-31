---
name: 対称な乱数でぶれを減らす
category: 最適化・確率的手法
subcategory: 進化的・確率的手法
complexity: O(回数)
summary: 乱数 u を使ったら、反対側の 1 − u も必ず使う。片方が大きすぎれば、もう片方は小さすぎるので、ぶれが打ち消し合う。
---

## 概要

くじで平均を見積もると、正しい値に近づくのがとても遅い。ぶれを半分にするのに、4 倍の回数が要る。1956 年、ハマースレーとモートンは、わざと反対の結果になる組を作れば、同じ回数でもずっと正確になることを示した。新しい計算を足さずに、使い回すだけなのがよい。

## 仕組み

1. 乱数 u を 1 つ引く
2. f(u) と f(1 − u) の平均を、1 つの標本とする
3. それを平均する

## 特性・トレードオフ

- **効く条件**: u が増えると f も増える(または減る)とき
- **効かないとき**: 山が真ん中にある形では、逆に悪くなることもある

## 実装例

`antithetic(48,7)` の結果は `1.7159`(図と同じ入力)。

```python
import math

def antithetic(pairs: int, seed: int) -> float:
    s = seed
    a = 0.0
    b = 0.0
    for t in range(1, pairs + 1):
        s = s * 16807 % 2147483647
        u = s / 2147483647
        s = s * 16807 % 2147483647
        w = s / 2147483647
        a += (math.exp(u) + math.exp(1 - u)) / 2
        b += (math.exp(u) + math.exp(w)) / 2
    return a / pairs
```

```typescript
function antithetic(pairs: number, seed: number): number {
  let s = seed;
  let a = 0.0;
  let b = 0.0;
  for (let t = 1; t <= pairs; t++) {
    s = (s * 16807) % 2147483647;
    const u = s / 2147483647;
    s = (s * 16807) % 2147483647;
    const w = s / 2147483647;
    a += (Math.exp(u) + Math.exp(1 - u)) / 2;
    b += (Math.exp(u) + Math.exp(w)) / 2;
  }
  return a / pairs;
}
```

```cpp
#include <cmath>

double antithetic(long long pairs, long long seed) {
    long long s = seed;
    double a = 0.0;
    double b = 0.0;
    for (long long t = 1; t <= pairs; t++) {
        s = s * 16807 % 2147483647;
        double u = s / 2147483647.0;
        s = s * 16807 % 2147483647;
        double w = s / 2147483647.0;
        a += (std::exp(u) + std::exp(1 - u)) / 2;
        b += (std::exp(u) + std::exp(w)) / 2;
    }
    return a / pairs;
}
```

```rust
fn antithetic(pairs: i64, seed: i64) -> f64 {
    let mut s = seed;
    let mut a: f64 = 0.0;
    let mut b: f64 = 0.0;
    for t in 1..=pairs {
        s = s * 16807 % 2147483647;
        let u = s as f64 / 2147483647.0;
        s = s * 16807 % 2147483647;
        let w = s as f64 / 2147483647.0;
        a += (u.exp() + (1.0 - u).exp()) / 2.0;
        b += (u.exp() + w.exp()) / 2.0;
    }
    a / pairs as f64
}
```

```csharp
static double Antithetic(long pairs, long seed)
{
    long s = seed;
    double a = 0.0;
    double b = 0.0;
    for (long t = 1; t <= pairs; t++)
    {
        s = s * 16807 % 2147483647;
        double u = s / 2147483647.0;
        s = s * 16807 % 2147483647;
        double w = s / 2147483647.0;
        a += (Math.Exp(u) + Math.Exp(1 - u)) / 2;
        b += (Math.Exp(u) + Math.Exp(w)) / 2;
    }
    return a / pairs;
}
```
