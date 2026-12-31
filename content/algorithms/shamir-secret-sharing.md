---
name: シャミアの秘密分散法
category: 数論・暗号
subcategory: 暗号・鍵交換
complexity: 分割・復元とも O(n·k)(分割はn個の共有、復元はk個からのラグランジュ補間 O(k²))
summary: 秘密を n 個の「共有」に分け、そのうち任意の k 個が集まれば復元でき、k−1 個以下からは何も分からないようにする(k,n)しきい値方式。多項式の補間を使う。
---

## 概要

金庫の暗証番号や暗号鍵のバックアップを、1人の担当者に持たせるのは危うい(紛失や悪用で全てが終わる)。かといって全員に同じコピーを渡せば、1人の裏切りで漏れる。「5人のうち3人が揃えば開けられるが、2人では絶対に開けられない」という仕組みが欲しい。

シャミア(Adi Shamir、1979年の論文「How to Share a Secret」)は、**多項式は `k` 個の点で一意に決まる**という中学校の数学で、これを解いた。`k−1` 次の多項式の定数項を秘密にし、その多項式上の `n` 個の点を共有として配る。`k` 個の点が集まれば多項式が復元でき、定数項(`x=0` での値)が取り出せる。`k−1` 個以下では、どんな定数項とも矛盾しない多項式が無数に存在するので、情報理論的に何も分からない。

## 仕組み

大きな素数 `p` を法とする有限体 `GF(p)` の上で計算する。秘密 `s` は `0 ≤ s < p` の整数。

1. **分割**: `k−1` 個の係数 `a₁, ..., a_{k−1}` を `GF(p)` から一様ランダムに選び、`f(x) = s + a₁x + a₂x² + ... + a_{k−1}x^{k−1}` を作る。`x = 1, 2, ..., n` に対する `(x, f(x))` を共有として各人に渡す。`x = 0` は秘密そのものなので使わない
2. **復元**: `k` 個の共有 `(xᵢ, yᵢ)` から、ラグランジュ補間で `f(0)` を求める
   `s = Σᵢ yᵢ · Π_{j≠i} ( xⱼ / (xⱼ − xᵢ) )`(すべて `mod p`)
   除算は、法 `p` の下での逆元(拡張ユークリッドの互除法やフェルマーの小定理)で行う
3. 共有が `k` 個より多くても、どの `k` 個を使っても同じ秘密が得られる

## 特性・トレードオフ

- **情報理論的な安全性**: `k−1` 個以下の共有からは、秘密について何の情報も得られない(計算量の仮定に頼らない)。この性質は、係数が本当に一様ランダムであること(暗号学的乱数)に依存する
- **共有のサイズ**: 1つの共有の大きさは秘密と同じ。秘密が大きいときは、秘密を暗号化する鍵だけを分散するのが一般的
- **共有の追加・無効化**: 新しい共有は、同じ多項式上の別の点を求めれば発行できる(秘密を再構成しなくても、k個が協力すれば可能)。ただし、1つの共有が漏れたときの無効化には、多項式ごと作り直す必要がある
- **不正への耐性は別問題**: 偽の共有を出されると誤った秘密が復元される。共有が正しいことを検証できる拡張(検証可能な秘密分散、Feldman や Pedersen の方式)がある
- **使いどころ**: 暗号鍵の分散保管(複数の管理者の承認で開錠)、ハードウェアセキュリティモジュールの鍵の管理者承認、秘密鍵の復旧、マルチパーティ計算の部品

## 実装例

```python
import secrets

P = 2**61 - 1  # メルセンヌ素数


def split(secret: int, k: int, n: int):
    coeffs = [secret] + [secrets.randbelow(P) for _ in range(k - 1)]

    def f(x):
        return sum(c * pow(x, i, P) for i, c in enumerate(coeffs)) % P

    return [(x, f(x)) for x in range(1, n + 1)]


def recover(shares):
    secret = 0
    for i, (xi, yi) in enumerate(shares):
        num, den = 1, 1
        for j, (xj, _) in enumerate(shares):
            if i != j:
                num = num * (-xj) % P
                den = den * (xi - xj) % P
        secret = (secret + yi * num * pow(den, -1, P)) % P
    return secret


shares = split(123456789, k=3, n=5)
print(recover(shares[:3]) == 123456789)          # True
print(recover([shares[0], shares[2], shares[4]]) == 123456789)  # True(どの3個でもよい)
print(recover(shares[:2]) == 123456789)          # False(2個では復元できない)
```

