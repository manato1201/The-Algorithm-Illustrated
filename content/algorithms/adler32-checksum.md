---
name: Adler-32チェックサム
category: 数論・暗号
subcategory: 高速演算
complexity: O(n)(nは入力長)
summary: バイトの累積和とその累積和を65521で割った余りに保つチェックサム。zlib形式で使われ、CRC32より単純で速いが短い入力では検出力が弱い。
---

## 概要

Adler-32 は Mark Adler が zlib のために設計したチェックサムで、Fletcher チェックサムの変種である。CRC32 より単純で、乗算もテーブルも使わず加算だけで計算できるため、ソフトウェアでは高速である。zlib 形式の末尾に付く4バイトがこれである。

## 仕組み

1. A = 1、B = 0 で初期化する
2. 各バイトについて A = (A + バイト) mod 65521、B = (B + A) mod 65521 と更新する。65521 は 65536 未満の最大の素数
3. 結果は (B << 16) | A

B は「各バイトが残りの長さ分だけ重み付けされた和」になるため、バイトの順序が入れ替わっても値が変わる。単純な合計チェックサムにはない性質である。

## 特性・トレードオフ

- **速度**: 加算と剰余だけ。剰余は数千バイトごとにまとめて取る遅延評価でさらに速くできる
- **弱点**: 入力が短いと B が小さく、値の分布が偏って検出力が落ちる。数十バイト程度のデータでは CRC32 の方が信頼できる
- **検出力**: 改ざん検出には使えない点は CRC と同じ

## 使うときの注意

- A の初期値は 0 ではなく 1。先頭に 0 バイトが続く入力同士を区別するためである
- 剰余を取るタイミングを遅らせる最適化では、オーバーフローしない間隔の計算が要る

## 実装例(バイト列のAdler-32を返す)

```python
def adler32(data: bytes) -> int:
    a, b = 1, 0
    for byte in data:
        a = (a + byte) % 65521
        b = (b + a) % 65521
    return (b << 16) | a
```

```typescript
function adler32(data: number[]): number {
  let a = 1;
  let b = 0;
  for (const byte of data) {
    a = (a + byte) % 65521;
    b = (b + a) % 65521;
  }
  return ((b << 16) | a) >>> 0;
}
```

```cpp
#include <cstdint>
#include <vector>

uint32_t adler32(const std::vector<uint8_t>& data) {
    uint32_t a = 1, b = 0;
    for (uint8_t byte : data) {
        a = (a + byte) % 65521;
        b = (b + a) % 65521;
    }
    return (b << 16) | a;
}
```

```rust
fn adler32(data: &[u8]) -> u32 {
    let (mut a, mut b) = (1u32, 0u32);
    for &byte in data {
        a = (a + byte as u32) % 65521;
        b = (b + a) % 65521;
    }
    (b << 16) | a
}
```

```csharp
static uint Adler32(byte[] data)
{
    uint a = 1, b = 0;
    foreach (byte by in data)
    {
        a = (a + by) % 65521;
        b = (b + a) % 65521;
    }
    return (b << 16) | a;
}
```
