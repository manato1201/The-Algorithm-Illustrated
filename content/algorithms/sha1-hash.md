---
name: SHA-1
category: 数論・暗号
subcategory: 暗号・鍵交換
complexity: O(n)(入力長に比例。64バイトのブロックごとに80ラウンド)
summary: 任意長のデータを160ビットの固定長に写す暗号学的ハッシュ関数。長く標準だったが、衝突攻撃が実証され署名などの用途では使われなくなった。
---

## 概要

SHA-1 は 1990 年代に標準化された暗号学的ハッシュ関数で、Git のオブジェクトIDや証明書など、至るところで使われた。しかし衝突(同じハッシュ値を持つ異なる入力の組)を作る攻撃が現実的になり、2017 年には実際の衝突例も公開された。現在は署名や証明書の用途では使われず、SHA-256 以降への移行が進んでいる。構造は Merkle-Damgård 構成の典型例として学ぶ価値がある。

## 仕組み

1. 入力に 0x80、0埋め、元のビット長(64ビット、ビッグエンディアン)を付け、64バイトの倍数に整形する
2. ブロックごとに16ワードを読み、XORと回転で80ワードに拡張する
3. 5ワードの状態に対して80ラウンドの圧縮を行う。ラウンドは20回ごとにブール関数と定数が切り替わる(選択・パリティ・多数決・パリティ)
4. ブロック処理の結果を状態に足し込み、次のブロックへ。最終状態が160ビットのハッシュ値

## 特性・トレードオフ

- **計算量**: 入力長に比例。ブロックごとに80ラウンドの固定処理
- **安全性**: 衝突耐性は破れている。原像攻撃(ハッシュ値から入力を逆算)は依然困難だが、それでも新規利用は避ける
- **長さ拡張**: Merkle-Damgård 構成のため、ハッシュ値から続きを計算できてしまう性質がある。MAC として単純に使うのは危険

## 使うときの注意

- 整合性確認のつもりでも、攻撃者が入力を作れる場面では SHA-1 を使わない
- Git のように互換性のために残っている場合は、衝突検出の追加策とセットで運用されている

## 実装例(バイト列のSHA-1を16進文字列で返す)

```python
def sha1(data: bytes) -> str:
    def rol(v: int, n: int) -> int:
        return ((v << n) | (v >> (32 - n))) & 0xFFFFFFFF

    msg = bytearray(data)
    bit_len = len(data) * 8
    msg.append(0x80)
    while len(msg) % 64 != 56:
        msg.append(0)
    msg += bit_len.to_bytes(8, "big")
    h = [0x67452301, 0xEFCDAB89, 0x98BADCFE, 0x10325476, 0xC3D2E1F0]
    for off in range(0, len(msg), 64):
        w = [int.from_bytes(msg[off + i * 4:off + i * 4 + 4], "big")
             for i in range(16)]
        for i in range(16, 80):
            w.append(rol(w[i - 3] ^ w[i - 8] ^ w[i - 14] ^ w[i - 16], 1))
        a, b, c, d, e = h
        for i in range(80):
            if i < 20:
                f, k = (b & c) | (~b & d), 0x5A827999
            elif i < 40:
                f, k = b ^ c ^ d, 0x6ED9EBA1
            elif i < 60:
                f, k = (b & c) | (b & d) | (c & d), 0x8F1BBCDC
            else:
                f, k = b ^ c ^ d, 0xCA62C1D6
            tmp = (rol(a, 5) + f + e + k + w[i]) & 0xFFFFFFFF
            e, d, c, b, a = d, c, rol(b, 30), a, tmp
        h = [(h[i] + v) & 0xFFFFFFFF for i, v in enumerate([a, b, c, d, e])]
    return "".join(f"{v:08x}" for v in h)
```

