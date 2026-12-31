---
name: 原始根
category: 数論・暗号
subcategory: 合同算術・剰余系
complexity: O(素因数の数 × log p)
summary: べき乗を続けると、0 以外の余りが全部出てくる数を見つける。
---

## 概要

素数 p の世界には、1 乗、2 乗、…と続けるだけで 1 から p−1 までの全部を回る数が必ずある。それがあると、掛け算を指数の足し算に直せる。鍵交換や、整数だけで行う高速フーリエ変換(NTT)の土台になる。

## 仕組み

1. p−1 を素因数に分ける
2. 候補 g について、どの素因数 q でも g の (p−1)/q 乗が 1 にならないかを調べる
3. 全部通った最小の g が原始根

## 特性・トレードオフ

- **なぜ素因数だけでよいか**: 早く 1 に戻るなら、その周期は p−1 の約数になる
- **原始根の数**: φ(p−1) 個。小さい数の中にたいてい見つかる

## 実装例

`primitiveRoot(41)` の結果は `6`(図と同じ入力)。

```python
def pow_mod(a: int, e: int, p: int) -> int:
    r = 1
    b = a % p
    k = e
    while k > 0:
        if k % 2 == 1:
            r = r * b % p
        b = b * b % p
        k = k // 2
    return r


def primitive_root(p: int) -> int:
    factors: list[int] = []
    rest = p - 1
    d = 2
    while d * d <= rest:
        if rest % d == 0:
            factors.append(d)
        while rest % d == 0:
            rest = rest // d
        d += 1
    if rest > 1:
        factors.append(rest)
    for g in range(2, p):
        ok = True
        for q in factors:
            if pow_mod(g, (p - 1) // q, p) == 1:
                ok = False
        if ok:
            return g
    return 0
```

```typescript
function powMod(a: number, e: number, p: number): number {
  let r = 1;
  let b = a % p;
  let k = e;
  while (k > 0) {
    if (k % 2 === 1) {
      r = r * b % p;
    }
    b = b * b % p;
    k = Math.floor(k / 2);
  }
  return r;
}

function primitiveRoot(p: number): number {
  const factors: number[] = [];
  let rest = p - 1;
  for (let d = 2; d * d <= rest; d++) {
    if (rest % d === 0) {
      factors.push(d);
    }
    while (rest % d === 0) {
      rest = Math.floor(rest / d);
    }
  }
  if (rest > 1) {
    factors.push(rest);
  }
  for (let g = 2; g < p; g++) {
    let ok = true;
    for (const q of factors) {
      if (powMod(g, Math.floor((p - 1) / q), p) === 1) {
        ok = false;
      }
    }
    if (ok) {
      return g;
    }
  }
  return 0;
}
```

```cpp
#include <vector>

int powMod(int a, int e, int p) {
    int r = 1;
    int b = a % p;
    int k = e;
    while (k > 0) {
        if (k % 2 == 1) {
            r = r * b % p;
        }
        b = b * b % p;
        k = k / 2;
    }
    return r;
}

int primitiveRoot(int p) {
    std::vector<int> factors;
    int rest = p - 1;
    for (int d = 2; d * d <= rest; d++) {
        if (rest % d == 0) {
            factors.push_back(d);
        }
        while (rest % d == 0) {
            rest = rest / d;
        }
    }
    if (rest > 1) {
        factors.push_back(rest);
    }
    for (int g = 2; g < p; g++) {
        bool ok = true;
        for (int q : factors) {
            if (powMod(g, (p - 1) / q, p) == 1) {
                ok = false;
            }
        }
        if (ok) {
            return g;
        }
    }
    return 0;
}
```

```rust
fn pow_mod(a: i32, e: i32, p: i32) -> i32 {
    let mut r: i32 = 1;
    let mut b = a % p;
    let mut k = e;
    while k > 0 {
        if k % 2 == 1 {
            r = r * b % p;
        }
        b = b * b % p;
        k = k / 2;
    }
    r
}

fn primitive_root(p: i32) -> i32 {
    let mut factors: Vec<i32> = vec![];
    let mut rest = p - 1;
    let mut d: i32 = 2;
    while d * d <= rest {
        if rest % d == 0 {
            factors.push(d);
        }
        while rest % d == 0 {
            rest = rest / d;
        }
        d += 1;
    }
    if rest > 1 {
        factors.push(rest);
    }
    for g in 2..p {
        let mut ok = true;
        for &q in &factors {
            if pow_mod(g, (p - 1) / q, p) == 1 {
                ok = false;
            }
        }
        if ok {
            return g;
        }
    }
    0
}
```

```csharp
static int PowMod(int a, int e, int p)
{
    int r = 1;
    int b = a % p;
    int k = e;
    while (k > 0)
    {
        if (k % 2 == 1)
        {
            r = r * b % p;
        }
        b = b * b % p;
        k = k / 2;
    }
    return r;
}

static int PrimitiveRoot(int p)
{
    var factors = new List<int>();
    int rest = p - 1;
    for (int d = 2; d * d <= rest; d++)
    {
        if (rest % d == 0)
        {
            factors.Add(d);
        }
        while (rest % d == 0)
        {
            rest = rest / d;
        }
    }
    if (rest > 1)
    {
        factors.Add(rest);
    }
    for (int g = 2; g < p; g++)
    {
        bool ok = true;
        foreach (int q in factors)
        {
            if (PowMod(g, (p - 1) / q, p) == 1)
            {
                ok = false;
            }
        }
        if (ok)
        {
            return g;
        }
    }
    return 0;
}
```
