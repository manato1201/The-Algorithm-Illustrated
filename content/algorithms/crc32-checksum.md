---
name: CRC32(巡回冗長検査)
category: 数論・暗号
subcategory: 高速演算
complexity: O(n)(nは入力長)
summary: 生成多項式で割った余りを誤り検出に使うチェックサム。ZIPやPNG、Ethernetなどで使われ、短いバースト誤りを必ず検出できる。
---

## 概要

通信や保存でデータが壊れていないか確かめるには、短い「指紋」を添えるのが定石である。CRC(巡回冗長検査)は、データを多項式とみなして生成多項式で割った余りを指紋にする方法で、単純な合計チェックサムより誤り検出力が高い。CRC32(IEEE 802.3 の多項式を使う版)は ZIP、PNG、Ethernet などで広く使われている。

## 仕組み

1. レジスタを全ビット1(0xFFFFFFFF)で初期化する
2. 各バイトをレジスタの下位バイトに XOR する
3. 8回繰り返す: 最下位ビットが1なら右シフトして多項式 0xEDB88320(反転表現)を XOR、0なら右シフトだけ
4. 最後に全ビット反転したものが CRC32

この操作は、GF(2) 上の多項式除算の余りを求めることに相当する。実務では8ビット分を事前計算したテーブルで1バイトずつ処理する高速化が一般的で、さらにハードウェア命令を持つ CPU もある。

## 特性・トレードオフ

- **検出力**: 1ビット誤りと32ビット以下のバースト誤りは必ず検出できる。2ビット誤りも通常の長さのメッセージでは検出できるが、誤りの間隔が生成多項式の周期に達するほど長いメッセージでは検出できない場合がある
- **限界**: 偶然の一致は約 2^-32。改ざん検出には使えない(攻撃者は CRC を合わせるようデータを調整できる)
- **バリエーション**: 多項式・初期値・反転の有無で別物になる。CRC32C(Castagnoli)など互換性のない変種があるため、仕様の確認が要る

## よくある誤解

- CRC は暗号ではない。誤り検出専用で、完全性(改ざん検出)には MAC や暗号学的ハッシュが要る

## 実装例(バイト列のCRC32(IEEE)を返す)

```python
def crc32(data: bytes) -> int:
    crc = 0xFFFFFFFF
    for byte in data:
        crc ^= byte
        for _ in range(8):
            # 最下位ビットが1のときだけ多項式をXORする
            if crc & 1:
                crc = (crc >> 1) ^ 0xEDB88320
            else:
                crc >>= 1
    return crc ^ 0xFFFFFFFF
```

```typescript
function crc32(data: number[]): number {
  let crc = 0xffffffff;
  for (const byte of data) {
    crc ^= byte;
    for (let i = 0; i < 8; i++) {
      // 最下位ビットが1のときだけ多項式をXORする
      crc = crc & 1 ? (crc >>> 1) ^ 0xedb88320 : crc >>> 1;
    }
  }
  return (crc ^ 0xffffffff) >>> 0;
}
```

```cpp
#include <cstdint>
#include <vector>

uint32_t crc32(const std::vector<uint8_t>& data) {
    uint32_t crc = 0xFFFFFFFF;
    for (uint8_t byte : data) {
        crc ^= byte;
        for (int i = 0; i < 8; i++) {
            // 最下位ビットが1のときだけ多項式をXORする
            crc = (crc & 1) ? (crc >> 1) ^ 0xEDB88320 : crc >> 1;
        }
    }
    return crc ^ 0xFFFFFFFF;
}
```

```rust
fn crc32(data: &[u8]) -> u32 {
    let mut crc: u32 = 0xFFFF_FFFF;
    for &byte in data {
        crc ^= byte as u32;
        for _ in 0..8 {
            // 最下位ビットが1のときだけ多項式をXORする
            crc = if crc & 1 != 0 {
                (crc >> 1) ^ 0xEDB8_8320
            } else {
                crc >> 1
            };
        }
    }
    crc ^ 0xFFFF_FFFF
}
```

```csharp
static uint Crc32(byte[] data)
{
    uint crc = 0xFFFFFFFF;
    foreach (byte b in data)
    {
        crc ^= b;
        for (int i = 0; i < 8; i++)
        {
            // 最下位ビットが1のときだけ多項式をXORする
            crc = (crc & 1) != 0 ? (crc >> 1) ^ 0xEDB88320 : crc >> 1;
        }
    }
    return crc ^ 0xFFFFFFFF;
}
```
