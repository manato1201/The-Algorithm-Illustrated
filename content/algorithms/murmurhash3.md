---
name: MurmurHash3
category: 数論・暗号
subcategory: 高速演算
complexity: O(n)(nは入力長。4バイトずつ処理)
summary: 4バイトブロックごとに乗算と回転で混ぜ、最後に雪崩処理をかける非暗号ハッシュ。ハッシュ表や分散システムのキー分散で広く使われた。
---

## 概要

MurmurHash は Austin Appleby が設計した非暗号ハッシュの系列で、MurmurHash3 はその第3版である。FNV のような1バイトずつの処理と違い、4バイト(や8バイト)ずつまとめて混ぜるため長めの入力でも速く、分布の良さでも定評があった。Cassandra のパーティショナ(x64_128版)など分散システムのキー分散に採用されている。ここでは x86_32 版を示す。

## 仕組み

1. 状態 h をシードで初期化する
2. 4バイトブロックごとに、定数 c1 を掛け、15ビット回転し、c2 を掛けてから h に XOR。h は13ビット回転して「×5 + 定数」で更新する
3. 端数のバイトは下位に詰めて同じように混ぜ、最後に長さを XOR する
4. 雪崩処理(fmix32: XORシフトと乗算の繰り返し)で全ビットに変化を広げる

シードを変えると別のハッシュ関数になるため、用途ごとにシードを分ける使い方もできる。

## 特性・トレードオフ

- **品質**: 分布と雪崩性が良く、ハッシュ表の衝突が起きにくい
- **弱点**: 暗号学的ではないため、衝突を意図的に作る攻撃(ハッシュ表への DoS)には弱い。その対策には SipHash のような鍵付きハッシュを使う
- **互換性**: x86_32 / x64_128 / x86_128 の変種があり、値が互いに異なる。名前だけでは一意に決まらない点に注意

## 使うときの注意

- エンディアンに依存する定義のため、他言語・他プラットフォームと値を比べる場合はリトルエンディアン読みであることを確認する

## 実装例(バイト列とシードからMurmurHash3 x86_32を返す)

```python
def murmurhash3_32(data: bytes, seed: int) -> int:
    def rol(v: int, n: int) -> int:
        return ((v << n) | (v >> (32 - n))) & 0xFFFFFFFF

    h = seed & 0xFFFFFFFF
    c1, c2 = 0xCC9E2D51, 0x1B873593
    nblocks = len(data) // 4
    for i in range(nblocks):
        k = int.from_bytes(data[i * 4:i * 4 + 4], "little")
        k = rol((k * c1) & 0xFFFFFFFF, 15)
        k = (k * c2) & 0xFFFFFFFF
        h ^= k
        h = (rol(h, 13) * 5 + 0xE6546B64) & 0xFFFFFFFF
    tail = data[nblocks * 4:]
    if tail:
        k = int.from_bytes(tail, "little")
        k = rol((k * c1) & 0xFFFFFFFF, 15)
        k = (k * c2) & 0xFFFFFFFF
        h ^= k
    h ^= len(data)
    # 雪崩処理(fmix32)
    h ^= h >> 16
    h = (h * 0x85EBCA6B) & 0xFFFFFFFF
    h ^= h >> 13
    h = (h * 0xC2B2AE35) & 0xFFFFFFFF
    h ^= h >> 16
    return h
```

```typescript
function murmurhash3_32(data: number[], seed: number): number {
  const rol = (v: number, n: number): number => ((v << n) | (v >>> (32 - n))) >>> 0;
  let h = seed >>> 0;
  const c1 = 0xcc9e2d51;
  const c2 = 0x1b873593;
  const nblocks = Math.floor(data.length / 4);
  for (let i = 0; i < nblocks; i++) {
    const p = i * 4;
    let k = (data[p] | (data[p + 1] << 8) | (data[p + 2] << 16) | (data[p + 3] << 24)) >>> 0;
    k = Math.imul(rol(Math.imul(k, c1) >>> 0, 15), c2) >>> 0;
    h ^= k;
    h = (Math.imul(rol(h, 13), 5) + 0xe6546b64) >>> 0;
  }
  const tail = data.slice(nblocks * 4);
  if (tail.length > 0) {
    let k = 0;
    tail.forEach((byte, i) => { k |= byte << (8 * i); });
    k = Math.imul(rol(Math.imul(k >>> 0, c1) >>> 0, 15), c2) >>> 0;
    h ^= k;
  }
  h ^= data.length;
  // 雪崩処理(fmix32)
  h ^= h >>> 16;
  h = Math.imul(h, 0x85ebca6b) >>> 0;
  h ^= h >>> 13;
  h = Math.imul(h, 0xc2b2ae35) >>> 0;
  h ^= h >>> 16;
  return h >>> 0;
}
```

