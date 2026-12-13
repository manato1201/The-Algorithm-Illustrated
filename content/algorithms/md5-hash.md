---
name: MD5
category: 数論・暗号
subcategory: 暗号・鍵交換
complexity: O(n)(入力長に比例。64バイトのブロックごとに64ステップ)
summary: 任意長のデータを128ビットの固定長に写すハッシュ関数。衝突が容易に作れるため暗号用途では使えないが、構造は後継のハッシュ関数の原型になった。
---

## 概要

MD5 は 1992 年に Ron Rivest が発表したハッシュ関数で、ファイルのチェックサムとして長く使われた。しかし衝突を作る攻撃が実用化し、現在では暗号用途はもちろん、攻撃者が入力を作れる場面での整合性確認にも使えない。SHA-1 や SHA-2 の設計に影響を与えた原型として、構造を学ぶ題材である。

## 仕組み

1. 入力に 0x80、0埋め、元のビット長(64ビット、リトルエンディアン)を付け、64バイトの倍数に整形する
2. ブロックごとに16ワードを読み、4ワードの状態に対して64ステップの処理を行う。16ステップごとにブール関数とメッセージ語の読む順番が変わる
3. 各ステップで定数 K[i] = floor(|sin(i+1)| × 2^32) と回転量 S[i] を使う
4. ブロック処理の結果を状態に足し込み、最終状態をリトルエンディアンで並べたものが128ビットのハッシュ値

## 特性・トレードオフ

- **計算量**: 入力長に比例し、SHA-1 より軽い
- **安全性**: 衝突は数秒程度で作れる。選択接頭辞衝突も可能で、証明書の偽造に悪用された事例がある
- **残る用途**: 攻撃者が関与しない場面での単なる重複検出や、互換性のためのチェックサム

## 使うときの注意

- パスワードの保存には絶対に使わない(高速なハッシュは総当たりに弱い。専用のパスワードハッシュを使う)
- 「チェックサムだから MD5 で十分」は、入力を第三者が作れるなら成り立たない

## 実装例(バイト列のMD5を16進文字列で返す)

```python
import math


def md5(data: bytes) -> str:
    def rol(v: int, n: int) -> int:
        return ((v << n) | (v >> (32 - n))) & 0xFFFFFFFF

    shifts = ([7, 12, 17, 22] * 4 + [5, 9, 14, 20] * 4
              + [4, 11, 16, 23] * 4 + [6, 10, 15, 21] * 4)
    table = [int(abs(math.sin(i + 1)) * 2**32) & 0xFFFFFFFF
             for i in range(64)]
    msg = bytearray(data)
    bit_len = len(data) * 8
    msg.append(0x80)
    while len(msg) % 64 != 56:
        msg.append(0)
    msg += bit_len.to_bytes(8, "little")
    h = [0x67452301, 0xEFCDAB89, 0x98BADCFE, 0x10325476]
    for off in range(0, len(msg), 64):
        m = [int.from_bytes(msg[off + i * 4:off + i * 4 + 4], "little")
             for i in range(16)]
        a, b, c, d = h
        for i in range(64):
            if i < 16:
                f, g = (b & c) | (~b & d), i
            elif i < 32:
                f, g = (d & b) | (~d & c), (5 * i + 1) % 16
            elif i < 48:
                f, g = b ^ c ^ d, (3 * i + 5) % 16
            else:
                f, g = c ^ (b | ~d), (7 * i) % 16
            f = (f + a + table[i] + m[g]) & 0xFFFFFFFF
            a, d, c, b = d, c, b, (b + rol(f, shifts[i])) & 0xFFFFFFFF
        h = [(h[i] + v) & 0xFFFFFFFF for i, v in enumerate([a, b, c, d])]
    return b"".join(v.to_bytes(4, "little") for v in h).hex()
```

