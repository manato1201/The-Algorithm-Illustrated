---
name: 線形篩(オイラーの篩)
category: 数論・暗号
subcategory: 素数判定・素因数分解
complexity: O(n)
summary: 各合成数を最小の素因数でちょうど1回だけ消すことで、素数列挙を線形時間にする篩。最小素因数や乗法的関数も同じ走査で求められる。
---

## 概要

エラトステネスの篩では、例えば 60 は 2 の倍数としても 3 の倍数としても 5 の倍数としても消される。この「同じ数を何度も消す」無駄をなくし、各合成数をちょうど1回だけ消すようにしたのが線形篩(オイラーの篩とも呼ばれる)である。消去回数が合成数の個数そのものになるため、全体が O(n) になる。

## 仕組み

1. i = 2, 3, …, n の順に走査する。消されていなければ i は素数として記録する
2. 既知の素数 p を小さい順に試し、積 i×p を消す
3. i が p で割り切れたら、その p で打ち切る

打ち切りが肝心で、これにより積 i×p は「p が最小の素因数である」場合にだけ消される。最小の素因数は1つしかないので、各合成数は1回だけ消える。

## 特性・トレードオフ

- **計算量**: 時間 O(n)、メモリ O(n)。エラトステネスの篩の O(n log log n) より漸近的に速いが、定数倍は大きく、n が小さいうちは差が出にくい
- **拡張性**: 消すときに最小素因数を記録すれば高速な素因数分解ができ、メビウス関数やトーシェント関数のような乗法的関数も同じ走査で一括計算できる
- **メモリ**: 素数リストを保持する分、ビット列だけの篩よりメモリを使う

## 使うときの注意

- 打ち切り条件(i % p == 0 で break)を忘れると、ただの遅い篩になる
- n が非常に大きい場合はメモリO(n)が壁になる。その場合は線形篩ではなく、区間篩(セグメント化したエラトステネスの篩)を使う

## 実装例(n以下の素数を列挙する)

```python
def linear_sieve(n: int) -> list[int]:
    primes: list[int] = []
    is_composite = [False] * (n + 1)
    for i in range(2, n + 1):
        if not is_composite[i]:
            primes.append(i)
        for p in primes:
            if i * p > n:
                break
            is_composite[i * p] = True
            if i % p == 0:
                # p が i の最小素因数。これ以上は別の最小素因数で消える
                break
    return primes
```

```typescript
function linearSieve(n: number): number[] {
  const primes: number[] = [];
  const isComposite = new Array<boolean>(n + 1).fill(false);
  for (let i = 2; i <= n; i++) {
    if (!isComposite[i]) primes.push(i);
    for (const p of primes) {
      if (i * p > n) break;
      isComposite[i * p] = true;
      if (i % p === 0) break; // p が最小素因数。ここで打ち切る
    }
  }
  return primes;
}
```

```cpp
#include <vector>

std::vector<int> linearSieve(int n) {
    std::vector<int> primes;
    std::vector<bool> isComposite(n + 1, false);
    for (int i = 2; i <= n; i++) {
        if (!isComposite[i]) primes.push_back(i);
        for (int p : primes) {
            if (i * p > n) break;
            isComposite[i * p] = true;
            if (i % p == 0) break; // p が最小素因数。ここで打ち切る
        }
    }
    return primes;
}
```

```rust
fn linear_sieve(n: usize) -> Vec<usize> {
    let mut primes: Vec<usize> = Vec::new();
    let mut is_composite = vec![false; n + 1];
    for i in 2..=n {
        if !is_composite[i] {
            primes.push(i);
        }
        for &p in &primes {
            if i * p > n {
                break;
            }
            is_composite[i * p] = true;
            if i % p == 0 {
                break; // p が最小素因数。ここで打ち切る
            }
        }
    }
    primes
}
```

```csharp
using System;
using System.Collections.Generic;
using System.Linq;

static List<int> LinearSieve(int n)
{
    var primes = new List<int>();
    var isComposite = new bool[n + 1];
    for (int i = 2; i <= n; i++)
    {
        if (!isComposite[i]) primes.Add(i);
        foreach (int p in primes)
        {
            if (i * p > n) break;
            isComposite[i * p] = true;
            if (i % p == 0) break; // p が最小素因数。ここで打ち切る
        }
    }
    return primes;
}
```
