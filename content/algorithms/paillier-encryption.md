---
name: ペイエ暗号
category: 数論・暗号
subcategory: 暗号・鍵交換
complexity: O(log n)
summary: 暗号のまま掛け算すると、中身が足し算される公開鍵暗号。
---

## 概要

投票の集計をしたいが、1 票ごとの中身は誰にも見せたくない。1999 年のこの暗号は、暗号文どうしを掛けてから開くと、中身の合計だけが出てくる。中身を見ずに計算する「準同型暗号」の代表。

## 仕組み

1. 素数 p, q から n を作り、g = n + 1 とする
2. 暗号文は gᵐ × rⁿ を n² で割った余り(r は乱数)
3. 暗号文どうしを掛けると、中身の m が足される
4. 秘密の値 λ を使って開く

## 特性・トレードオフ

- **できる計算**: 足し算と、決まった数を掛けること
- **乱数 r の役目**: 同じ中身でも、違う暗号文になる
- **使いどころ**: 電子投票、合計だけを知りたい集計

## 実装例

`paillierSum(5,7,[3,8,6],[2,3,4])` の結果は `17`(図と同じ入力)。

```python
def pow_mod(a: int, e: int, n: int) -> int:
    r = 1
    b = a % n
    k = e
    while k > 0:
        if k % 2 == 1:
            r = r * b % n
        b = b * b % n
        k = k // 2
    return r


def paillier_sum(p: int, q: int, votes: list[int], noise: list[int]) -> int:
    n = p * q
    nn = n * n
    lam = (p - 1) * (q - 1)
    all = 1
    for i in range(len(votes)):
        c = pow_mod(n + 1, votes[i], nn) * pow_mod(noise[i], n, nn) % nn
        all = all * c % nn
    # L(x) = (x - 1) / n。λ の逆数を掛けて中身を取り出す
    v = (pow_mod(all, lam, nn) - 1) // n
    inv = 1
    while inv * lam % n != 1:
        inv += 1
    total = v * inv % n
    return total
```

```typescript
function powMod(a: number, e: number, n: number): number {
  let r = 1;
  let b = a % n;
  let k = e;
  while (k > 0) {
    if (k % 2 === 1) {
      r = r * b % n;
    }
    b = b * b % n;
    k = Math.floor(k / 2);
  }
  return r;
}

function paillierSum(p: number, q: number, votes: number[], noise: number[]): number {
  const n = p * q;
  const nn = n * n;
  const lam = (p - 1) * (q - 1);
  let all = 1;
  for (let i = 0; i < votes.length; i++) {
    const c = powMod(n + 1, votes[i], nn) * powMod(noise[i], n, nn) % nn;
    all = all * c % nn;
  }
  // L(x) = (x - 1) / n。λ の逆数を掛けて中身を取り出す
  const v = Math.floor((powMod(all, lam, nn) - 1) / n);
  let inv = 1;
  while (inv * lam % n !== 1) {
    inv++;
  }
  const total = v * inv % n;
  return total;
}
```

```cpp
#include <vector>

long long powMod(long long a, long long e, long long n) {
    long long r = 1;
    long long b = a % n;
    long long k = e;
    while (k > 0) {
        if (k % 2 == 1) {
            r = r * b % n;
        }
        b = b * b % n;
        k = k / 2;
    }
    return r;
}

long long paillierSum(long long p, long long q, const std::vector<long long>& votes, const std::vector<long long>& noise) {
    long long n = p * q;
    long long nn = n * n;
    long long lam = (p - 1) * (q - 1);
    long long all = 1;
    for (long long i = 0; i < (long long)votes.size(); i++) {
        long long c = powMod(n + 1, votes[i], nn) * powMod(noise[i], n, nn) % nn;
        all = all * c % nn;
    }
    // L(x) = (x - 1) / n。λ の逆数を掛けて中身を取り出す
    long long v = (powMod(all, lam, nn) - 1) / n;
    long long inv = 1;
    while (inv * lam % n != 1) {
        inv++;
    }
    long long total = v * inv % n;
    return total;
}
```

```rust
fn pow_mod(a: i64, e: i64, n: i64) -> i64 {
    let mut r: i64 = 1;
    let mut b = a % n;
    let mut k = e;
    while k > 0 {
        if k % 2 == 1 {
            r = r * b % n;
        }
        b = b * b % n;
        k = k / 2;
    }
    r
}

fn paillier_sum(p: i64, q: i64, votes: &[i64], noise: &[i64]) -> i64 {
    let n = p * q;
    let nn = n * n;
    let lam = (p - 1) * (q - 1);
    let mut all: i64 = 1;
    for i in 0..votes.len() as i64 {
        let c = pow_mod(n + 1, votes[i as usize], nn) * pow_mod(noise[i as usize], n, nn) % nn;
        all = all * c % nn;
    }
    // L(x) = (x - 1) / n。λ の逆数を掛けて中身を取り出す
    let v = (pow_mod(all, lam, nn) - 1) / n;
    let mut inv: i64 = 1;
    while inv * lam % n != 1 {
        inv += 1;
    }
    let total = v * inv % n;
    total
}
```

```csharp
static long PowMod(long a, long e, long n)
{
    long r = 1;
    long b = a % n;
    long k = e;
    while (k > 0)
    {
        if (k % 2 == 1)
        {
            r = r * b % n;
        }
        b = b * b % n;
        k = k / 2;
    }
    return r;
}

static long PaillierSum(long p, long q, List<long> votes, List<long> noise)
{
    long n = p * q;
    long nn = n * n;
    long lam = (p - 1) * (q - 1);
    long all = 1;
    for (long i = 0; i < votes.Count; i++)
    {
        long c = PowMod(n + 1, votes[(int)i], nn) * PowMod(noise[(int)i], n, nn) % nn;
        all = all * c % nn;
    }
    // L(x) = (x - 1) / n。λ の逆数を掛けて中身を取り出す
    long v = (PowMod(all, lam, nn) - 1) / n;
    long inv = 1;
    while (inv * lam % n != 1)
    {
        inv++;
    }
    long total = v * inv % n;
    return total;
}
```
