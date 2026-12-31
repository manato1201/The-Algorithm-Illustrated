---
name: ウィーナーの攻撃(短すぎる秘密の鍵)
category: 数論・暗号
subcategory: 暗号・鍵交換
complexity: O(log n)
summary: RSA の秘密の鍵が小さすぎると、公開された 2 つの数の割り算を連分数にするだけで、鍵が見つかってしまう。
---

## 概要

復号を速くするために、秘密の鍵を小さくしたくなる。1990 年、ウィーナーは、鍵が n の 4 乗根の 3 分の 1 より小さいと、公開の数 e ÷ n が「k ÷ d」にとても近くなり、連分数の途中の分数に必ず現れることを示した。速さのための手抜きが、どれほど危ないかを教える有名な例。

## 仕組み

1. e ÷ n を連分数に開く
2. 途中で出てくる分数 k/d を、順に試す
3. (e × d − 1) ÷ k が割り切れるか調べる
4. そこから p + q を出し、2 次方程式で p と q が整数になれば当たり

## 特性・トレードオフ

- **防ぎ方**: 秘密の鍵を、十分に大きくする
- **いまの RSA**: 計算を分ける別の方法で、安全に速くしている

## 実装例

`wiener(774943,2004767)` の結果は `31`(図と同じ入力)。

```python
import math

def wiener(e: int, n: int) -> int:
    a = e
    b = n
    h0 = 0
    h1 = 1
    k0 = 1
    k1 = 0
    while b > 0:
        q = a // b
        t = a - q * b
        h = q * h1 + h0
        k = q * k1 + k0
        a = b
        b = t
        h0 = h1
        h1 = h
        k0 = k1
        k1 = k
        found = False
        if h > 0 and (e * k - 1) % h == 0:
            phi = (e * k - 1) // h
            s = n - phi + 1
            dd = s * s - 4 * n
            if dd >= 0:
                r = math.floor(math.sqrt(dd) + 0.5)
                if r * r == dd and (s + r) % 2 == 0:
                    found = True
        if found:
            return k
    return -1
```

```typescript
function wiener(e: number, n: number): number {
  let a = e;
  let b = n;
  let h0 = 0;
  let h1 = 1;
  let k0 = 1;
  let k1 = 0;
  while (b > 0) {
    const q = Math.floor(a / b);
    const t = a - q * b;
    const h = q * h1 + h0;
    const k = q * k1 + k0;
    a = b;
    b = t;
    h0 = h1;
    h1 = h;
    k0 = k1;
    k1 = k;
    let found = false;
    if (h > 0 && (e * k - 1) % h === 0) {
      const phi = Math.floor((e * k - 1) / h);
      const s = n - phi + 1;
      const dd = s * s - 4 * n;
      if (dd >= 0) {
        const r = Math.floor(Math.sqrt(dd) + 0.5);
        if (r * r === dd && (s + r) % 2 === 0) {
          found = true;
        }
      }
    }
    if (found) {
      return k;
    }
  }
  return -1;
}
```

```cpp
#include <cmath>

long long wiener(long long e, long long n) {
    long long a = e;
    long long b = n;
    long long h0 = 0;
    long long h1 = 1;
    long long k0 = 1;
    long long k1 = 0;
    while (b > 0) {
        long long q = a / b;
        long long t = a - q * b;
        long long h = q * h1 + h0;
        long long k = q * k1 + k0;
        a = b;
        b = t;
        h0 = h1;
        h1 = h;
        k0 = k1;
        k1 = k;
        bool found = false;
        if (h > 0 && (e * k - 1) % h == 0) {
            long long phi = (e * k - 1) / h;
            long long s = n - phi + 1;
            long long dd = s * s - 4 * n;
            if (dd >= 0) {
                long long r = (long long)std::floor(std::sqrt(dd) + 0.5);
                if (r * r == dd && (s + r) % 2 == 0) {
                    found = true;
                }
            }
        }
        if (found) {
            return k;
        }
    }
    return -1;
}
```

```rust
fn wiener(e: i64, n: i64) -> i64 {
    let mut a = e;
    let mut b = n;
    let mut h0: i64 = 0;
    let mut h1: i64 = 1;
    let mut k0: i64 = 1;
    let mut k1: i64 = 0;
    while b > 0 {
        let q = a / b;
        let t = a - q * b;
        let h = q * h1 + h0;
        let k = q * k1 + k0;
        a = b;
        b = t;
        h0 = h1;
        h1 = h;
        k0 = k1;
        k1 = k;
        let mut found = false;
        if h > 0 && (e * k - 1) % h == 0 {
            let phi = (e * k - 1) / h;
            let s = n - phi + 1;
            let dd = s * s - 4 * n;
            if dd >= 0 {
                let r = ((dd as f64).sqrt() + 0.5).floor() as i64;
                if r * r == dd && (s + r) % 2 == 0 {
                    found = true;
                }
            }
        }
        if found {
            return k;
        }
    }
    -1
}
```

```csharp
static long Wiener(long e, long n)
{
    long a = e;
    long b = n;
    long h0 = 0;
    long h1 = 1;
    long k0 = 1;
    long k1 = 0;
    while (b > 0)
    {
        long q = a / b;
        long t = a - q * b;
        long h = q * h1 + h0;
        long k = q * k1 + k0;
        a = b;
        b = t;
        h0 = h1;
        h1 = h;
        k0 = k1;
        k1 = k;
        bool found = false;
        if (h > 0 && (e * k - 1) % h == 0)
        {
            long phi = (e * k - 1) / h;
            long s = n - phi + 1;
            long dd = s * s - 4 * n;
            if (dd >= 0)
            {
                long r = (long)Math.Floor(Math.Sqrt(dd) + 0.5);
                if (r * r == dd && (s + r) % 2 == 0)
                {
                    found = true;
                }
            }
        }
        if (found)
        {
            return k;
        }
    }
    return -1;
}
```
