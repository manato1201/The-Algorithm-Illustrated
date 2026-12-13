---
name: xxHash(XXH32)
category: 数論・暗号
subcategory: 高速演算
complexity: O(n)(nは入力長。16バイトストライプ単位で並行処理)
summary: 4つのアキュムレータを並行に回す高速な非暗号ハッシュ。長い入力ほど速さが効く。ここでは32ビット版XXH32を示す。
---

## 概要

xxHash は Yann Collet が設計した非暗号ハッシュで、「メモリ帯域に近い速度でハッシュを計算する」ことを目標にしている。長い入力では複数のアキュムレータを並行に回すことで、CPU の命令並列性を引き出す。圧縮やファイル同期、ゲームなど、大きなデータの指紋が要る場面で広く使われている。ここでは32ビット版の XXH32 を示す(他に XXH64、XXH3 などがある)。

## 仕組み

1. 入力が16バイト以上なら、4つのアキュムレータ v1〜v4 をシードと素数定数で初期化する
2. 16バイトのストライプごとに、各レーンで「素数 P2 を掛けた入力を足し、13ビット回転し、P1 を掛ける」
3. 4本を回転量をずらして合流し、長さを足す。短い入力ではこの合流を省く
4. 残りの4バイト・1バイトをそれぞれ別の定数で混ぜ、最後に雪崩処理をかける

定数は黄金比などに由来する大きな素数で、乗算と回転の組み合わせが拡散を担う。

## 特性・トレードオフ

- **速度**: 長い入力では高速だが、XXH32自体は後継のXXH3より遅い。短い入力でも初期化が軽く、十分速い
- **品質**: 分布・雪崩性ともに良好で、通常のハッシュ表や指紋用途に足りる
- **弱点**: 暗号学的ではない。衝突を意図的に作る攻撃には弱く、改ざん検出にも使えない

## 使うときの注意

- XXH32 / XXH64 / XXH3 で値が異なる。互換性が要る場合は版とシードを明記する
- シードを変えると別のハッシュになる。同じデータでもシードが違えば値は一致しない

## 実装例(バイト列とシードからXXH32を返す)

```python
def xxh32(data: bytes, seed: int) -> int:
    def rol(v: int, n: int) -> int:
        return ((v << n) | (v >> (32 - n))) & 0xFFFFFFFF

    p1, p2, p3, p4, p5 = (0x9E3779B1, 0x85EBCA77, 0xC2B2AE3D,
                          0x27D4EB2F, 0x165667B1)
    n = len(data)
    i = 0
    if n >= 16:
        v = [(seed + p1 + p2) & 0xFFFFFFFF, (seed + p2) & 0xFFFFFFFF,
             seed & 0xFFFFFFFF, (seed - p1) & 0xFFFFFFFF]
        while i + 16 <= n:
            for lane in range(4):
                word = int.from_bytes(
                    data[i + lane * 4:i + lane * 4 + 4], "little")
                v[lane] = (rol((v[lane] + word * p2) & 0xFFFFFFFF, 13)
                           * p1) & 0xFFFFFFFF
            i += 16
        h = (rol(v[0], 1) + rol(v[1], 7) + rol(v[2], 12)
             + rol(v[3], 18)) & 0xFFFFFFFF
    else:
        h = (seed + p5) & 0xFFFFFFFF
    h = (h + n) & 0xFFFFFFFF
    while i + 4 <= n:
        word = int.from_bytes(data[i:i + 4], "little")
        h = (rol((h + word * p3) & 0xFFFFFFFF, 17) * p4) & 0xFFFFFFFF
        i += 4
    while i < n:
        h = (rol((h + data[i] * p5) & 0xFFFFFFFF, 11) * p1) & 0xFFFFFFFF
        i += 1
    # 雪崩処理
    h ^= h >> 15
    h = (h * p2) & 0xFFFFFFFF
    h ^= h >> 13
    h = (h * p3) & 0xFFFFFFFF
    h ^= h >> 16
    return h
```

```typescript
function xxh32(data: number[], seed: number): number {
  const rol = (v: number, n: number): number => ((v << n) | (v >>> (32 - n))) >>> 0;
  const [p1, p2, p3, p4, p5] = [0x9e3779b1, 0x85ebca77, 0xc2b2ae3d, 0x27d4eb2f, 0x165667b1];
  const le = (off: number): number =>
    (data[off] | (data[off + 1] << 8) | (data[off + 2] << 16) | (data[off + 3] << 24)) >>> 0;
  const n = data.length;
  let i = 0;
  let h: number;
  if (n >= 16) {
    const v = [(seed + p1 + p2) >>> 0, (seed + p2) >>> 0, seed >>> 0, (seed - p1) >>> 0];
    while (i + 16 <= n) {
      for (let lane = 0; lane < 4; lane++) {
        v[lane] = Math.imul(rol((v[lane] + Math.imul(le(i + lane * 4), p2)) >>> 0, 13), p1) >>> 0;
      }
      i += 16;
    }
    h = (rol(v[0], 1) + rol(v[1], 7) + rol(v[2], 12) + rol(v[3], 18)) >>> 0;
  } else {
    h = (seed + p5) >>> 0;
  }
  h = (h + n) >>> 0;
  while (i + 4 <= n) {
    h = Math.imul(rol((h + Math.imul(le(i), p3)) >>> 0, 17), p4) >>> 0;
    i += 4;
  }
  while (i < n) {
    h = Math.imul(rol((h + Math.imul(data[i], p5)) >>> 0, 11), p1) >>> 0;
    i++;
  }
  // 雪崩処理
  h ^= h >>> 15;
  h = Math.imul(h, p2) >>> 0;
  h ^= h >>> 13;
  h = Math.imul(h, p3) >>> 0;
  h ^= h >>> 16;
  return h >>> 0;
}
```

