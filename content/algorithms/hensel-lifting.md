---
name: ヘンゼルの補題
category: 数論・暗号
subcategory: 合同算術・剰余系
complexity: O(桁数)
summary: 余りの世界の解を、p、p²、p³…と桁を増やしながら正確にしていく。
---

## 概要

方程式の解をまず p で割った余りの中で見つけ、そこから 1 桁ずつ精度を上げる。やっていることはニュートン法と同じで、「小数の桁」の代わりに「p 進数の桁」が増えていく。多項式の因数分解でも使われる。

## 仕組み

1. f(x) が p で割り切れる x を見つける
2. f(x) の余りを f'(x) の逆数で割り、x を直す
3. 法を p 倍にして繰り返す

## 特性・トレードオフ

- **条件**: f'(x) が p で割り切れないこと
- **速さ**: 1 回で桁を倍にする形もある
- **例**: x² = 2 の解を 7 進数で求めると、√2 の 7 進展開になる

## 実装例

`henselSqrt(2,7,6)` の結果は `[3,1,2,6,1,2]`(図と同じ入力)。

```python
def hensel_sqrt(a: int, p: int, steps: int) -> list[int]:
    x = 1
    while (x * x - a) % p != 0:
        x += 1
    # 2x の逆数(p で割った余りの世界)
    inv = 1
    while 2 * x * inv % p != 1:
        inv += 1
    digit = [x]
    m = p
    for k in range(1, steps):
        err = (x * x - a) // m
        d = -err * inv % p
        x += d * m
        m *= p
        digit.append(d)
    return digit
```

```typescript
function henselSqrt(a: number, p: number, steps: number): number[] {
  let x = 1;
  while ((x * x - a) % p !== 0) {
    x++;
  }
  // 2x の逆数(p で割った余りの世界)
  let inv = 1;
  while (2 * x * inv % p !== 1) {
    inv++;
  }
  const digit: number[] = [x];
  let m = p;
  for (let k = 1; k < steps; k++) {
    const err = Math.floor((x * x - a) / m);
    const d = ((-err * inv % p) + p) % p;
    x += d * m;
    m *= p;
    digit.push(d);
  }
  return digit;
}
```

```cpp
#include <vector>

std::vector<long long> henselSqrt(long long a, long long p, long long steps) {
    long long x = 1;
    while ((x * x - a) % p != 0) {
        x++;
    }
    // 2x の逆数(p で割った余りの世界)
    long long inv = 1;
    while (2 * x * inv % p != 1) {
        inv++;
    }
    std::vector<long long> digit = {x};
    long long m = p;
    for (long long k = 1; k < steps; k++) {
        long long err = (x * x - a) / m;
        long long d = (-err * inv % p + p) % p;
        x += d * m;
        m *= p;
        digit.push_back(d);
    }
    return digit;
}
```

```rust
fn hensel_sqrt(a: i64, p: i64, steps: i64) -> Vec<i64> {
    let mut x: i64 = 1;
    while (x * x - a) % p != 0 {
        x += 1;
    }
    // 2x の逆数(p で割った余りの世界)
    let mut inv: i64 = 1;
    while 2 * x * inv % p != 1 {
        inv += 1;
    }
    let mut digit = vec![x];
    let mut m = p;
    for k in 1..steps {
        let err = (x * x - a) / m;
        let d = (-err * inv).rem_euclid(p);
        x += d * m;
        m *= p;
        digit.push(d);
    }
    digit
}
```

```csharp
static List<long> HenselSqrt(long a, long p, long steps)
{
    long x = 1;
    while ((x * x - a) % p != 0)
    {
        x++;
    }
    // 2x の逆数(p で割った余りの世界)
    long inv = 1;
    while (2 * x * inv % p != 1)
    {
        inv++;
    }
    var digit = new List<long> { x };
    long m = p;
    for (long k = 1; k < steps; k++)
    {
        long err = (x * x - a) / m;
        long d = (-err * inv % p + p) % p;
        x += d * m;
        m *= p;
        digit.Add(d);
    }
    return digit;
}
```
