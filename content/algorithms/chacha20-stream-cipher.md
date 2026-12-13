---
name: ChaCha20ストリーム暗号
category: 数論・暗号
subcategory: 暗号・鍵交換
complexity: O(n)(nは平文長。64バイトブロックごとに固定回数の処理)
summary: 加算・XOR・回転だけのクォーターラウンドを20回回して64バイトの鍵ストリームを作る現代的なストリーム暗号。TLSやWireGuardなどで使われる。
---

## 概要

ChaCha20 は Daniel J. Bernstein が設計したストリーム暗号で、RC4 の後継として TLS 1.3 や WireGuard、SSH などに採用されている。演算は32ビットの加算・XOR・定数回転(ARX)だけで、テーブル参照を使わないため、キャッシュタイミング攻撃にも強い。ここでは核になるブロック関数(鍵・ナンス・カウンタから64バイトの鍵ストリームを作る部分)を示す。

## 仕組み

1. 状態を4×4のワード行列に組む: 定数 "expand 32-byte k"(4ワード)、鍵(8ワード)、カウンタ(1ワード)、ナンス(3ワード)
2. クォーターラウンド(加算→XOR→回転16/12/8/7、を4組)を、列方向と対角方向に交互に適用する。これを10往復で合計20ラウンド
3. 初期状態をワードごとに足し戻し、リトルエンディアンで64バイトに展開する
4. 平文と XOR すれば暗号化。カウンタを増やせば次のブロックが得られる

## 特性・トレードオフ

- **速度**: ソフトウェア実装が高速で、SIMD で複数ブロックやレーンを並行処理できる。AES のハードウェア支援が無い環境でも速い
- **安全性**: 20ラウンド版に実用的な攻撃は知られていない。ラウンド数を減らした ChaCha8/12 もあるが、標準は20
- **注意点**: ナンスとカウンタの組を同じ鍵で再利用すると鍵ストリームが重なり、平文が漏れる。認証は別途 Poly1305 などと組み合わせる(AEAD)

## 使うときの注意

- この記事の実装はブロック関数だけであり、暗号化全体(パディング不要だが、認証タグの検証など)ではない
- 実務では自作せず、検証済みライブラリの ChaCha20-Poly1305 を使う

## 実装例(ブロック関数: 鍵32バイト・ナンス12バイト・カウンタから64バイトを生成)

```python
def chacha20_block(key: bytes, nonce: bytes, counter: int) -> bytes:
    def le(data: bytes, off: int) -> int:
        return int.from_bytes(data[off:off + 4], "little")

    consts = b"expand 32-byte k"
    state = [le(consts, i * 4) for i in range(4)]
    state += [le(key, i * 4) for i in range(8)]
    state += [counter & 0xFFFFFFFF]
    state += [le(nonce, i * 4) for i in range(3)]
    x = state[:]

    def rol(v: int, n: int) -> int:
        return ((v << n) | (v >> (32 - n))) & 0xFFFFFFFF

    def quarter(a: int, b: int, c: int, d: int) -> None:
        x[a] = (x[a] + x[b]) & 0xFFFFFFFF
        x[d] = rol(x[d] ^ x[a], 16)
        x[c] = (x[c] + x[d]) & 0xFFFFFFFF
        x[b] = rol(x[b] ^ x[c], 12)
        x[a] = (x[a] + x[b]) & 0xFFFFFFFF
        x[d] = rol(x[d] ^ x[a], 8)
        x[c] = (x[c] + x[d]) & 0xFFFFFFFF
        x[b] = rol(x[b] ^ x[c], 7)

    for _ in range(10):  # 列と対角で20ラウンド
        quarter(0, 4, 8, 12)
        quarter(1, 5, 9, 13)
        quarter(2, 6, 10, 14)
        quarter(3, 7, 11, 15)
        quarter(0, 5, 10, 15)
        quarter(1, 6, 11, 12)
        quarter(2, 7, 8, 13)
        quarter(3, 4, 9, 14)
    out = bytearray()
    for i in range(16):
        # 初期状態を足し戻す
        out += ((x[i] + state[i]) & 0xFFFFFFFF).to_bytes(4, "little")
    return bytes(out)
```