```cpp
#include <cstdint>
#include <vector>

uint32_t xxh32(const std::vector<uint8_t>& data, uint32_t seed) {
    auto rol = [](uint32_t v, int n) { return (v << n) | (v >> (32 - n)); };
    const uint32_t p1 = 0x9E3779B1, p2 = 0x85EBCA77, p3 = 0xC2B2AE3D;
    const uint32_t p4 = 0x27D4EB2F, p5 = 0x165667B1;
    auto le = [&](size_t off) {
        return (uint32_t)data[off] | ((uint32_t)data[off + 1] << 8) |
               ((uint32_t)data[off + 2] << 16) | ((uint32_t)data[off + 3] << 24);
    };
    size_t n = data.size(), i = 0;
    uint32_t h;
    if (n >= 16) {
        uint32_t v[4] = {seed + p1 + p2, seed + p2, seed, seed - p1};
        while (i + 16 <= n) {
            for (int lane = 0; lane < 4; lane++) {
                v[lane] = rol(v[lane] + le(i + lane * 4) * p2, 13) * p1;
            }
            i += 16;
        }
        h = rol(v[0], 1) + rol(v[1], 7) + rol(v[2], 12) + rol(v[3], 18);
    } else {
        h = seed + p5;
    }
    h += (uint32_t)n;
    while (i + 4 <= n) {
        h = rol(h + le(i) * p3, 17) * p4;
        i += 4;
    }
    while (i < n) {
        h = rol(h + data[i] * p5, 11) * p1;
        i++;
    }
    // 雪崩処理
    h ^= h >> 15;
    h *= p2;
    h ^= h >> 13;
    h *= p3;
    h ^= h >> 16;
    return h;
}
```

```rust
fn xxh32(data: &[u8], seed: u32) -> u32 {
    let (p1, p2, p3, p4, p5) = (
        0x9E37_79B1u32,
        0x85EB_CA77u32,
        0xC2B2_AE3Du32,
        0x27D4_EB2Fu32,
        0x1656_67B1u32,
    );
    let le = |off: usize| -> u32 {
        u32::from_le_bytes([data[off], data[off + 1], data[off + 2], data[off + 3]])
    };
    let n = data.len();
    let mut i = 0usize;
    let mut h: u32;
    if n >= 16 {
        let mut v = [
            seed.wrapping_add(p1).wrapping_add(p2),
            seed.wrapping_add(p2),
            seed,
            seed.wrapping_sub(p1),
        ];
        while i + 16 <= n {
            for lane in 0..4 {
                v[lane] = v[lane]
                    .wrapping_add(le(i + lane * 4).wrapping_mul(p2))
                    .rotate_left(13)
                    .wrapping_mul(p1);
            }
            i += 16;
        }
        h = v[0]
            .rotate_left(1)
            .wrapping_add(v[1].rotate_left(7))
            .wrapping_add(v[2].rotate_left(12))
            .wrapping_add(v[3].rotate_left(18));
    } else {
        h = seed.wrapping_add(p5);
    }
    h = h.wrapping_add(n as u32);
    while i + 4 <= n {
        h = h
            .wrapping_add(le(i).wrapping_mul(p3))
            .rotate_left(17)
            .wrapping_mul(p4);
        i += 4;
    }
    while i < n {
        h = h
            .wrapping_add((data[i] as u32).wrapping_mul(p5))
            .rotate_left(11)
            .wrapping_mul(p1);
        i += 1;
    }
    // 雪崩処理
    h ^= h >> 15;
    h = h.wrapping_mul(p2);
    h ^= h >> 13;
    h = h.wrapping_mul(p3);
    h ^= h >> 16;
    h
}
```

```csharp
static uint Xxh32(byte[] data, uint seed)
{
    uint Rol(uint v, int n) => (v << n) | (v >> (32 - n));
    const uint p1 = 0x9E3779B1, p2 = 0x85EBCA77, p3 = 0xC2B2AE3D;
    const uint p4 = 0x27D4EB2F, p5 = 0x165667B1;
    uint Le(int off) => (uint)(data[off] | (data[off + 1] << 8) |
                                (data[off + 2] << 16) | (data[off + 3] << 24));
    int n = data.Length, i = 0;
    uint h;
    unchecked
    {
        if (n >= 16)
        {
            var v = new[] { seed + p1 + p2, seed + p2, seed, seed - p1 };
            while (i + 16 <= n)
            {
                for (int lane = 0; lane < 4; lane++)
                    v[lane] = Rol(v[lane] + Le(i + lane * 4) * p2, 13) * p1;
                i += 16;
            }
            h = Rol(v[0], 1) + Rol(v[1], 7) + Rol(v[2], 12) + Rol(v[3], 18);
        }
        else
        {
            h = seed + p5;
        }
        h += (uint)n;
        while (i + 4 <= n)
        {
            h = Rol(h + Le(i) * p3, 17) * p4;
            i += 4;
        }
        while (i < n)
        {
            h = Rol(h + data[i] * p5, 11) * p1;
            i++;
        }
        // 雪崩処理
        h ^= h >> 15;
        h *= p2;
        h ^= h >> 13;
        h *= p3;
        h ^= h >> 16;
    }
    return h;
}
```