```typescript
const P = 2n ** 61n - 1n;

const mod = (a: bigint): bigint => ((a % P) + P) % P;

function powMod(base: bigint, exp: bigint): bigint {
  let result = 1n;
  let b = mod(base);
  let e = exp;
  while (e > 0n) {
    if (e & 1n) result = (result * b) % P;
    b = (b * b) % P;
    e >>= 1n;
  }
  return result;
}

function randomBelowP(): bigint {
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  let x = 0n;
  for (const byte of bytes) x = (x << 8n) | BigInt(byte);
  return x % P;
}

function split(secret: bigint, k: number, n: number): [bigint, bigint][] {
  const coeffs = [secret, ...Array.from({ length: k - 1 }, randomBelowP)];
  const f = (x: bigint) =>
    coeffs.reduce((acc, c, i) => mod(acc + c * powMod(x, BigInt(i))), 0n);
  return Array.from({ length: n }, (_, i) => [BigInt(i + 1), f(BigInt(i + 1))]);
}

function recover(shares: [bigint, bigint][]): bigint {
  let secret = 0n;
  shares.forEach(([xi, yi], i) => {
    let num = 1n;
    let den = 1n;
    shares.forEach(([xj], j) => {
      if (i !== j) {
        num = mod(num * -xj);
        den = mod(den * (xi - xj));
      }
    });
    secret = mod(secret + yi * num * powMod(den, P - 2n)); // フェルマーの小定理で逆元
  });
  return secret;
}

const shares = split(123456789n, 3, 5);
console.log(recover(shares.slice(0, 3)) === 123456789n); // true
console.log(recover(shares.slice(0, 2)) === 123456789n); // false
```

```cpp
#include <cstdint>
#include <stdexcept>
#include <utility>
#include <vector>

static const uint64_t P = (1ULL << 61) - 1;  // メルセンヌ素数

// __int128 は GCC / Clang の拡張(g++ か clang++ でビルドする。Visual Studio の cl にはない)
// P未満同士の積は122ビットに収まるので、__int128でそのまま余りを取れる
static uint64_t mul_mod(uint64_t a, uint64_t b) {
    return static_cast<uint64_t>((unsigned __int128)a * b % P);
}

static uint64_t pow_mod(uint64_t base, uint64_t exp) {
    uint64_t result = 1;
    base %= P;
    while (exp > 0) {
        if (exp & 1) result = mul_mod(result, base);
        base = mul_mod(base, base);
        exp >>= 1;
    }
    return result;
}

std::vector<std::pair<uint64_t, uint64_t>> split(uint64_t secret, int k, int n) {
    // 再現性のため固定シードの自前乱数(splitmix64)を使う。
    // 実際に秘密を守る用途では、暗号学的な乱数に置き換えること。
    uint64_t state = 0x9E3779B97F4A7C15ULL;
    auto next_random = [&state]() {
        state += 0x9E3779B97F4A7C15ULL;
        uint64_t z = state;
        z = (z ^ (z >> 30)) * 0xBF58476D1CE4E5B9ULL;
        z = (z ^ (z >> 27)) * 0x94D049BB133111EBULL;
        return z ^ (z >> 31);
    };
    std::vector<uint64_t> coeffs = {secret % P};
    for (int i = 1; i < k; i++) coeffs.push_back(next_random() & P);  // Pは61ビットのマスク

    auto f = [&coeffs](uint64_t x) {
        uint64_t y = 0;
        for (size_t i = 0; i < coeffs.size(); i++) {
            y = (y + mul_mod(coeffs[i], pow_mod(x, i))) % P;
        }
        return y;
    };
    std::vector<std::pair<uint64_t, uint64_t>> shares;
    for (int x = 1; x <= n; x++) shares.push_back({static_cast<uint64_t>(x), f(x)});
    return shares;
}

uint64_t recover(const std::vector<std::pair<uint64_t, uint64_t>>& shares) {
    // ラグランジュ補間で x=0 での値を求める
    uint64_t secret = 0;
    for (size_t i = 0; i < shares.size(); i++) {
        uint64_t xi = shares[i].first % P, yi = shares[i].second % P;
        uint64_t num = 1, den = 1;
        for (size_t j = 0; j < shares.size(); j++) {
            if (i == j) continue;
            uint64_t xj = shares[j].first % P;
            num = mul_mod(num, (P - xj) % P);
            den = mul_mod(den, (xi + P - xj) % P);
        }
        if (den == 0) throw std::invalid_argument("x座標が重複している");
        // Pは素数なので、逆元はフェルマーの小定理で求める
        secret = (secret + mul_mod(yi, mul_mod(num, pow_mod(den, P - 2)))) % P;
    }
    return secret;
}
```

