---
name: Lehmerの素数計数法
category: 数論・暗号
subcategory: 素数判定・素因数分解
complexity: O(x^(2/3))前後、メモリは実装依存
summary: x以下の素数の個数π(x)を、xまで篩わずに数える方法。包除原理の再帰φ(x,a)と補正項の組み合わせで、大きなxでも現実的な時間で数えられる。
---

## 概要

π(x)(x 以下の素数の個数)を知りたいだけなら、素数を列挙する必要はないはずである。素朴な篩で数えると時間もメモリも x に比例してしまうため(区間篩ならメモリは減らせるが時間は x に比例する)、19世紀のマイセル(Meissel)に始まり、レーマー(Lehmer)が改良した「数えるだけ」の方法が発展した。π(10^11) のような値も、この系統の方法で計算されている。

## 仕組み

a = π(x^(1/4))、b = π(√x)、c = π(x^(1/3)) と置く。中心になるのは φ(x, a) で、「x 以下の数のうち、最初の a 個の素数で割り切れないものの個数」を表す。これは包除原理の再帰 φ(v, s) = φ(v, s-1) - φ(v/p_s, s-1)(p_s は s 番目の素数)で数えられる。

1. x^(3/4) 程度まで篩い、小さい π の表と素数リストを作る(この実装の簡易版)
2. φ(x, a) を再帰+メモ化で求める。これには 1 と素数と、大きい素因数だけを持つ合成数が含まれる
3. 補正項 (b+a-2)(b-a+1)/2 を足し、素因数が2個の合成数の分(P2)と3個以上の分(P3)を引く

## 特性・トレードオフ

- **計算量**: 本格実装では O(x^(2/3)) 程度とされる。ただしこの記事の実装は π の表を x^(3/4) まで持つ簡易版で、メモリが先に効くため x は 10^9 程度までが目安
- **正確さ**: 近似ではなく厳密な個数が得られる。素数定理の近似 x/ln x とは役割が違う
- **実装の難しさ**: φ の再帰は素朴に書くと爆発する。小さい s に対する周期表やメモ化などの工夫が要る

## 使うときの注意

- 浮動小数点で求めた x^(1/4) などは、整数に丸めた後に「(r+1)^k ≤ x か」を確かめて補正しないと、境界で1ずれる
- φ の再帰の引数順序と、素数リストの添字(0始まり/1始まり)の取り違えが典型的なバグ

## 実装例(π(x)を数える簡易版(表はx^(3/4)まで))

```python
from functools import lru_cache


def lehmer_prime_counting(x: int) -> int:
    if x < 2:
        return 0
    # πの表は x^(3/4) まで持つ簡易版
    limit = int(x ** 0.75) + 10
    is_composite = [False] * (limit + 1)
    primes: list[int] = []
    for i in range(2, limit + 1):
        if not is_composite[i]:
            primes.append(i)
        for p in primes:
            if i * p > limit:
                break
            is_composite[i * p] = True
            if i % p == 0:
                break
    pi_small = [0] * (limit + 1)
    prime_set = set(primes)
    count = 0
    for i in range(limit + 1):
        if i in prime_set:
            count += 1
        pi_small[i] = count

    def iroot(v: int, k: int) -> int:
        r = round(v ** (1 / k))
        while (r + 1) ** k <= v:
            r += 1
        while r ** k > v:
            r -= 1
        return r

    @lru_cache(maxsize=None)
    def phi(v: int, s: int) -> int:
        # v以下で、最初のs個の素数で割り切れない数の個数
        if s == 0:
            return v
        return phi(v, s - 1) - phi(v // primes[s - 1], s - 1)

    a = pi_small[iroot(x, 4)]
    b = pi_small[iroot(x, 2)]
    c = pi_small[iroot(x, 3)]
    total = phi(x, a) + (b + a - 2) * (b - a + 1) // 2
    for i in range(a, b):
        total -= pi_small[x // primes[i]]
        if i < c:
            bi = pi_small[iroot(x // primes[i], 2)]
            for j in range(i, bi):
                total -= pi_small[x // (primes[i] * primes[j])] - j
    return total
```