```typescript
function sha1(data: number[]): string {
  const rol = (v: number, n: number): number => ((v << n) | (v >>> (32 - n))) >>> 0;
  const msg = [...data, 0x80];
  const bitLen = data.length * 8;
  while (msg.length % 64 !== 56) msg.push(0);
  for (let i = 7; i >= 0; i--) msg.push(Math.floor(bitLen / 2 ** (8 * i)) & 0xff);
  const h = [0x67452301, 0xefcdab89, 0x98badcfe, 0x10325476, 0xc3d2e1f0];
  for (let off = 0; off < msg.length; off += 64) {
    const w: number[] = [];
    for (let i = 0; i < 16; i++) {
      const p = off + i * 4;
      w.push(((msg[p] << 24) | (msg[p + 1] << 16) | (msg[p + 2] << 8) | msg[p + 3]) >>> 0);
    }
    for (let i = 16; i < 80; i++) {
      w.push(rol(w[i - 3] ^ w[i - 8] ^ w[i - 14] ^ w[i - 16], 1));
    }
    let [a, b, c, d, e] = h;
    for (let i = 0; i < 80; i++) {
      let f: number;
      let k: number;
      if (i < 20) { f = (b & c) | (~b & d); k = 0x5a827999; }
      else if (i < 40) { f = b ^ c ^ d; k = 0x6ed9eba1; }
      else if (i < 60) { f = (b & c) | (b & d) | (c & d); k = 0x8f1bbcdc; }
      else { f = b ^ c ^ d; k = 0xca62c1d6; }
      const tmp = (rol(a, 5) + f + e + k + w[i]) >>> 0;
      e = d; d = c; c = rol(b, 30); b = a; a = tmp;
    }
    [a, b, c, d, e].forEach((v, i) => { h[i] = (h[i] + v) >>> 0; });
  }
  return h.map((v) => v.toString(16).padStart(8, "0")).join("");
}
```

```cpp
#include <cstdint>
#include <cstdio>
#include <string>
#include <vector>

std::string sha1(const std::vector<uint8_t>& data) {
    auto rol = [](uint32_t v, int n) { return (v << n) | (v >> (32 - n)); };
    std::vector<uint8_t> msg = data;
    uint64_t bitLen = (uint64_t)data.size() * 8;
    msg.push_back(0x80);
    while (msg.size() % 64 != 56) msg.push_back(0);
    for (int i = 7; i >= 0; i--) msg.push_back((uint8_t)(bitLen >> (8 * i)));
    uint32_t h[5] = {0x67452301, 0xEFCDAB89, 0x98BADCFE, 0x10325476, 0xC3D2E1F0};
    for (size_t off = 0; off < msg.size(); off += 64) {
        uint32_t w[80];
        for (int i = 0; i < 16; i++) {
            size_t p = off + i * 4;
            w[i] = ((uint32_t)msg[p] << 24) | ((uint32_t)msg[p + 1] << 16) |
                   ((uint32_t)msg[p + 2] << 8) | msg[p + 3];
        }
        for (int i = 16; i < 80; i++) {
            w[i] = rol(w[i - 3] ^ w[i - 8] ^ w[i - 14] ^ w[i - 16], 1);
        }
        uint32_t a = h[0], b = h[1], c = h[2], d = h[3], e = h[4];
        for (int i = 0; i < 80; i++) {
            uint32_t f, k;
            if (i < 20) { f = (b & c) | (~b & d); k = 0x5A827999; }
            else if (i < 40) { f = b ^ c ^ d; k = 0x6ED9EBA1; }
            else if (i < 60) { f = (b & c) | (b & d) | (c & d); k = 0x8F1BBCDC; }
            else { f = b ^ c ^ d; k = 0xCA62C1D6; }
            uint32_t tmp = rol(a, 5) + f + e + k + w[i];
            e = d; d = c; c = rol(b, 30); b = a; a = tmp;
        }
        uint32_t v[5] = {a, b, c, d, e};
        for (int i = 0; i < 5; i++) h[i] += v[i];
    }
    std::string out;
    char buf[9];
    for (int i = 0; i < 5; i++) {
        std::snprintf(buf, sizeof(buf), "%08x", h[i]);
        out += buf;
    }
    return out;
}
```

