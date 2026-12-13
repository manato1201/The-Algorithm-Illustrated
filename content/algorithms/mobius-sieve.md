---
name: メビウス関数の篩
category: 数論・暗号
subcategory: 素数判定・素因数分解
complexity: O(n)
summary: μ(n)(平方因子を持てば0、異なる素数k個の積なら(-1)^k)を線形篩で一括計算する。メビウスの反転公式や平方因子を持たない数の数え上げに使う。
---

## 概要

メビウス関数 μ(n) は、n が平方因子(素数の2乗で割り切れること)を持てば 0、異なる素数 k 個の積なら (-1)^k、μ(1) = 1 と定義される。見た目は地味だが、「約数の和」を反転させるメビウスの反転公式の要であり、互いに素な組の数え上げや、平方因子を持たない数の個数の計算に現れる。1つずつ素因数分解して求めるのは無駄が多く、線形篩の走査に乗せて一括計算するのが定石である。

## 仕組み

線形篩で i を走査しながら、積 i×p(p は既知の素数)に対する μ を先に決める。

1. i が素数なら μ(i) = -1
2. p が i を割り切るなら、i×p は p の平方を含むので μ(i×p) = 0 として打ち切る
3. 割り切らないなら、素因数が1個増えるので μ(i×p) = -μ(i)

## 特性・トレードオフ

- **計算量**: 時間 O(n)、メモリ O(n)。μ の値は -1/0/1 の3値しかない
- **不変条件**: Σ_{d|n} μ(d) は n = 1 のとき1、それ以外0。これが反転公式の源泉で、検算にも使える
- **使いどころ**: 前計算として μ の表を持っておくと、互いに素な組の数や、既約分数の個数などが和の形で書ける

## よくある誤解

- μ(n) = 0 は「素因数が多い」からではなく、同じ素数が2回以上現れる場合に限る。例えば μ(2×3×5×7) = 1 で、0 ではない

## 実装例(μ(0)〜μ(n)を返す(μ(0)=0))

```python
def mobius_sieve(n: int) -> list[int]:
    mu = [0] * (n + 1)
    if n >= 1:
        mu[1] = 1
    primes: list[int] = []
    is_composite = [False] * (n + 1)
    for i in range(2, n + 1):
        if not is_composite[i]:
            primes.append(i)
            mu[i] = -1
        for p in primes:
            if i * p > n:
                break
            is_composite[i * p] = True
            if i % p == 0:
                mu[i * p] = 0  # pの平方を含む
                break
            mu[i * p] = -mu[i]  # 素因数が1個増える
    return mu
```

```typescript
function mobiusSieve(n: number): number[] {
  const mu = new Array<number>(n + 1).fill(0);
  if (n >= 1) mu[1] = 1;
  const primes: number[] = [];
  const isComposite = new Array<boolean>(n + 1).fill(false);
  for (let i = 2; i <= n; i++) {
    if (!isComposite[i]) {
      primes.push(i);
      mu[i] = -1;
    }
    for (const p of primes) {
      if (i * p > n) break;
      isComposite[i * p] = true;
      if (i % p === 0) {
        mu[i * p] = 0; // pの平方を含む
        break;
      }
      mu[i * p] = -mu[i]; // 素因数が1個増える
    }
  }
  return mu;
}
```

```cpp
#include <vector>

std::vector<int> mobiusSieve(int n) {
    std::vector<int> mu(n + 1, 0);
    if (n >= 1) mu[1] = 1;
    std::vector<int> primes;
    std::vector<bool> isComposite(n + 1, false);
    for (int i = 2; i <= n; i++) {
        if (!isComposite[i]) {
            primes.push_back(i);
            mu[i] = -1;
        }
        for (int p : primes) {
            if (i * p > n) break;
            isComposite[i * p] = true;
            if (i % p == 0) {
                mu[i * p] = 0; // pの平方を含む
                break;
            }
            mu[i * p] = -mu[i]; // 素因数が1個増える
        }
    }
    return mu;
}
```

```rust
fn mobius_sieve(n: usize) -> Vec<i32> {
    let mut mu = vec![0i32; n + 1];
    if n >= 1 {
        mu[1] = 1;
    }
    let mut primes: Vec<usize> = Vec::new();
    let mut is_composite = vec![false; n + 1];
    for i in 2..=n {
        if !is_composite[i] {
            primes.push(i);
            mu[i] = -1;
        }
        for &p in &primes {
            if i * p > n {
                break;
            }
            is_composite[i * p] = true;
            if i % p == 0 {
                mu[i * p] = 0; // pの平方を含む
                break;
            }
            mu[i * p] = -mu[i]; // 素因数が1個増える
        }
    }
    mu
}
```

```csharp
using System;
using System.Collections.Generic;
using System.Linq;

static int[] MobiusSieve(int n)
{
    var mu = new int[n + 1];
    if (n >= 1) mu[1] = 1;
    var primes = new List<int>();
    var isComposite = new bool[n + 1];
    for (int i = 2; i <= n; i++)
    {
        if (!isComposite[i])
        {
            primes.Add(i);
            mu[i] = -1;
        }
        foreach (int p in primes)
        {
            if (i * p > n) break;
            isComposite[i * p] = true;
            if (i % p == 0)
            {
                mu[i * p] = 0; // pの平方を含む
                break;
            }
            mu[i * p] = -mu[i]; // 素因数が1個増える
        }
    }
    return mu;
}
```
