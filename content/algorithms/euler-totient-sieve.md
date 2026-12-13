---
name: オイラーのトーシェント関数の篩
category: 数論・暗号
subcategory: 合同算術・剰余系
complexity: O(n)
summary: φ(n)(nと互いに素な1〜nの個数)を線形篩で一括計算する。RSA暗号の鍵生成や既約分数の数え上げの前計算に使う。
---

## 概要

オイラーのトーシェント関数 φ(n) は、1 から n のうち n と互いに素な数の個数である。オイラーの定理(gcd(a, n) = 1 のとき a^φ(n) ≡ 1 mod n)を通じて合同算術の中心にあり、RSA暗号では異なる素数 p, q に対する φ(pq) = (p-1)(q-1) が秘密鍵の計算に使われる。1つの n だけなら素因数分解から求められるが、範囲全体で必要になる場面では線形篩で一括計算するのが速い。

## 仕組み

線形篩で i を走査しながら、積 i×p(p は既知の素数)に対する φ を乗法性から決める。

1. i が素数なら φ(i) = i - 1
2. p が i を割り切るなら、互いに素な割合は変わらないので φ(i×p) = φ(i) × p として打ち切る
3. 割り切らないなら φ(i×p) = φ(i) × (p - 1)

## 特性・トレードオフ

- **計算量**: 時間 O(n)、メモリ O(n)
- **使いどころ**: φ の累積和 Σ_{m=1}^{n} φ(m) は「0 < 分子/分母 ≦ 1 で分母が n 以下の既約分数の個数」に一致する(0も含めると1個多い)。互いに素な組の数え上げにも使う
- **単発計算との比較**: 1個だけなら素因数分解して φ(n) = n Π(1 - 1/p) を計算する方が軽い。篩は範囲全体が要るときの道具

## 使うときの注意

- φ(1) = 1 という約束を忘れやすい(1 と互いに素なのは 1 自身)
- RSA のように大きな素数1組だけが相手の場面では、この篩は使わない

## 実装例(φ(0)〜φ(n)を返す(φ(0)=0))

```python
def euler_totient_sieve(n: int) -> list[int]:
    phi = [0] * (n + 1)
    if n >= 1:
        phi[1] = 1
    primes: list[int] = []
    is_composite = [False] * (n + 1)
    for i in range(2, n + 1):
        if not is_composite[i]:
            primes.append(i)
            phi[i] = i - 1
        for p in primes:
            if i * p > n:
                break
            is_composite[i * p] = True
            if i % p == 0:
                phi[i * p] = phi[i] * p  # 割合は変わらない
                break
            phi[i * p] = phi[i] * (p - 1)
    return phi
```

```typescript
function eulerTotientSieve(n: number): number[] {
  const phi = new Array<number>(n + 1).fill(0);
  if (n >= 1) phi[1] = 1;
  const primes: number[] = [];
  const isComposite = new Array<boolean>(n + 1).fill(false);
  for (let i = 2; i <= n; i++) {
    if (!isComposite[i]) {
      primes.push(i);
      phi[i] = i - 1;
    }
    for (const p of primes) {
      if (i * p > n) break;
      isComposite[i * p] = true;
      if (i % p === 0) {
        phi[i * p] = phi[i] * p; // 割合は変わらない
        break;
      }
      phi[i * p] = phi[i] * (p - 1);
    }
  }
  return phi;
}
```

```cpp
#include <vector>

std::vector<int> eulerTotientSieve(int n) {
    std::vector<int> phi(n + 1, 0);
    if (n >= 1) phi[1] = 1;
    std::vector<int> primes;
    std::vector<bool> isComposite(n + 1, false);
    for (int i = 2; i <= n; i++) {
        if (!isComposite[i]) {
            primes.push_back(i);
            phi[i] = i - 1;
        }
        for (int p : primes) {
            if (i * p > n) break;
            isComposite[i * p] = true;
            if (i % p == 0) {
                phi[i * p] = phi[i] * p; // 割合は変わらない
                break;
            }
            phi[i * p] = phi[i] * (p - 1);
        }
    }
    return phi;
}
```

```rust
fn euler_totient_sieve(n: usize) -> Vec<usize> {
    let mut phi = vec![0usize; n + 1];
    if n >= 1 {
        phi[1] = 1;
    }
    let mut primes: Vec<usize> = Vec::new();
    let mut is_composite = vec![false; n + 1];
    for i in 2..=n {
        if !is_composite[i] {
            primes.push(i);
            phi[i] = i - 1;
        }
        for &p in &primes {
            if i * p > n {
                break;
            }
            is_composite[i * p] = true;
            if i % p == 0 {
                phi[i * p] = phi[i] * p; // 割合は変わらない
                break;
            }
            phi[i * p] = phi[i] * (p - 1);
        }
    }
    phi
}
```

```csharp
using System;
using System.Collections.Generic;
using System.Linq;

static int[] EulerTotientSieve(int n)
{
    var phi = new int[n + 1];
    if (n >= 1) phi[1] = 1;
    var primes = new List<int>();
    var isComposite = new bool[n + 1];
    for (int i = 2; i <= n; i++)
    {
        if (!isComposite[i])
        {
            primes.Add(i);
            phi[i] = i - 1;
        }
        foreach (int p in primes)
        {
            if (i * p > n) break;
            isComposite[i * p] = true;
            if (i % p == 0)
            {
                phi[i * p] = phi[i] * p; // 割合は変わらない
                break;
            }
            phi[i * p] = phi[i] * (p - 1);
        }
    }
    return phi;
}
```
