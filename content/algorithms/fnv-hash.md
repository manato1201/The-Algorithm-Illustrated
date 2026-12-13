---
name: FNVハッシュ(FNV-1a)
category: 数論・暗号
subcategory: 高速演算
complexity: O(n)(nは入力長)
summary: XORしてから素数を掛けるだけの非暗号ハッシュ。実装が数行で済み、ハッシュ表のキーなど日常的な用途で広く使われる。
---

## 概要

FNV ハッシュは Fowler、Noll、Vo の3人が設計した非暗号ハッシュで、「XOR して素数を掛ける」だけの単純さが特徴である。ハッシュ表のキー、チェックサム、指紋など、暗号学的な強さが要らない場面で広く使われている。ここでは64ビット版の FNV-1a を示す。

## 仕組み

1. 状態をオフセット基底 0xcbf29ce484222325 で初期化する
2. 各バイトについて、状態にバイトを XOR し、FNV 素数 0x100000001b3 を掛ける(64ビットで切り捨て)
3. 最終状態がハッシュ値

先に掛けてから XOR する版が FNV-1、XOR してから掛ける版が FNV-1a で、一般に 1a の方が分布が良いとされる。素数の乗算が、下位ビットの変化を上位ビットへ拡散させる役割を持つ(逆に上位から下位へは拡散しないため、下位ビットだけを使うと偏りやすい)。

## 特性・トレードオフ

- **単純さ**: 数行で実装でき、テーブルも要らない。短い入力では特に手軽
- **弱点**: 雪崩性(入力1ビットの変化が全ビットに広がる性質)は弱く、似た入力では似た値が出やすい。ハッシュ表の攻撃対策にもならない
- **速度**: 1バイトずつの処理のため、長い入力では MurmurHash3 や xxHash のようなブロック処理型に劣る

## 使うときの注意

- 32ビット版と64ビット版で定数が違う。互換性が要る場合はビット幅と 1/1a の別を明記する
- 暗号用途・改ざん検出には使わない

## 実装例(バイト列のFNV-1a 64ビットを返す)

```python
def fnv1a_64(data: bytes) -> int:
    h = 0xCBF29CE484222325  # オフセット基底
    for byte in data:
        h ^= byte
        h = (h * 0x100000001B3) & 0xFFFFFFFFFFFFFFFF  # FNV素数を掛ける
    return h
```

```typescript
function fnv1a64(data: number[]): bigint {
  let h = 0xcbf29ce484222325n; // オフセット基底
  for (const byte of data) {
    h ^= BigInt(byte);
    h = (h * 0x100000001b3n) & 0xffffffffffffffffn; // FNV素数を掛ける
  }
  return h;
}
```

```cpp
#include <cstdint>
#include <vector>

uint64_t fnv1a64(const std::vector<uint8_t>& data) {
    uint64_t h = 0xCBF29CE484222325ULL; // オフセット基底
    for (uint8_t byte : data) {
        h ^= byte;
        h *= 0x100000001B3ULL; // FNV素数を掛ける(自然に64ビットで溢れる)
    }
    return h;
}
```

```rust
fn fnv1a_64(data: &[u8]) -> u64 {
    let mut h: u64 = 0xCBF2_9CE4_8422_2325; // オフセット基底
    for &byte in data {
        h ^= byte as u64;
        h = h.wrapping_mul(0x0000_0100_0000_01B3); // FNV素数を掛ける
    }
    h
}
```

```csharp
static ulong Fnv1a64(byte[] data)
{
    ulong h = 0xCBF29CE484222325UL; // オフセット基底
    foreach (byte b in data)
    {
        h ^= b;
        h = unchecked(h * 0x100000001B3UL); // FNV素数を掛ける
    }
    return h;
}
```
