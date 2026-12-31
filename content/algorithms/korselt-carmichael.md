---
name: カーマイケル数の判定
category: 数論・暗号
subcategory: 素数判定・素因数分解
complexity: O(√n)
summary: フェルマーの判定を必ずすり抜ける合成数を、コルセルトの条件で見つける。
---

## 概要

561 は合成数なのに、互いに素などんな底でもフェルマーの判定に通ってしまう。1899 年にコルセルトが、そうなる条件を「同じ素因数が 2 つなく、どの素因数 p でも p−1 が n−1 を割り切る」と示した。

## 仕組み

1. n を素因数に分ける
2. 同じ素因数が 2 回出たら、違う
3. どの素因数 p でも、n−1 が p−1 で割り切れるかを調べる

## 特性・トレードオフ

- **小さい順**: 561, 1105, 1729, 2465, …
- **数**: 無限にある(1994 年に証明された)
- **教訓**: フェルマーの判定だけでは、素数と言い切れない

## 実装例

`isCarmichael(1729)` の結果は `true`(図と同じ入力)。

```python
def is_carmichael(n: int) -> bool:
    primes: list[int] = []
    rest = n
    d = 2
    while d * d <= rest:
        if rest % d != 0:
            d += 1
            continue
        rest = rest // d
        primes.append(d)
        if rest % d == 0:
            return False
        d += 1
    if len(primes) == 0:
        return False
    primes.append(rest)
    for i in range(len(primes)):
        ok = (n - 1) % (primes[i] - 1) == 0
        if not ok:
            return False
    return True
```

```typescript
function isCarmichael(n: number): boolean {
  const primes: number[] = [];
  let rest = n;
  for (let d = 2; d * d <= rest; d++) {
    if (rest % d !== 0) {
      continue;
    }
    rest = Math.floor(rest / d);
    primes.push(d);
    if (rest % d === 0) {
      return false;
    }
  }
  if (primes.length === 0) {
    return false;
  }
  primes.push(rest);
  for (let i = 0; i < primes.length; i++) {
    const ok = (n - 1) % (primes[i] - 1) === 0;
    if (!ok) {
      return false;
    }
  }
  return true;
}
```

```cpp
#include <vector>

bool isCarmichael(int n) {
    std::vector<int> primes;
    int rest = n;
    for (int d = 2; d * d <= rest; d++) {
        if (rest % d != 0) {
            continue;
        }
        rest = rest / d;
        primes.push_back(d);
        if (rest % d == 0) {
            return false;
        }
    }
    if ((int)primes.size() == 0) {
        return false;
    }
    primes.push_back(rest);
    for (int i = 0; i < (int)primes.size(); i++) {
        bool ok = (n - 1) % (primes[i] - 1) == 0;
        if (!ok) {
            return false;
        }
    }
    return true;
}
```

```rust
fn is_carmichael(n: i32) -> bool {
    let mut primes: Vec<i32> = vec![];
    let mut rest = n;
    let mut d: i32 = 2;
    while d * d <= rest {
        if rest % d != 0 {
            d += 1;
            continue;
        }
        rest = rest / d;
        primes.push(d);
        if rest % d == 0 {
            return false;
        }
        d += 1;
    }
    if primes.len() as i32 == 0 {
        return false;
    }
    primes.push(rest);
    for i in 0..primes.len() as i32 {
        let ok = (n - 1) % (primes[i as usize] - 1) == 0;
        if !ok {
            return false;
        }
    }
    true
}
```

```csharp
static bool IsCarmichael(int n)
{
    var primes = new List<int>();
    int rest = n;
    for (int d = 2; d * d <= rest; d++)
    {
        if (rest % d != 0)
        {
            continue;
        }
        rest = rest / d;
        primes.Add(d);
        if (rest % d == 0)
        {
            return false;
        }
    }
    if (primes.Count == 0)
    {
        return false;
    }
    primes.Add(rest);
    for (int i = 0; i < primes.Count; i++)
    {
        bool ok = (n - 1) % (primes[i] - 1) == 0;
        if (!ok)
        {
            return false;
        }
    }
    return true;
}
```