```typescript
function md5(data: number[]): string {
  const rol = (v: number, n: number): number => ((v << n) | (v >>> (32 - n))) >>> 0;
  const shifts = [
    ...Array(4).fill([7, 12, 17, 22]).flat(),
    ...Array(4).fill([5, 9, 14, 20]).flat(),
    ...Array(4).fill([4, 11, 16, 23]).flat(),
    ...Array(4).fill([6, 10, 15, 21]).flat(),
  ];
  const table = Array.from({ length: 64 }, (_, i) =>
    Math.floor(Math.abs(Math.sin(i + 1)) * 2 ** 32) >>> 0,
  );
  const msg = [...data, 0x80];
  const bitLen = data.length * 8;
  while (msg.length % 64 !== 56) msg.push(0);
  for (let i = 0; i < 8; i++) msg.push(Math.floor(bitLen / 2 ** (8 * i)) & 0xff);
  const h = [0x67452301, 0xefcdab89, 0x98badcfe, 0x10325476];
  for (let off = 0; off < msg.length; off += 64) {
    const m: number[] = [];
    for (let i = 0; i < 16; i++) {
      const p = off + i * 4;
      m.push((msg[p] | (msg[p + 1] << 8) | (msg[p + 2] << 16) | (msg[p + 3] << 24)) >>> 0);
    }
    let [a, b, c, d] = h;
    for (let i = 0; i < 64; i++) {
      let f: number;
      let g: number;
      if (i < 16) { f = (b & c) | (~b & d); g = i; }
      else if (i < 32) { f = (d & b) | (~d & c); g = (5 * i + 1) % 16; }
      else if (i < 48) { f = b ^ c ^ d; g = (3 * i + 5) % 16; }
      else { f = c ^ (b | ~d); g = (7 * i) % 16; }
      f = (f + a + table[i] + m[g]) >>> 0;
      const next = (b + rol(f, shifts[i])) >>> 0;
      a = d; d = c; c = b; b = next;
    }
    [a, b, c, d].forEach((v, i) => { h[i] = (h[i] + v) >>> 0; });
  }
  return h
    .flatMap((w) => [w & 0xff, (w >>> 8) & 0xff, (w >>> 16) & 0xff, (w >>> 24) & 0xff])
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}
```

```cpp
#include <cmath>
#include <cstdint>
#include <cstdio>
#include <string>
#include <vector>

std::string md5(const std::vector<uint8_t>& data) {
    auto rol = [](uint32_t v, int n) { return (v << n) | (v >> (32 - n)); };
    const int shifts[64] = {
        7, 12, 17, 22, 7, 12, 17, 22, 7, 12, 17, 22, 7, 12, 17, 22,
        5, 9, 14, 20, 5, 9, 14, 20, 5, 9, 14, 20, 5, 9, 14, 20,
        4, 11, 16, 23, 4, 11, 16, 23, 4, 11, 16, 23, 4, 11, 16, 23,
        6, 10, 15, 21, 6, 10, 15, 21, 6, 10, 15, 21, 6, 10, 15, 21};
    uint32_t table[64];
    for (int i = 0; i < 64; i++) {
        table[i] = (uint32_t)(std::fabs(std::sin(i + 1)) * 4294967296.0);
    }
    std::vector<uint8_t> msg = data;
    uint64_t bitLen = (uint64_t)data.size() * 8;
    msg.push_back(0x80);
    while (msg.size() % 64 != 56) msg.push_back(0);
    for (int i = 0; i < 8; i++) msg.push_back((uint8_t)(bitLen >> (8 * i)));
    uint32_t h[4] = {0x67452301, 0xEFCDAB89, 0x98BADCFE, 0x10325476};
    for (size_t off = 0; off < msg.size(); off += 64) {
        uint32_t m[16];
        for (int i = 0; i < 16; i++) {
            size_t p = off + i * 4;
            m[i] = msg[p] | ((uint32_t)msg[p + 1] << 8) |
                   ((uint32_t)msg[p + 2] << 16) | ((uint32_t)msg[p + 3] << 24);
        }
        uint32_t a = h[0], b = h[1], c = h[2], d = h[3];
        for (int i = 0; i < 64; i++) {
            uint32_t f;
            int g;
            if (i < 16) { f = (b & c) | (~b & d); g = i; }
            else if (i < 32) { f = (d & b) | (~d & c); g = (5 * i + 1) % 16; }
            else if (i < 48) { f = b ^ c ^ d; g = (3 * i + 5) % 16; }
            else { f = c ^ (b | ~d); g = (7 * i) % 16; }
            f = f + a + table[i] + m[g];
            uint32_t next = b + rol(f, shifts[i]);
            a = d; d = c; c = b; b = next;
        }
        uint32_t v[4] = {a, b, c, d};
        for (int i = 0; i < 4; i++) h[i] += v[i];
    }
    std::string out;
    char buf[3];
    for (int i = 0; i < 4; i++) {
        for (int j = 0; j < 4; j++) {
            std::snprintf(buf, sizeof(buf), "%02x", (h[i] >> (8 * j)) & 0xFF);
            out += buf;
        }
    }
    return out;
}
```

