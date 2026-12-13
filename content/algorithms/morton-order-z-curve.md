---
name: Morton順序(Z曲線)
category: データ構造
subcategory: 空間分割構造
complexity: O(bits)(1セルの符号化・復号)
summary: xとyのビットを交互に並べるだけで空間を1次元化する。計算が軽く、四分木の節点とそのまま対応する。
---

## 概要

空間データを1次元のキーで並べる方法として、Hilbert曲線より単純で高速なのがMorton順序である。x座標とy座標のビットを交互に織り込む(ビットインターリーブ)だけで符号が得られ、符号順に並べるとZ字型の走査になることからZ曲線とも呼ばれる。

四分木の各節点が、符号の上位ビットの共通接頭辞としてそのまま表せるため、四分木を配列やハッシュ表で実装する基盤として広く使われている。GPUでのテクスチャのタイル配置など、ハードウェア寄りの場面でも定番である。

## 仕組み

符号化はビットの織り込みである。xのビットを偶数位置へ、yのビットを奇数位置へ置く。

- 上位ビットが同じセル同士は、同じ大きなブロック(四分木の節点)に属する
- ブロックの中では2×2のZ字走査が再帰的に繰り返される
- 復号は偶数位置・奇数位置のビットをそれぞれ集め直すだけである

実装例はビットを1つずつ配置する素朴版だが、マジックナンバーとのANDとシフトで一括変換する高速化が知られている。

## 特性・トレードオフ

- **計算量**: ビット数に対してO(bits)。一括変換を使えば定数回の演算で済む
- **跳躍がある**: ブロック境界では連続番号のセルが隣接しない。局所性の保存はHilbert曲線より粗い
- **四分木との相性**: 節点=符号の接頭辞区間として表せるため、範囲クエリを区間の和集合に分解しやすい
- **使いどころ**: 空間索引、点群のソート(LBVH構築)、テクスチャ・タイルのメモリ配置など

## 使うときの注意

座標のビット数を揃えないと符号の比較が崩れる。負の座標は、原点をずらして非負に直してから符号化すること。また「符号が近い」ことと「空間的に近い」ことは同値ではないため、近傍検索では候補を多めに取って正確な距離で絞る。

## 実装例

```python
def morton_encode(x, y, bits=16):
    # x のビットを偶数位置、y のビットを奇数位置へ織り込む
    code = 0
    for i in range(bits):
        code |= ((x >> i) & 1) << (2 * i)
        code |= ((y >> i) & 1) << (2 * i + 1)
    return code


def morton_decode(code, bits=16):
    x = y = 0
    for i in range(bits):
        x |= ((code >> (2 * i)) & 1) << i
        y |= ((code >> (2 * i + 1)) & 1) << i
    return x, y
```

```typescript
function mortonEncode(x: number, y: number, bits = 16): number {
  // x のビットを偶数位置、y のビットを奇数位置へ織り込む
  let code = 0;
  for (let i = 0; i < bits; i++) {
    code |= ((x >> i) & 1) << (2 * i);
    code |= ((y >> i) & 1) << (2 * i + 1);
  }
  return code;
}

function mortonDecode(code: number, bits = 16): [number, number] {
  let x = 0;
  let y = 0;
  for (let i = 0; i < bits; i++) {
    x |= ((code >> (2 * i)) & 1) << i;
    y |= ((code >> (2 * i + 1)) & 1) << i;
  }
  return [x, y];
}
```

```cpp
#include <cstdint>
#include <utility>

// x のビットを偶数位置、y のビットを奇数位置へ織り込む
std::uint32_t mortonEncode(std::uint32_t x, std::uint32_t y, int bits = 16) {
    std::uint32_t code = 0;
    for (int i = 0; i < bits; i++) {
        code |= ((x >> i) & 1u) << (2 * i);
        code |= ((y >> i) & 1u) << (2 * i + 1);
    }
    return code;
}

std::pair<std::uint32_t, std::uint32_t> mortonDecode(std::uint32_t code,
                                                     int bits = 16) {
    std::uint32_t x = 0, y = 0;
    for (int i = 0; i < bits; i++) {
        x |= ((code >> (2 * i)) & 1u) << i;
        y |= ((code >> (2 * i + 1)) & 1u) << i;
    }
    return {x, y};
}
```

```rust
// x のビットを偶数位置、y のビットを奇数位置へ織り込む
fn morton_encode(x: u32, y: u32, bits: u32) -> u32 {
    let mut code = 0u32;
    for i in 0..bits {
        code |= ((x >> i) & 1) << (2 * i);
        code |= ((y >> i) & 1) << (2 * i + 1);
    }
    code
}

fn morton_decode(code: u32, bits: u32) -> (u32, u32) {
    let (mut x, mut y) = (0u32, 0u32);
    for i in 0..bits {
        x |= ((code >> (2 * i)) & 1) << i;
        y |= ((code >> (2 * i + 1)) & 1) << i;
    }
    (x, y)
}
```

```csharp
// x のビットを偶数位置、y のビットを奇数位置へ織り込む
static uint MortonEncode(uint x, uint y, int bits = 16)
{
    uint code = 0;
    for (int i = 0; i < bits; i++)
    {
        code |= ((x >> i) & 1u) << (2 * i);
        code |= ((y >> i) & 1u) << (2 * i + 1);
    }
    return code;
}

static (uint x, uint y) MortonDecode(uint code, int bits = 16)
{
    uint x = 0, y = 0;
    for (int i = 0; i < bits; i++)
    {
        x |= ((code >> (2 * i)) & 1u) << i;
        y |= ((code >> (2 * i + 1)) & 1u) << i;
    }
    return (x, y);
}
```