```cpp
#include <cstdint>
#include <vector>

uint32_t murmurhash3_32(const std::vector<uint8_t>& data, uint32_t seed) {
    auto rol = [](uint32_t v, int n) { return (v << n) | (v >> (32 - n)); };
    uint32_t h = seed;
    const uint32_t c1 = 0xCC9E2D51, c2 = 0x1B873593;
    size_t nblocks = data.size() / 4;
    for (size_t i = 0; i < nblocks; i++) {
        size_t p = i * 4;
        uint32_t k = data[p] | ((uint32_t)data[p + 1] << 8) |
                     ((uint32_t)data[p + 2] << 16) | ((uint32_t)data[p + 3] << 24);
        k = rol(k * c1, 15) * c2;
        h ^= k;
        h = rol(h, 13) * 5 + 0xE6546B64;
    }
    if (data.size() % 4 != 0) {
        uint32_t k = 0;
        for (size_t i = nblocks * 4; i < data.size(); i++) {
            k |= (uint32_t)data[i] << (8 * (i - nblocks * 4));
        }
        k = rol(k * c1, 15) * c2;
        h ^= k;
    }
    h ^= (uint32_t)data.size();
    // 雪崩処理(fmix32)
    h ^= h >> 16;
    h *= 0x85EBCA6B;
    h ^= h >> 13;
    h *= 0xC2B2AE35;
    h ^= h >> 16;
    return h;
}
```

```rust
fn murmurhash3_32(data: &[u8], seed: u32) -> u32 {
    let mut h = seed;
    let (c1, c2) = (0xCC9E_2D51u32, 0x1B87_3593u32);
    let nblocks = data.len() / 4;
    for i in 0..nblocks {
        let k = u32::from_le_bytes([
            data[i * 4],
            data[i * 4 + 1],
            data[i * 4 + 2],
            data[i * 4 + 3],
        ]);
        let k = k.wrapping_mul(c1).rotate_left(15).wrapping_mul(c2);
        h ^= k;
        h = h.rotate_left(13).wrapping_mul(5).wrapping_add(0xE654_6B64);
    }
    let tail = &data[nblocks * 4..];
    if !tail.is_empty() {
        let mut k = 0u32;
        for (i, &byte) in tail.iter().enumerate() {
            k |= (byte as u32) << (8 * i);
        }
        let k = k.wrapping_mul(c1).rotate_left(15).wrapping_mul(c2);
        h ^= k;
    }
    h ^= data.len() as u32;
    // 雪崩処理(fmix32)
    h ^= h >> 16;
    h = h.wrapping_mul(0x85EB_CA6B);
    h ^= h >> 13;
    h = h.wrapping_mul(0xC2B2_AE35);
    h ^= h >> 16;
    h
}
```

```csharp
static uint Murmurhash3_32(byte[] data, uint seed)
{
    uint Rol(uint v, int n) => (v << n) | (v >> (32 - n));
    uint h = seed;
    const uint c1 = 0xCC9E2D51, c2 = 0x1B873593;
    int nblocks = data.Length / 4;
    for (int i = 0; i < nblocks; i++)
    {
        int p = i * 4;
        uint k = (uint)(data[p] | (data[p + 1] << 8) |
                        (data[p + 2] << 16) | (data[p + 3] << 24));
        k = unchecked(Rol(k * c1, 15) * c2);
        h ^= k;
        h = unchecked(Rol(h, 13) * 5 + 0xE6546B64);
    }
    if (data.Length % 4 != 0)
    {
        uint k = 0;
        for (int i = nblocks * 4; i < data.Length; i++)
            k |= (uint)data[i] << (8 * (i - nblocks * 4));
        k = unchecked(Rol(k * c1, 15) * c2);
        h ^= k;
    }
    h ^= (uint)data.Length;
    // 雪崩処理(fmix32)
    h ^= h >> 16;
    h = unchecked(h * 0x85EBCA6B);
    h ^= h >> 13;
    h = unchecked(h * 0xC2B2AE35);
    h ^= h >> 16;
    return h;
}
```