```typescript
function chacha20Block(key: number[], nonce: number[], counter: number): number[] {
  const le = (data: number[], off: number): number =>
    (data[off] | (data[off + 1] << 8) | (data[off + 2] << 16) | (data[off + 3] << 24)) >>> 0;
  const consts = [..."expand 32-byte k"].map((c) => c.charCodeAt(0));
  const state: number[] = [];
  for (let i = 0; i < 4; i++) state.push(le(consts, i * 4));
  for (let i = 0; i < 8; i++) state.push(le(key, i * 4));
  state.push(counter >>> 0);
  for (let i = 0; i < 3; i++) state.push(le(nonce, i * 4));
  const x = [...state];
  const rol = (v: number, n: number): number => ((v << n) | (v >>> (32 - n))) >>> 0;
  const quarter = (a: number, b: number, c: number, d: number): void => {
    x[a] = (x[a] + x[b]) >>> 0;
    x[d] = rol(x[d] ^ x[a], 16);
    x[c] = (x[c] + x[d]) >>> 0;
    x[b] = rol(x[b] ^ x[c], 12);
    x[a] = (x[a] + x[b]) >>> 0;
    x[d] = rol(x[d] ^ x[a], 8);
    x[c] = (x[c] + x[d]) >>> 0;
    x[b] = rol(x[b] ^ x[c], 7);
  };
  for (let round = 0; round < 10; round++) {
    // 列と対角で20ラウンド
    quarter(0, 4, 8, 12);
    quarter(1, 5, 9, 13);
    quarter(2, 6, 10, 14);
    quarter(3, 7, 11, 15);
    quarter(0, 5, 10, 15);
    quarter(1, 6, 11, 12);
    quarter(2, 7, 8, 13);
    quarter(3, 4, 9, 14);
  }
  const out: number[] = [];
  for (let i = 0; i < 16; i++) {
    const w = (x[i] + state[i]) >>> 0; // 初期状態を足し戻す
    out.push(w & 0xff, (w >>> 8) & 0xff, (w >>> 16) & 0xff, (w >>> 24) & 0xff);
  }
  return out;
}
```

```cpp
#include <array>
#include <cstdint>
#include <vector>

std::array<uint8_t, 64> chacha20Block(
    const std::array<uint8_t, 32>& key,
    const std::array<uint8_t, 12>& nonce, uint32_t counter) {
    auto le = [](const uint8_t* data, int off) {
        return (uint32_t)data[off] | ((uint32_t)data[off + 1] << 8) |
               ((uint32_t)data[off + 2] << 16) | ((uint32_t)data[off + 3] << 24);
    };
    const char* consts = "expand 32-byte k";
    std::array<uint32_t, 16> state{};
    for (int i = 0; i < 4; i++) state[i] = le((const uint8_t*)consts, i * 4);
    for (int i = 0; i < 8; i++) state[4 + i] = le(key.data(), i * 4);
    state[12] = counter;
    for (int i = 0; i < 3; i++) state[13 + i] = le(nonce.data(), i * 4);
    std::array<uint32_t, 16> x = state;
    auto rol = [](uint32_t v, int n) { return (v << n) | (v >> (32 - n)); };
    auto quarter = [&](int a, int b, int c, int d) {
        x[a] += x[b]; x[d] = rol(x[d] ^ x[a], 16);
        x[c] += x[d]; x[b] = rol(x[b] ^ x[c], 12);
        x[a] += x[b]; x[d] = rol(x[d] ^ x[a], 8);
        x[c] += x[d]; x[b] = rol(x[b] ^ x[c], 7);
    };
    for (int round = 0; round < 10; round++) {
        // 列と対角で20ラウンド
        quarter(0, 4, 8, 12); quarter(1, 5, 9, 13);
        quarter(2, 6, 10, 14); quarter(3, 7, 11, 15);
        quarter(0, 5, 10, 15); quarter(1, 6, 11, 12);
        quarter(2, 7, 8, 13); quarter(3, 4, 9, 14);
    }
    std::array<uint8_t, 64> out{};
    for (int i = 0; i < 16; i++) {
        uint32_t w = x[i] + state[i]; // 初期状態を足し戻す
        for (int j = 0; j < 4; j++) out[i * 4 + j] = (uint8_t)(w >> (8 * j));
    }
    return out;
}
```

