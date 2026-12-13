---
name: SipHash
category: 数論・暗号
subcategory: 暗号・鍵交換
complexity: O(n)(nは入力長。8バイトごとに2ラウンド)
summary: 鍵付きハッシュ。鍵を知らない攻撃者が衝突を事前に作りにくいため、ハッシュ表へのDoS攻撃対策として言語処理系やカーネルで使われる。
---

## 概要

ハッシュ表は、衝突するキーを大量に送り込まれると性能が崩壊する(Hash DoS)。対策として、ハッシュ関数に秘密の鍵を混ぜ、攻撃者が衝突するキーを事前に作れないようにするのが鍵付きハッシュである。SipHash は Jean-Philippe Aumasson と Daniel J. Bernstein が 2012 年に設計し、Python や Rust の標準ハッシュ(こちらはラウンドを減らしたSipHash-1-3)、Linux カーネルなどで採用された。短い入力でも高速なことが特徴である。ここでは標準の SipHash-2-4(圧縮2ラウンド、仕上げ4ラウンド)を示す。

## 仕組み

1. 64ビット状態 v0〜v3 を、定数("somepseu" などの ASCII 由来)に128ビット鍵を XOR して初期化する
2. 入力を8バイトずつ読み、v3 に XOR → SipRound を2回 → v0 に XOR、を繰り返す
3. 最後のブロックは上位バイトに長さの下位8ビット(長さ mod 256)を詰める
4. v2 に 0xff を XOR して SipRound を4回回し、v0⊕v1⊕v2⊕v3 を出力する

SipRound は加算・回転・XOR(ARX)だけで構成され、ChaCha と同じ設計思想である。

## 特性・トレードオフ

- **安全性**: 鍵なしでは出力が予測しにくく、衝突の事前計算も困難になる。ただし MAC(メッセージ認証)として使うには出力長や鍵管理の検討が別途要る
- **速度**: 短いキー(文字列など)でも初期化が軽く、ハッシュ表用途に適する
- **バリエーション**: ラウンド数を減らした SipHash-1-3 なども使われる。値が変わるため、版の明記が要る

## 使うときの注意

- 鍵はプロセスごとにランダムに生成し、外部に漏らさない。鍵が固定だと攻撃対策にならない
- ハッシュ値を永続化する用途(ファイル形式など)では、鍵が変わると値が変わる点に注意する

## 実装例(鍵16バイトとデータからSipHash-2-4を返す)

```python
def siphash(key: bytes, data: bytes) -> int:
    mask = 0xFFFFFFFFFFFFFFFF

    def rol(v: int, n: int) -> int:
        return ((v << n) | (v >> (64 - n))) & mask

    k0 = int.from_bytes(key[0:8], "little")
    k1 = int.from_bytes(key[8:16], "little")
    v0 = 0x736F6D6570736575 ^ k0
    v1 = 0x646F72616E646F6D ^ k1
    v2 = 0x6C7967656E657261 ^ k0
    v3 = 0x7465646279746573 ^ k1

    def sip_round() -> None:
        nonlocal v0, v1, v2, v3
        v0 = (v0 + v1) & mask
        v1 = rol(v1, 13) ^ v0
        v0 = rol(v0, 32)
        v2 = (v2 + v3) & mask
        v3 = rol(v3, 16) ^ v2
        v0 = (v0 + v3) & mask
        v3 = rol(v3, 21) ^ v0
        v2 = (v2 + v1) & mask
        v1 = rol(v1, 17) ^ v2
        v2 = rol(v2, 32)

    n = len(data)
    i = 0
    while i + 8 <= n:
        m = int.from_bytes(data[i:i + 8], "little")
        v3 ^= m
        sip_round()
        sip_round()
        v0 ^= m
        i += 8
    last = (n & 0xFF) << 56
    for j in range(i, n):
        last |= data[j] << ((j - i) * 8)
    v3 ^= last
    sip_round()
    sip_round()
    v0 ^= last
    v2 ^= 0xFF
    for _ in range(4):
        sip_round()
    return v0 ^ v1 ^ v2 ^ v3
```

```typescript
function siphash(key: number[], data: number[]): bigint {
  const mask = 0xffffffffffffffffn;
  const rol = (v: bigint, n: bigint): bigint => ((v << n) | (v >> (64n - n))) & mask;
  const le64 = (bytes: number[], off: number): bigint => {
    let v = 0n;
    for (let i = 7; i >= 0; i--) v = (v << 8n) | BigInt(bytes[off + i]);
    return v;
  };
  const k0 = le64(key, 0);
  const k1 = le64(key, 8);
  let v0 = 0x736f6d6570736575n ^ k0;
  let v1 = 0x646f72616e646f6dn ^ k1;
  let v2 = 0x6c7967656e657261n ^ k0;
  let v3 = 0x7465646279746573n ^ k1;
  const sipRound = (): void => {
    v0 = (v0 + v1) & mask;
    v1 = rol(v1, 13n) ^ v0;
    v0 = rol(v0, 32n);
    v2 = (v2 + v3) & mask;
    v3 = rol(v3, 16n) ^ v2;
    v0 = (v0 + v3) & mask;
    v3 = rol(v3, 21n) ^ v0;
    v2 = (v2 + v1) & mask;
    v1 = rol(v1, 17n) ^ v2;
    v2 = rol(v2, 32n);
  };
  const n = data.length;
  let i = 0;
  while (i + 8 <= n) {
    const m = le64(data, i);
    v3 ^= m;
    sipRound();
    sipRound();
    v0 ^= m;
    i += 8;
  }
  let last = BigInt(n & 0xff) << 56n;
  for (let j = i; j < n; j++) last |= BigInt(data[j]) << BigInt((j - i) * 8);
  v3 ^= last;
  sipRound();
  sipRound();
  v0 ^= last;
  v2 ^= 0xffn;
  for (let r = 0; r < 4; r++) sipRound();
  return v0 ^ v1 ^ v2 ^ v3;
}
```

