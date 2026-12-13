---
name: sfc64乱数生成法
category: ゲーム/競技プログラミング
subcategory: ゲームバランス・乱数制御
complexity: O(1)(1個の乱数生成あたり)
summary: 64ビット状態3個とカウンタからなる高速な乱数生成器。カウンタにより周期が最低2^64保証され、厳しい統計検定にも通る。
---

## 概要

sfc64 は Chris Doty-Humphrey が PractRand の検定を土台に設計した乱数生成器で、NumPy の Generator の選択肢の1つにもなっている。状態は64ビット3個とカウンタで、加算・シフト・XOR・回転だけの短い更新式で64ビット乱数を出す。カウンタが常に入力に加わるため、周期が最低でも 2^64 あることが保証されるのが設計上の工夫である。

## 仕組み

1. 状態 a, b, c をシードで初期化し、カウンタを 1 とする。最初の12個は捨てる(ウォームアップ)
2. 出力 tmp = a + b + カウンタ(mod 2^64)。カウンタを1増やす
3. a = b ⊕ (b >> 11)、b = c + (c << 3)、c = 回転24(c) + tmp と状態を更新する
4. tmp を乱数として返す

カウンタがあるため、状態 a, b, c が偶然同じ組み合わせに戻っても、カウンタが違えば出力は変わる。これが周期の下限保証につながる。

## 特性・トレードオフ

- **品質**: PractRand などの厳しい検定に通ることが報告されている。周期は最低 2^64、典型的にはそれよりずっと長い
- **速度**: 64ビット演算数回で1個生成でき、状態も小さい
- **弱点**: 暗号用途ではない。予測不能性は保証されないため、それが要る場面では使わない

## 使うときの注意

- シードの与え方(ここでは a = b = c = シード+ウォームアップ12回)は実装ごとに違う。同じシードでも初期化が違えば列は一致しない
- 並列に使う場合は、シードを分けるかジャンプ関数相当の工夫が要る

## 実装例(シードからn個の64ビット乱数を生成する(ウォームアップ12回))

```python
def sfc64_random_generator(seed: int, n: int) -> list[int]:
    mask = 0xFFFFFFFFFFFFFFFF
    a = b = c = seed & mask
    counter = 1

    def next_value() -> int:
        nonlocal a, b, c, counter
        tmp = (a + b + counter) & mask
        counter = (counter + 1) & mask
        a = b ^ (b >> 11)
        b = (c + ((c << 3) & mask)) & mask
        c = ((((c << 24) | (c >> 40)) & mask) + tmp) & mask
        return tmp

    for _ in range(12):  # ウォームアップ
        next_value()
    return [next_value() for _ in range(n)]
```

```typescript
function sfc64RandomGenerator(seed: number, n: number): bigint[] {
  const mask = 0xffffffffffffffffn;
  let a = BigInt(seed) & mask;
  let b = a;
  let c = a;
  let counter = 1n;
  const nextValue = (): bigint => {
    const tmp = (a + b + counter) & mask;
    counter = (counter + 1n) & mask;
    a = b ^ (b >> 11n);
    b = (c + ((c << 3n) & mask)) & mask;
    c = ((((c << 24n) | (c >> 40n)) & mask) + tmp) & mask;
    return tmp;
  };
  for (let i = 0; i < 12; i++) nextValue(); // ウォームアップ
  return Array.from({ length: n }, () => nextValue());
}
```

```cpp
#include <cstdint>
#include <vector>

std::vector<uint64_t> sfc64RandomGenerator(uint64_t seed, int n) {
    uint64_t a = seed, b = seed, c = seed, counter = 1;
    auto nextValue = [&]() {
        uint64_t tmp = a + b + counter;
        counter++;
        a = b ^ (b >> 11);
        b = c + (c << 3);
        c = ((c << 24) | (c >> 40)) + tmp;
        return tmp;
    };
    for (int i = 0; i < 12; i++) nextValue(); // ウォームアップ
    std::vector<uint64_t> out;
    for (int i = 0; i < n; i++) out.push_back(nextValue());
    return out;
}
```

```rust
fn sfc64_random_generator(seed: u64, n: usize) -> Vec<u64> {
    let (mut a, mut b, mut c, mut counter) = (seed, seed, seed, 1u64);
    let mut next_value = || {
        let tmp = a.wrapping_add(b).wrapping_add(counter);
        counter = counter.wrapping_add(1);
        a = b ^ (b >> 11);
        b = c.wrapping_add(c << 3);
        c = c.rotate_left(24).wrapping_add(tmp);
        tmp
    };
    for _ in 0..12 {
        next_value(); // ウォームアップ
    }
    (0..n).map(|_| next_value()).collect()
}
```

```csharp
static ulong[] Sfc64RandomGenerator(ulong seed, int n)
{
    ulong a = seed, b = seed, c = seed, counter = 1;
    ulong NextValue()
    {
        unchecked
        {
            ulong tmp = a + b + counter;
            counter++;
            a = b ^ (b >> 11);
            b = c + (c << 3);
            c = ((c << 24) | (c >> 40)) + tmp;
            return tmp;
        }
    }
    for (int i = 0; i < 12; i++) NextValue(); // ウォームアップ
    var outValues = new ulong[n];
    for (int i = 0; i < n; i++) outValues[i] = NextValue();
    return outValues;
}
```
