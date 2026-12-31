---
name: TEA 暗号
category: 数論・暗号
subcategory: 暗号・鍵交換
complexity: O(段数)
summary: 足し算・ずらし・排他的論理和だけで作られた、とても小さいブロック暗号。
---

## 概要

1994 年、「どんな計算機でも、表なしで数行で書ける暗号」として作られた。足し算の繰り上がりと、ビットのずらしと、排他的論理和は性質が違うので、混ぜて繰り返すだけで複雑になる。弱点が見つかったあとも、改良版の XTEA が小さい機器で使われた。

## 仕組み

1. 64 ビットを、32 ビットの左右に分ける
2. 段ごとに定数 δ を足し、左右に「ずらした値」を足し込む
3. 32 段くり返す(ここでは 8 段まで見せる)

## 特性・トレードオフ

- **δ の正体**: 黄金比から作った数 0x9E3779B9。段ごとの違いを作る
- **弱点**: 同じ働きをする鍵が 4 つずつある
- **仲間**: Speck や ChaCha も「足す・回す・重ねる」だけで作る

## 実装例

`tea([1,2],[17,34,51,68],8)` の結果は `[627233059,2385230386]`(図と同じ入力)。

```python
def mix_half(v: int, a: int, b: int, s: int) -> int:
    return (v * 16 & 0xFFFFFFFF) + a & 0xFFFFFFFF ^ v + s & 0xFFFFFFFF ^ v // 32 + b & 0xFFFFFFFF


def tea(block: list[int], key: list[int], rounds: int) -> list[int]:
    l = block[0]
    r = block[1]
    s = 0
    for i in range(rounds):
        s = s + 2654435769 & 0xFFFFFFFF
        l = l + mix_half(r, key[0], key[1], s) & 0xFFFFFFFF
        r = r + mix_half(l, key[2], key[3], s) & 0xFFFFFFFF
    return [l, r]
```

```typescript
function mixHalf(v: number, a: number, b: number, s: number): number {
  return (((v * 16 >>> 0) + a >>> 0 ^ v + s >>> 0) >>> 0 ^ Math.floor(v / 32) + b >>> 0) >>> 0;
}

function tea(block: number[], key: number[], rounds: number): number[] {
  let l = block[0];
  let r = block[1];
  let s = 0;
  for (let i = 0; i < rounds; i++) {
    s = s + 2654435769 >>> 0;
    l = l + mixHalf(r, key[0], key[1], s) >>> 0;
    r = r + mixHalf(l, key[2], key[3], s) >>> 0;
  }
  return [l, r];
}
```

```cpp
#include <vector>

long long mixHalf(long long v, long long a, long long b, long long s) {
    return (v * 16 & 0xFFFFFFFFLL) + a & 0xFFFFFFFFLL ^ v + s & 0xFFFFFFFFLL ^ v / 32 + b & 0xFFFFFFFFLL;
}

std::vector<long long> tea(const std::vector<long long>& block, const std::vector<long long>& key, long long rounds) {
    long long l = block[0];
    long long r = block[1];
    long long s = 0;
    for (long long i = 0; i < rounds; i++) {
        s = s + 2654435769LL & 0xFFFFFFFFLL;
        l = l + mixHalf(r, key[0], key[1], s) & 0xFFFFFFFFLL;
        r = r + mixHalf(l, key[2], key[3], s) & 0xFFFFFFFFLL;
    }
    return std::vector<long long>{l, r};
}
```

```rust
fn mix_half(v: i64, a: i64, b: i64, s: i64) -> i64 {
    (v * 16 & 0xFFFF_FFFF) + a & 0xFFFF_FFFF ^ v + s & 0xFFFF_FFFF ^ v / 32 + b & 0xFFFF_FFFF
}

fn tea(block: &[i64], key: &[i64], rounds: i64) -> Vec<i64> {
    let mut l = block[0];
    let mut r = block[1];
    let mut s: i64 = 0;
    for i in 0..rounds {
        s = s + 2654435769 & 0xFFFF_FFFF;
        l = l + mix_half(r, key[0], key[1], s) & 0xFFFF_FFFF;
        r = r + mix_half(l, key[2], key[3], s) & 0xFFFF_FFFF;
    }
    vec![l, r]
}
```

```csharp
static long MixHalf(long v, long a, long b, long s)
{
    return (v * 16 & 0xFFFFFFFFL) + a & 0xFFFFFFFFL ^ v + s & 0xFFFFFFFFL ^ v / 32 + b & 0xFFFFFFFFL;
}

static List<long> Tea(List<long> block, List<long> key, long rounds)
{
    long l = block[0];
    long r = block[1];
    long s = 0;
    for (long i = 0; i < rounds; i++)
    {
        s = s + 2654435769 & 0xFFFFFFFFL;
        l = l + MixHalf(r, key[0], key[1], s) & 0xFFFFFFFFL;
        r = r + MixHalf(l, key[2], key[3], s) & 0xFFFFFFFFL;
    }
    return new List<long> { l, r };
}
```