```rust
fn chacha20_block(key: &[u8; 32], nonce: &[u8; 12], counter: u32) -> [u8; 64] {
    let le = |data: &[u8], off: usize| -> u32 {
        u32::from_le_bytes([data[off], data[off + 1], data[off + 2], data[off + 3]])
    };
    let consts = b"expand 32-byte k";
    let mut state = [0u32; 16];
    for i in 0..4 {
        state[i] = le(consts, i * 4);
    }
    for i in 0..8 {
        state[4 + i] = le(key, i * 4);
    }
    state[12] = counter;
    for i in 0..3 {
        state[13 + i] = le(nonce, i * 4);
    }
    let mut x = state;
    let quarter = |x: &mut [u32; 16], a: usize, b: usize, c: usize, d: usize| {
        x[a] = x[a].wrapping_add(x[b]);
        x[d] = (x[d] ^ x[a]).rotate_left(16);
        x[c] = x[c].wrapping_add(x[d]);
        x[b] = (x[b] ^ x[c]).rotate_left(12);
        x[a] = x[a].wrapping_add(x[b]);
        x[d] = (x[d] ^ x[a]).rotate_left(8);
        x[c] = x[c].wrapping_add(x[d]);
        x[b] = (x[b] ^ x[c]).rotate_left(7);
    };
    for _ in 0..10 {
        // 列と対角で20ラウンド
        quarter(&mut x, 0, 4, 8, 12);
        quarter(&mut x, 1, 5, 9, 13);
        quarter(&mut x, 2, 6, 10, 14);
        quarter(&mut x, 3, 7, 11, 15);
        quarter(&mut x, 0, 5, 10, 15);
        quarter(&mut x, 1, 6, 11, 12);
        quarter(&mut x, 2, 7, 8, 13);
        quarter(&mut x, 3, 4, 9, 14);
    }
    let mut out = [0u8; 64];
    for i in 0..16 {
        // 初期状態を足し戻す
        let w = x[i].wrapping_add(state[i]);
        out[i * 4..i * 4 + 4].copy_from_slice(&w.to_le_bytes());
    }
    out
}
```

```csharp
using System;
using System.Collections.Generic;
using System.Linq;

static byte[] Chacha20Block(byte[] key, byte[] nonce, uint counter)
{
    uint Le(byte[] data, int off) =>
        (uint)(data[off] | (data[off + 1] << 8) |
               (data[off + 2] << 16) | (data[off + 3] << 24));
    var consts = System.Text.Encoding.ASCII.GetBytes("expand 32-byte k");
    var state = new uint[16];
    for (int i = 0; i < 4; i++) state[i] = Le(consts, i * 4);
    for (int i = 0; i < 8; i++) state[4 + i] = Le(key, i * 4);
    state[12] = counter;
    for (int i = 0; i < 3; i++) state[13 + i] = Le(nonce, i * 4);
    var x = (uint[])state.Clone();
    uint Rol(uint v, int n) => (v << n) | (v >> (32 - n));
    void Quarter(int a, int b, int c, int d)
    {
        unchecked
        {
            x[a] += x[b]; x[d] = Rol(x[d] ^ x[a], 16);
            x[c] += x[d]; x[b] = Rol(x[b] ^ x[c], 12);
            x[a] += x[b]; x[d] = Rol(x[d] ^ x[a], 8);
            x[c] += x[d]; x[b] = Rol(x[b] ^ x[c], 7);
        }
    }
    for (int round = 0; round < 10; round++)
    {
        // 列と対角で20ラウンド
        Quarter(0, 4, 8, 12); Quarter(1, 5, 9, 13);
        Quarter(2, 6, 10, 14); Quarter(3, 7, 11, 15);
        Quarter(0, 5, 10, 15); Quarter(1, 6, 11, 12);
        Quarter(2, 7, 8, 13); Quarter(3, 4, 9, 14);
    }
    var outBytes = new byte[64];
    for (int i = 0; i < 16; i++)
    {
        uint w = unchecked(x[i] + state[i]); // 初期状態を足し戻す
        for (int j = 0; j < 4; j++) outBytes[i * 4 + j] = (byte)(w >> (8 * j));
    }
    return outBytes;
}
```