```rust
fn md5(data: &[u8]) -> String {
    let shifts: [u32; 64] = [
        7, 12, 17, 22, 7, 12, 17, 22, 7, 12, 17, 22, 7, 12, 17, 22,
        5, 9, 14, 20, 5, 9, 14, 20, 5, 9, 14, 20, 5, 9, 14, 20,
        4, 11, 16, 23, 4, 11, 16, 23, 4, 11, 16, 23, 4, 11, 16, 23,
        6, 10, 15, 21, 6, 10, 15, 21, 6, 10, 15, 21, 6, 10, 15, 21,
    ];
    let mut table = [0u32; 64];
    for i in 0..64 {
        table[i] = (((i + 1) as f64).sin().abs() * 4294967296.0) as u32;
    }
    let mut msg = data.to_vec();
    let bit_len = (data.len() as u64) * 8;
    msg.push(0x80);
    while msg.len() % 64 != 56 {
        msg.push(0);
    }
    msg.extend_from_slice(&bit_len.to_le_bytes());
    let mut h: [u32; 4] = [0x67452301, 0xEFCDAB89, 0x98BADCFE, 0x10325476];
    for block in msg.chunks_exact(64) {
        let mut m = [0u32; 16];
        for i in 0..16 {
            m[i] = u32::from_le_bytes([
                block[i * 4],
                block[i * 4 + 1],
                block[i * 4 + 2],
                block[i * 4 + 3],
            ]);
        }
        let (mut a, mut b, mut c, mut d) = (h[0], h[1], h[2], h[3]);
        for i in 0..64 {
            let (f, g) = if i < 16 {
                ((b & c) | (!b & d), i)
            } else if i < 32 {
                ((d & b) | (!d & c), (5 * i + 1) % 16)
            } else if i < 48 {
                (b ^ c ^ d, (3 * i + 5) % 16)
            } else {
                (c ^ (b | !d), (7 * i) % 16)
            };
            let f = f
                .wrapping_add(a)
                .wrapping_add(table[i])
                .wrapping_add(m[g]);
            let next = b.wrapping_add(f.rotate_left(shifts[i]));
            a = d;
            d = c;
            c = b;
            b = next;
        }
        for (i, v) in [a, b, c, d].iter().enumerate() {
            h[i] = h[i].wrapping_add(*v);
        }
    }
    h.iter()
        .flat_map(|w| w.to_le_bytes())
        .map(|byte| format!("{:02x}", byte))
        .collect()
}
```

```csharp
using System;
using System.Collections.Generic;
using System.Linq;

static string Md5(byte[] data)
{
    uint Rol(uint v, int n) => (v << n) | (v >> (32 - n));
    var shifts = new[]
    {
        7, 12, 17, 22, 7, 12, 17, 22, 7, 12, 17, 22, 7, 12, 17, 22,
        5, 9, 14, 20, 5, 9, 14, 20, 5, 9, 14, 20, 5, 9, 14, 20,
        4, 11, 16, 23, 4, 11, 16, 23, 4, 11, 16, 23, 4, 11, 16, 23,
        6, 10, 15, 21, 6, 10, 15, 21, 6, 10, 15, 21, 6, 10, 15, 21,
    };
    var table = new uint[64];
    for (int i = 0; i < 64; i++)
        table[i] = (uint)(Math.Abs(Math.Sin(i + 1)) * 4294967296.0);
    var msg = new List<byte>(data);
    long bitLen = (long)data.Length * 8;
    msg.Add(0x80);
    while (msg.Count % 64 != 56) msg.Add(0);
    for (int i = 0; i < 8; i++) msg.Add((byte)(bitLen >> (8 * i)));
    var h = new uint[] { 0x67452301, 0xEFCDAB89, 0x98BADCFE, 0x10325476 };
    for (int off = 0; off < msg.Count; off += 64)
    {
        var m = new uint[16];
        for (int i = 0; i < 16; i++)
        {
            int p = off + i * 4;
            m[i] = (uint)(msg[p] | (msg[p + 1] << 8) |
                          (msg[p + 2] << 16) | (msg[p + 3] << 24));
        }
        uint a = h[0], b = h[1], c = h[2], d = h[3];
        for (int i = 0; i < 64; i++)
        {
            uint f;
            int g;
            if (i < 16) { f = (b & c) | (~b & d); g = i; }
            else if (i < 32) { f = (d & b) | (~d & c); g = (5 * i + 1) % 16; }
            else if (i < 48) { f = b ^ c ^ d; g = (3 * i + 5) % 16; }
            else { f = c ^ (b | ~d); g = (7 * i) % 16; }
            f = unchecked(f + a + table[i] + m[g]);
            uint next = unchecked(b + Rol(f, shifts[i]));
            a = d; d = c; c = b; b = next;
        }
        var v = new[] { a, b, c, d };
        for (int i = 0; i < 4; i++) h[i] = unchecked(h[i] + v[i]);
    }
    return string.Concat(h.SelectMany(
        w => Enumerable.Range(0, 4).Select(j => ((w >> (8 * j)) & 0xFF).ToString("x2"))));
}
```
