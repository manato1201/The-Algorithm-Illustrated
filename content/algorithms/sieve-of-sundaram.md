---
name: スンダラムの篩
category: 数論・暗号
subcategory: 素数判定・素因数分解
complexity: O(n log n)
summary: 奇数だけを対象に、i+j+2ij の形の添字を消すことで素数を列挙する篩。偶数を最初から持たない分、素朴な篩よりメモリが半分で済む。
---

## 概要

エラトステネスの篩は単純だが、偶数を含む全ての数を表に持つ無駄がある。スンダラムの篩は「2以外の偶数は素数でない」という当たり前を最初から織り込み、奇数だけを対象にする。奇数 2k+1 が合成数であることと、k が i+j+2ij(i, j ≥ 1)の形に書けることが同値である、という観察が核で、インドの数学者スンダラム(S. P. Sundaram)が発表した。

## 仕組み

1. n 以下の奇数 2k+1(k = 1, 2, …)を候補とする。k の上限は (n-1)/2
2. i ≥ 1、j ≥ i について k = i+j+2ij が範囲内なら、その k を消す
3. 消えずに残った k について 2k+1 が奇素数。これに 2 を加える

同値性の理由は因数分解 2(i+j+2ij)+1 = (2i+1)(2j+1) で、消される k はちょうど「奇数同士の積」に対応する。つまりこの篩は、奇数の倍数を消すエラトステネスの篩を添字変換したものに他ならない。

## 特性・トレードオフ

- **計算量**: 消去回数はおよそ O(n log n) で、エラトステネスの篩(O(n log log n))より漸近的には遅い
- **メモリ**: 候補が奇数だけなので表は n/2 マス。ビット列にすればさらに 1/8 になる
- **使いどころ**: 実用上の優位はほぼ無く、添字変換の巧妙さを示す題材として知られる。速さが要るなら奇数だけに絞ったエラトステネスの篩や線形篩を使う

## よくある誤解

- 「エラトステネスの篩より速い」わけではない。同じ合成数が複数の (i, j) の組で何度も消されるため、消去回数はむしろ多い

## 実装例(n以下の素数を列挙する)

```python
def sieve_of_sundaram(n: int) -> list[int]:
    if n < 2:
        return []
    k_max = (n - 1) // 2
    removed = [False] * (k_max + 1)
    i = 1
    while i + i + 2 * i * i <= k_max:
        j = i
        while i + j + 2 * i * j <= k_max:
            # 2(i+j+2ij)+1 = (2i+1)(2j+1) は合成数
            removed[i + j + 2 * i * j] = True
            j += 1
        i += 1
    return [2] + [2 * k + 1 for k in range(1, k_max + 1) if not removed[k]]
```

```typescript
function sieveOfSundaram(n: number): number[] {
  if (n < 2) return [];
  const kMax = Math.floor((n - 1) / 2);
  const removed = new Array<boolean>(kMax + 1).fill(false);
  for (let i = 1; i + i + 2 * i * i <= kMax; i++) {
    for (let j = i; i + j + 2 * i * j <= kMax; j++) {
      // 2(i+j+2ij)+1 = (2i+1)(2j+1) は合成数
      removed[i + j + 2 * i * j] = true;
    }
  }
  const primes = [2];
  for (let k = 1; k <= kMax; k++) {
    if (!removed[k]) primes.push(2 * k + 1);
  }
  return primes;
}
```

```cpp
#include <vector>

std::vector<int> sieveOfSundaram(int n) {
    if (n < 2) return {};
    int kMax = (n - 1) / 2;
    std::vector<bool> removed(kMax + 1, false);
    for (int i = 1; i + i + 2 * i * i <= kMax; i++) {
        for (int j = i; i + j + 2 * i * j <= kMax; j++) {
            // 2(i+j+2ij)+1 = (2i+1)(2j+1) は合成数
            removed[i + j + 2 * i * j] = true;
        }
    }
    std::vector<int> primes = {2};
    for (int k = 1; k <= kMax; k++) {
        if (!removed[k]) primes.push_back(2 * k + 1);
    }
    return primes;
}
```

```rust
fn sieve_of_sundaram(n: usize) -> Vec<usize> {
    if n < 2 {
        return Vec::new();
    }
    let k_max = (n - 1) / 2;
    let mut removed = vec![false; k_max + 1];
    let mut i = 1;
    while i + i + 2 * i * i <= k_max {
        let mut j = i;
        while i + j + 2 * i * j <= k_max {
            // 2(i+j+2ij)+1 = (2i+1)(2j+1) は合成数
            removed[i + j + 2 * i * j] = true;
            j += 1;
        }
        i += 1;
    }
    let mut primes = vec![2];
    for k in 1..=k_max {
        if !removed[k] {
            primes.push(2 * k + 1);
        }
    }
    primes
}
```

```csharp
using System;
using System.Collections.Generic;
using System.Linq;

static List<int> SieveOfSundaram(int n)
{
    if (n < 2) return new List<int>();
    int kMax = (n - 1) / 2;
    var removed = new bool[kMax + 1];
    for (int i = 1; i + i + 2 * i * i <= kMax; i++)
    {
        for (int j = i; i + j + 2 * i * j <= kMax; j++)
        {
            // 2(i+j+2ij)+1 = (2i+1)(2j+1) は合成数
            removed[i + j + 2 * i * j] = true;
        }
    }
    var primes = new List<int> { 2 };
    for (int k = 1; k <= kMax; k++)
    {
        if (!removed[k]) primes.Add(2 * k + 1);
    }
    return primes;
}
```