```rust
const P: u64 = (1 << 61) - 1; // メルセンヌ素数

// P未満同士の積は122ビットに収まるので、u128でそのまま余りを取れる
fn mul_mod(a: u64, b: u64) -> u64 {
    ((a as u128 * b as u128) % P as u128) as u64
}

fn pow_mod(base: u64, mut exp: u64) -> u64 {
    let mut result = 1u64;
    let mut base = base % P;
    while exp > 0 {
        if exp & 1 == 1 {
            result = mul_mod(result, base);
        }
        base = mul_mod(base, base);
        exp >>= 1;
    }
    result
}

fn split(secret: u64, k: usize, n: usize) -> Vec<(u64, u64)> {
    // 再現性のため固定シードの自前乱数(splitmix64)を使う。
    // 実際に秘密を守る用途では、暗号学的な乱数に置き換えること。
    let mut state: u64 = 0x9E3779B97F4A7C15;
    let mut next_random = move || {
        state = state.wrapping_add(0x9E3779B97F4A7C15);
        let mut z = state;
        z = (z ^ (z >> 30)).wrapping_mul(0xBF58476D1CE4E5B9);
        z = (z ^ (z >> 27)).wrapping_mul(0x94D049BB133111EB);
        z ^ (z >> 31)
    };
    let mut coeffs = vec![secret % P];
    for _ in 1..k {
        coeffs.push(next_random() & P); // Pは61ビットのマスク
    }

    let f = |x: u64| {
        coeffs
            .iter()
            .enumerate()
            .fold(0u64, |y, (i, &c)| (y + mul_mod(c, pow_mod(x, i as u64))) % P)
    };
    (1..=n as u64).map(|x| (x, f(x))).collect()
}

fn recover(shares: &[(u64, u64)]) -> u64 {
    // ラグランジュ補間で x=0 での値を求める
    let mut secret = 0u64;
    for (i, &(xi, yi)) in shares.iter().enumerate() {
        let (xi, yi) = (xi % P, yi % P);
        let (mut num, mut den) = (1u64, 1u64);
        for (j, &(xj, _)) in shares.iter().enumerate() {
            if i == j {
                continue;
            }
            let xj = xj % P;
            num = mul_mod(num, (P - xj) % P);
            den = mul_mod(den, (xi + P - xj) % P);
        }
        assert!(den != 0, "x座標が重複している");
        // Pは素数なので、逆元はフェルマーの小定理で求める
        secret = (secret + mul_mod(yi, mul_mod(num, pow_mod(den, P - 2)))) % P;
    }
    secret
}
```

```csharp
using System;
using System.Collections.Generic;

private const ulong P = (1UL << 61) - 1;  // メルセンヌ素数

// P未満同士の積は122ビットに収まるので、UInt128でそのまま余りを取れる
static ulong MulMod(ulong a, ulong b) => (ulong)((UInt128)a * b % P);

static ulong PowMod(ulong baseValue, ulong exp)
{
    ulong result = 1;
    baseValue %= P;
    while (exp > 0)
    {
        if ((exp & 1) == 1) result = MulMod(result, baseValue);
        baseValue = MulMod(baseValue, baseValue);
        exp >>= 1;
    }
    return result;
}

static List<(ulong x, ulong y)> Split(ulong secret, int k, int n)
{
    // 再現性のため固定シードの自前乱数(splitmix64)を使う。
    // 実際に秘密を守る用途では、暗号学的な乱数に置き換えること。
    ulong state = 0x9E3779B97F4A7C15UL;
    ulong NextRandom()
    {
        unchecked
        {
            state += 0x9E3779B97F4A7C15UL;
            ulong z = state;
            z = (z ^ (z >> 30)) * 0xBF58476D1CE4E5B9UL;
            z = (z ^ (z >> 27)) * 0x94D049BB133111EBUL;
            return z ^ (z >> 31);
        }
    }
    var coeffs = new List<ulong> { secret % P };
    for (int i = 1; i < k; i++) coeffs.Add(NextRandom() & P);  // Pは61ビットのマスク

    ulong F(ulong x)
    {
        ulong y = 0;
        for (int i = 0; i < coeffs.Count; i++)
            y = (y + MulMod(coeffs[i], PowMod(x, (ulong)i))) % P;
        return y;
    }
    var shares = new List<(ulong, ulong)>();
    for (int x = 1; x <= n; x++) shares.Add(((ulong)x, F((ulong)x)));
    return shares;
}

static ulong Recover(List<(ulong x, ulong y)> shares)
{
    // ラグランジュ補間で x=0 での値を求める
    ulong secret = 0;
    for (int i = 0; i < shares.Count; i++)
    {
        ulong xi = shares[i].x % P, yi = shares[i].y % P;
        ulong num = 1, den = 1;
        for (int j = 0; j < shares.Count; j++)
        {
            if (i == j) continue;
            ulong xj = shares[j].x % P;
            num = MulMod(num, (P - xj) % P);
            den = MulMod(den, (xi + P - xj) % P);
        }
        if (den == 0) throw new ArgumentException("x座標が重複している");
        // Pは素数なので、逆元はフェルマーの小定理で求める
        secret = (secret + MulMod(yi, MulMod(num, PowMod(den, P - 2)))) % P;
    }
    return secret;
}
```