```cpp
#include <array>
#include <cstdint>
#include <vector>

uint64_t siphash(const std::array<uint8_t, 16>& key,
                 const std::vector<uint8_t>& data) {
    auto rol = [](uint64_t v, int n) { return (v << n) | (v >> (64 - n)); };
    auto le64 = [](const uint8_t* bytes) {
        uint64_t v = 0;
        for (int i = 7; i >= 0; i--) v = (v << 8) | bytes[i];
        return v;
    };
    uint64_t k0 = le64(key.data());
    uint64_t k1 = le64(key.data() + 8);
    uint64_t v0 = 0x736F6D6570736575ULL ^ k0;
    uint64_t v1 = 0x646F72616E646F6DULL ^ k1;
    uint64_t v2 = 0x6C7967656E657261ULL ^ k0;
    uint64_t v3 = 0x7465646279746573ULL ^ k1;
    auto sipRound = [&]() {
        v0 += v1; v1 = rol(v1, 13) ^ v0; v0 = rol(v0, 32);
        v2 += v3; v3 = rol(v3, 16) ^ v2;
        v0 += v3; v3 = rol(v3, 21) ^ v0;
        v2 += v1; v1 = rol(v1, 17) ^ v2; v2 = rol(v2, 32);
    };
    size_t n = data.size(), i = 0;
    while (i + 8 <= n) {
        uint64_t m = le64(data.data() + i);
        v3 ^= m;
        sipRound();
        sipRound();
        v0 ^= m;
        i += 8;
    }
    uint64_t last = (uint64_t)(n & 0xFF) << 56;
    for (size_t j = i; j < n; j++) last |= (uint64_t)data[j] << ((j - i) * 8);
    v3 ^= last;
    sipRound();
    sipRound();
    v0 ^= last;
    v2 ^= 0xFF;
    for (int r = 0; r < 4; r++) sipRound();
    return v0 ^ v1 ^ v2 ^ v3;
}
```

```rust
fn siphash(key: &[u8; 16], data: &[u8]) -> u64 {
    let k0 = u64::from_le_bytes(key[0..8].try_into().unwrap());
    let k1 = u64::from_le_bytes(key[8..16].try_into().unwrap());
    let mut v0 = 0x736F_6D65_7073_6575 ^ k0;
    let mut v1 = 0x646F_7261_6E64_6F6D ^ k1;
    let mut v2 = 0x6C79_6765_6E65_7261 ^ k0;
    let mut v3 = 0x7465_6462_7974_6573 ^ k1;
    macro_rules! sip_round {
        () => {
            v0 = v0.wrapping_add(v1);
            v1 = v1.rotate_left(13) ^ v0;
            v0 = v0.rotate_left(32);
            v2 = v2.wrapping_add(v3);
            v3 = v3.rotate_left(16) ^ v2;
            v0 = v0.wrapping_add(v3);
            v3 = v3.rotate_left(21) ^ v0;
            v2 = v2.wrapping_add(v1);
            v1 = v1.rotate_left(17) ^ v2;
            v2 = v2.rotate_left(32);
        };
    }
    let n = data.len();
    let mut i = 0;
    while i + 8 <= n {
        let m = u64::from_le_bytes(data[i..i + 8].try_into().unwrap());
        v3 ^= m;
        sip_round!();
        sip_round!();
        v0 ^= m;
        i += 8;
    }
    let mut last = ((n & 0xFF) as u64) << 56;
    for j in i..n {
        last |= (data[j] as u64) << ((j - i) * 8);
    }
    v3 ^= last;
    sip_round!();
    sip_round!();
    v0 ^= last;
    v2 ^= 0xFF;
    for _ in 0..4 {
        sip_round!();
    }
    v0 ^ v1 ^ v2 ^ v3
}
```

```csharp
static ulong Siphash(byte[] key, byte[] data)
{
    ulong Rol(ulong v, int n) => (v << n) | (v >> (64 - n));
    ulong Le64(byte[] bytes, int off)
    {
        ulong v = 0;
        for (int i = 7; i >= 0; i--) v = (v << 8) | bytes[off + i];
        return v;
    }
    ulong k0 = Le64(key, 0);
    ulong k1 = Le64(key, 8);
    ulong v0 = 0x736F6D6570736575UL ^ k0;
    ulong v1 = 0x646F72616E646F6DUL ^ k1;
    ulong v2 = 0x6C7967656E657261UL ^ k0;
    ulong v3 = 0x7465646279746573UL ^ k1;
    void SipRound()
    {
        unchecked
        {
            v0 += v1; v1 = Rol(v1, 13) ^ v0; v0 = Rol(v0, 32);
            v2 += v3; v3 = Rol(v3, 16) ^ v2;
            v0 += v3; v3 = Rol(v3, 21) ^ v0;
            v2 += v1; v1 = Rol(v1, 17) ^ v2; v2 = Rol(v2, 32);
        }
    }
    int n = data.Length, i = 0;
    while (i + 8 <= n)
    {
        ulong m = Le64(data, i);
        v3 ^= m;
        SipRound();
        SipRound();
        v0 ^= m;
        i += 8;
    }
    ulong last = (ulong)(n & 0xFF) << 56;
    for (int j = i; j < n; j++) last |= (ulong)data[j] << ((j - i) * 8);
    v3 ^= last;
    SipRound();
    SipRound();
    v0 ^= last;
    v2 ^= 0xFF;
    for (int r = 0; r < 4; r++) SipRound();
    return v0 ^ v1 ^ v2 ^ v3;
}
```