```typescript
function lehmerPrimeCounting(x: number): number {
  if (x < 2) return 0;
  // πの表は x^(3/4) まで持つ簡易版
  const limit = Math.floor(Math.pow(x, 0.75)) + 10;
  const isComposite = new Array<boolean>(limit + 1).fill(false);
  const primes: number[] = [];
  for (let i = 2; i <= limit; i++) {
    if (!isComposite[i]) primes.push(i);
    for (const p of primes) {
      if (i * p > limit) break;
      isComposite[i * p] = true;
      if (i % p === 0) break;
    }
  }
  const piSmall = new Array<number>(limit + 1).fill(0);
  const primeSet = new Set(primes);
  let count = 0;
  for (let i = 0; i <= limit; i++) {
    if (primeSet.has(i)) count++;
    piSmall[i] = count;
  }
  const iroot = (v: number, k: number): number => {
    let r = Math.round(Math.pow(v, 1 / k));
    while (Math.pow(r + 1, k) <= v) r++;
    while (Math.pow(r, k) > v) r--;
    return r;
  };
  const memo = new Map<string, number>();
  const phi = (v: number, s: number): number => {
    // v以下で、最初のs個の素数で割り切れない数の個数
    if (s === 0) return v;
    const key = `${v},${s}`;
    const hit = memo.get(key);
    if (hit !== undefined) return hit;
    const res = phi(v, s - 1) - phi(Math.floor(v / primes[s - 1]), s - 1);
    memo.set(key, res);
    return res;
  };
  const a = piSmall[iroot(x, 4)];
  const b = piSmall[iroot(x, 2)];
  const c = piSmall[iroot(x, 3)];
  let total = phi(x, a) + ((b + a - 2) * (b - a + 1)) / 2;
  for (let i = a; i < b; i++) {
    total -= piSmall[Math.floor(x / primes[i])];
    if (i < c) {
      const bi = piSmall[iroot(Math.floor(x / primes[i]), 2)];
      for (let j = i; j < bi; j++) {
        total -= piSmall[Math.floor(x / (primes[i] * primes[j]))] - j;
      }
    }
  }
  return total;
}
```

```cpp
#include <cmath>
#include <functional>
#include <map>
#include <utility>
#include <vector>

// __int128 は GCC / Clang の拡張(g++ か clang++ でビルドする。Visual Studio の cl にはない)
long long lehmerPrimeCounting(long long x) {
    if (x < 2) return 0;
    // πの表は x^(3/4) まで持つ簡易版
    long long limit = (long long)std::pow((double)x, 0.75) + 10;
    std::vector<bool> isComposite(limit + 1, false);
    std::vector<long long> primes;
    for (long long i = 2; i <= limit; i++) {
        if (!isComposite[i]) primes.push_back(i);
        for (long long p : primes) {
            if (i * p > limit) break;
            isComposite[i * p] = true;
            if (i % p == 0) break;
        }
    }
    std::vector<long long> piSmall(limit + 1, 0);
    std::vector<bool> isPrime(limit + 1, false);
    for (long long p : primes) isPrime[p] = true;
    long long count = 0;
    for (long long i = 0; i <= limit; i++) {
        if (isPrime[i]) count++;
        piSmall[i] = count;
    }
    auto powInt = [](long long r, int k) {
        __int128 v = 1;
        for (int i = 0; i < k; i++) v *= r;
        return v;
    };
    auto iroot = [&](long long v, int k) {
        long long r = llround(std::pow((double)v, 1.0 / k));
        while (powInt(r + 1, k) <= v) r++;
        while (powInt(r, k) > v) r--;
        return r;
    };
    std::map<std::pair<long long, int>, long long> memo;
    // v以下で、最初のs個の素数で割り切れない数の個数
    std::function<long long(long long, int)> phi =
        [&](long long v, int s) -> long long {
        if (s == 0) return v;
        auto key = std::make_pair(v, s);
        auto it = memo.find(key);
        if (it != memo.end()) return it->second;
        long long res = phi(v, s - 1) - phi(v / primes[s - 1], s - 1);
        memo[key] = res;
        return res;
    };
    long long a = piSmall[iroot(x, 4)];
    long long b = piSmall[iroot(x, 2)];
    long long c = piSmall[iroot(x, 3)];
    long long total = phi(x, (int)a) + (b + a - 2) * (b - a + 1) / 2;
    for (long long i = a; i < b; i++) {
        total -= piSmall[x / primes[i]];
        if (i < c) {
            long long bi = piSmall[iroot(x / primes[i], 2)];
            for (long long j = i; j < bi; j++) {
                total -= piSmall[x / (primes[i] * primes[j])] - j;
            }
        }
    }
    return total;
}
```

