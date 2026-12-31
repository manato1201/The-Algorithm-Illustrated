---
name: カーマイケル関数
category: 数論・暗号
subcategory: 合同算術・剰余系
complexity: O(√n)
summary: 互いに素などんな数でも 1 に戻る、最小の指数を求める。
---

## 概要

オイラーの定理は「φ(n) 乗すると 1 に戻る」と言うが、もっと小さい指数で足りることが多い。素因数のべきごとの周期を求め、最小公倍数を取れば、必要な最小の指数になる。RSA の秘密鍵は、いまはこちらで計算するのが標準。

## 仕組み

1. n を素数のべきに分ける
2. 奇素数の pᵉ は (p−1)pᵉ⁻¹、2 のべきは 8 以上なら φ の半分
3. 全部の最小公倍数を取る

## 特性・トレードオフ

- **オイラー関数との関係**: λ(n) は φ(n) の約数
- **2 のべきだけ違う理由**: 8 以上では、原始根がないから
- **応用**: 循環小数の長さ、周期の見積もり

## 実装例

`carmichael(5040)` の結果は `12`(図と同じ入力)。

```python
def gcd(a: int, b: int) -> int:
    return a if b == 0 else gcd(b, a % b)


def carmichael(n: int) -> int:
    rest = n
    out = 1
    p = 2
    while p <= rest:
        if rest % p != 0:
            p += 1
            continue
        e = 0
        period = p - 1
        while rest % p == 0:
            rest = rest // p
            if e > 0:
                period *= p
            e += 1
        if p == 2 and e >= 3:
            period = period // 2
        out = out // gcd(out, period) * period
        p += 1
    return out
```

```typescript
function gcd(a: number, b: number): number {
  return b === 0 ? a : gcd(b, a % b);
}

function carmichael(n: number): number {
  let rest = n;
  let out = 1;
  for (let p = 2; p <= rest; p++) {
    if (rest % p !== 0) {
      continue;
    }
    let e = 0;
    let period = p - 1;
    while (rest % p === 0) {
      rest = Math.floor(rest / p);
      if (e > 0) {
        period *= p;
      }
      e++;
    }
    if (p === 2 && e >= 3) {
      period = Math.floor(period / 2);
    }
    out = Math.floor(out / gcd(out, period)) * period;
  }
  return out;
}
```

```cpp
int gcd(int a, int b) {
    return b == 0 ? a : gcd(b, a % b);
}

int carmichael(int n) {
    int rest = n;
    int out = 1;
    for (int p = 2; p <= rest; p++) {
        if (rest % p != 0) {
            continue;
        }
        int e = 0;
        int period = p - 1;
        while (rest % p == 0) {
            rest = rest / p;
            if (e > 0) {
                period *= p;
            }
            e++;
        }
        if (p == 2 && e >= 3) {
            period = period / 2;
        }
        out = out / gcd(out, period) * period;
    }
    return out;
}
```

```rust
fn gcd(a: i32, b: i32) -> i32 {
    if b == 0 { a } else { gcd(b, a % b) }
}

fn carmichael(n: i32) -> i32 {
    let mut rest = n;
    let mut out: i32 = 1;
    let mut p: i32 = 2;
    while p <= rest {
        if rest % p != 0 {
            p += 1;
            continue;
        }
        let mut e: i32 = 0;
        let mut period = p - 1;
        while rest % p == 0 {
            rest = rest / p;
            if e > 0 {
                period *= p;
            }
            e += 1;
        }
        if p == 2 && e >= 3 {
            period = period / 2;
        }
        out = out / gcd(out, period) * period;
        p += 1;
    }
    out
}
```

```csharp
static int Gcd(int a, int b)
{
    return b == 0 ? a : Gcd(b, a % b);
}

static int Carmichael(int n)
{
    int rest = n;
    int @out = 1;
    for (int p = 2; p <= rest; p++)
    {
        if (rest % p != 0)
        {
            continue;
        }
        int e = 0;
        int period = p - 1;
        while (rest % p == 0)
        {
            rest = rest / p;
            if (e > 0)
            {
                period *= p;
            }
            e++;
        }
        if (p == 2 && e >= 3)
        {
            period = period / 2;
        }
        @out = @out / Gcd(@out, period) * period;
    }
    return @out;
}
```