```rust
fn sha1(data: &[u8]) -> String {
    let mut msg = data.to_vec();
    let bit_len = (data.len() as u64) * 8;
    msg.push(0x80);
    while msg.len() % 64 != 56 {
        msg.push(0);
    }
    msg.extend_from_slice(&bit_len.to_be_bytes());
    let mut h: [u32; 5] = [0x67452301, 0xEFCDAB89, 0x98BADCFE, 0x10325476, 0xC3D2E1F0];
    for block in msg.chunks_exact(64) {
        let mut w = [0u32; 80];
        for i in 0..16 {
            w[i] = u32::from_be_bytes([
                block[i * 4],
                block[i * 4 + 1],
                block[i * 4 + 2],
                block[i * 4 + 3],
            ]);
        }
        for i in 16..80 {
            w[i] = (w[i - 3] ^ w[i - 8] ^ w[i - 14] ^ w[i - 16]).rotate_left(1);
        }
        let (mut a, mut b, mut c, mut d, mut e) = (h[0], h[1], h[2], h[3], h[4]);
        for i in 0..80 {
            let (f, k) = if i < 20 {
                ((b & c) | (!b & d), 0x5A827999)
            } else if i < 40 {
                (b ^ c ^ d, 0x6ED9EBA1)
            } else if i < 60 {
                ((b & c) | (b & d) | (c & d), 0x8F1BBCDC)
            } else {
                (b ^ c ^ d, 0xCA62C1D6)
            };
            let tmp = a
                .rotate_left(5)
                .wrapping_add(f)
                .wrapping_add(e)
                .wrapping_add(k)
                .wrapping_add(w[i]);
            e = d;
            d = c;
            c = b.rotate_left(30);
            b = a;
            a = tmp;
        }
        for (i, v) in [a, b, c, d, e].iter().enumerate() {
            h[i] = h[i].wrapping_add(*v);
        }
    }
    h.iter().map(|v| format!("{:08x}", v)).collect()
}
```

```csharp
using System;
using System.Collections.Generic;
using System.Linq;

static string Sha1(byte[] data)
{
    uint Rol(uint v, int n) => (v << n) | (v >> (32 - n));
    var msg = new List<byte>(data);
    long bitLen = (long)data.Length * 8;
    msg.Add(0x80);
    while (msg.Count % 64 != 56) msg.Add(0);
    for (int i = 7; i >= 0; i--) msg.Add((byte)(bitLen >> (8 * i)));
    var h = new uint[] { 0x67452301, 0xEFCDAB89, 0x98BADCFE, 0x10325476, 0xC3D2E1F0 };
    for (int off = 0; off < msg.Count; off += 64)
    {
        var w = new uint[80];
        for (int i = 0; i < 16; i++)
        {
            int p = off + i * 4;
            w[i] = (uint)((msg[p] << 24) | (msg[p + 1] << 16) |
                          (msg[p + 2] << 8) | msg[p + 3]);
        }
        for (int i = 16; i < 80; i++)
            w[i] = Rol(w[i - 3] ^ w[i - 8] ^ w[i - 14] ^ w[i - 16], 1);
        uint a = h[0], b = h[1], c = h[2], d = h[3], e = h[4];
        for (int i = 0; i < 80; i++)
        {
            uint f, k;
            if (i < 20) { f = (b & c) | (~b & d); k = 0x5A827999; }
            else if (i < 40) { f = b ^ c ^ d; k = 0x6ED9EBA1; }
            else if (i < 60) { f = (b & c) | (b & d) | (c & d); k = 0x8F1BBCDC; }
            else { f = b ^ c ^ d; k = 0xCA62C1D6; }
            uint tmp = unchecked(Rol(a, 5) + f + e + k + w[i]);
            e = d; d = c; c = Rol(b, 30); b = a; a = tmp;
        }
        var v = new[] { a, b, c, d, e };
        for (int i = 0; i < 5; i++) h[i] = unchecked(h[i] + v[i]);
    }
    return string.Concat(h.Select(v => v.ToString("x8")));
}
```