```rust
use std::collections::HashMap;

fn lehmer_prime_counting(x: i64) -> i64 {
    if x < 2 {
        return 0;
    }
    // πの表は x^(3/4) まで持つ簡易版
    let limit = ((x as f64).powf(0.75) as i64 + 10) as usize;
    let mut is_composite = vec![false; limit + 1];
    let mut primes: Vec<i64> = Vec::new();
    for i in 2..=limit {
        if !is_composite[i] {
            primes.push(i as i64);
        }
        for &p in &primes {
            if i * p as usize > limit {
                break;
            }
            is_composite[i * p as usize] = true;
            if i % p as usize == 0 {
                break;
            }
        }
    }
    let mut pi_small = vec![0i64; limit + 1];
    let mut is_prime = vec![false; limit + 1];
    for &p in &primes {
        is_prime[p as usize] = true;
    }
    let mut count = 0i64;
    for i in 0..=limit {
        if is_prime[i] {
            count += 1;
        }
        pi_small[i] = count;
    }
    let iroot = |v: i64, k: u32| -> i64 {
        let mut r = (v as f64).powf(1.0 / k as f64).round() as i64;
        while (r as i128 + 1).pow(k) <= v as i128 {
            r += 1;
        }
        while (r as i128).pow(k) > v as i128 {
            r -= 1;
        }
        r
    };
    fn phi(
        v: i64,
        s: usize,
        primes: &[i64],
        memo: &mut HashMap<(i64, usize), i64>,
    ) -> i64 {
        // v以下で、最初のs個の素数で割り切れない数の個数
        if s == 0 {
            return v;
        }
        if let Some(&hit) = memo.get(&(v, s)) {
            return hit;
        }
        let res = phi(v, s - 1, primes, memo)
            - phi(v / primes[s - 1], s - 1, primes, memo);
        memo.insert((v, s), res);
        res
    }
    let a = pi_small[iroot(x, 4) as usize];
    let b = pi_small[iroot(x, 2) as usize];
    let c = pi_small[iroot(x, 3) as usize];
    let mut memo = HashMap::new();
    let mut total = phi(x, a as usize, &primes, &mut memo)
        + (b + a - 2) * (b - a + 1) / 2;
    for i in a..b {
        total -= pi_small[(x / primes[i as usize]) as usize];
        if i < c {
            let bi = pi_small[iroot(x / primes[i as usize], 2) as usize];
            for j in i..bi {
                total -= pi_small
                    [(x / (primes[i as usize] * primes[j as usize])) as usize]
                    - j;
            }
        }
    }
    total
}
```

```csharp
using System;
using System.Collections.Generic;
using System.Linq;

static long LehmerPrimeCounting(long x)
{
    if (x < 2) return 0;
    // πの表は x^(3/4) まで持つ簡易版
    long limit = (long)Math.Pow(x, 0.75) + 10;
    var isComposite = new bool[limit + 1];
    var primes = new List<long>();
    for (long i = 2; i <= limit; i++)
    {
        if (!isComposite[i]) primes.Add(i);
        foreach (long p in primes)
        {
            if (i * p > limit) break;
            isComposite[i * p] = true;
            if (i % p == 0) break;
        }
    }
    var piSmall = new long[limit + 1];
    var isPrime = new bool[limit + 1];
    foreach (long p in primes) isPrime[p] = true;
    long count = 0;
    for (long i = 0; i <= limit; i++)
    {
        if (isPrime[i]) count++;
        piSmall[i] = count;
    }
    long PowInt(long r, int k)
    {
        long v = 1;
        for (int i = 0; i < k; i++) v *= r;
        return v;
    }
    long Iroot(long v, int k)
    {
        long r = (long)Math.Round(Math.Pow(v, 1.0 / k));
        while (PowInt(r + 1, k) <= v) r++;
        while (PowInt(r, k) > v) r--;
        return r;
    }
    var memo = new Dictionary<(long, int), long>();
    long Phi(long v, int s)
    {
        // v以下で、最初のs個の素数で割り切れない数の個数
        if (s == 0) return v;
        if (memo.TryGetValue((v, s), out long hit)) return hit;
        long res = Phi(v, s - 1) - Phi(v / primes[s - 1], s - 1);
        memo[(v, s)] = res;
        return res;
    }
    long a = piSmall[Iroot(x, 4)];
    long b = piSmall[Iroot(x, 2)];
    long c = piSmall[Iroot(x, 3)];
    long total = Phi(x, (int)a) + (b + a - 2) * (b - a + 1) / 2;
    for (long i = a; i < b; i++)
    {
        total -= piSmall[x / primes[(int)i]];
        if (i < c)
        {
            long bi = piSmall[Iroot(x / primes[(int)i], 2)];
            for (long j = i; j < bi; j++)
            {
                total -= piSmall[x / (primes[(int)i] * primes[(int)j])] - j;
            }
        }
    }
    return total;
}
```
