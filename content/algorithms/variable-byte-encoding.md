---
name: 可変長バイト符号化
category: 文字列
subcategory: 回文・圧縮その他
complexity: O(出力バイト数)(値の個数と大きさに依存)
summary: 非負整数を7ビットずつのグループに分け、継続ビット付きのバイト列として書く、バイト単位で扱いやすい整数列圧縮。
---

## 概要

ビット単位の符号は圧縮率が高い反面、読み書きが煩雑になる。可変長バイト符号化は、値を7ビットずつのグループに分け、各バイトの最上位ビットを「まだ続くか」の印に使うことで、バイト単位のまま小さい値を短く書く。転置索引の文書ID差分のように小さい数が多い列で、速度と圧縮率のバランスが良い方法として使われてきた。

## 仕組み

1. **グループ分割**: 値を7ビットずつのグループに分ける(例: 300は`2`と`44`)
2. **継続ビット**: 上位グループから順に書き、最後以外のバイトには最上位ビット1を立てる。最後のバイトだけ最上位ビットが0
3. **復号**: 最上位ビットが0のバイトが来るまで読み、下位7ビットずつを連結して値を復元する
4. 127以下の値は1バイト、16383以下は2バイトで表せる

## 特性・トレードオフ

- **計算量**: 処理量は出力バイト数に比例し、バイト単位の処理のため高速
- **圧縮率**: 小さい値ではビット単位の符号(Elias gammaなど)より長くなることが多い(例: 5はElias gammaで5ビット、可変長バイトでは8ビット)が、値によっては逆転する(127は13ビット対8ビット)。実装と速度で勝るのが利点
- **差分との相性**: 昇順のID列を差分に変換すると小さい数が増え、圧縮が効く
- **使いどころ**: 検索エンジンの転置索引、Protocol Buffersのvarintなど

## 使うときの注意

- グループの並び順(上位からか下位からか)は方式により異なる。Protocol Buffersのvarintは下位グループから書く
- 負の値はジグザグ変換などで非負整数に写してから符号化する(Protocol Buffersでも、符号付き型のsint32/sint64がジグザグ変換を使う)

## 実装例

値[5, 300, 16384, 127]を符号化し、バイト列[5, 130, 44, 129, 128, 0, 127]を返す形で実装する(上位グループから書く方式)。

```python
def variable_byte_encode(values: list[int]) -> list[int]:
    out = []
    for v in values:
        groups = []
        x = v
        while True:
            groups.append(x & 0x7F)
            x >>= 7
            if x == 0:
                break
        groups.reverse()  # 上位グループから書く
        for i, g in enumerate(groups):
            out.append(g | 0x80 if i < len(groups) - 1 else g)
    return out


def variable_byte_decode(data: list[int]) -> list[int]:
    values = []
    value = 0
    for byte in data:
        value = (value << 7) | (byte & 0x7F)
        if not byte & 0x80:  # 継続ビットが0なら値の終わり
            values.append(value)
            value = 0
    return values
```

```typescript
function variableByteEncode(values: number[]): number[] {
  const out: number[] = [];
  for (const v of values) {
    const groups: number[] = [];
    let x = v;
    do {
      groups.unshift(x & 0x7f);
      x = Math.floor(x / 128);
    } while (x > 0);
    groups.forEach((g, i) => {
      out.push(i < groups.length - 1 ? g | 0x80 : g);
    });
  }
  return out;
}

function variableByteDecode(data: number[]): number[] {
  const values: number[] = [];
  let value = 0;
  for (const byte of data) {
    value = (value << 7) | (byte & 0x7f);
    if ((byte & 0x80) === 0) {
      values.push(value);
      value = 0;
    }
  }
  return values;
}
```

```cpp
#include <algorithm>
#include <vector>

std::vector<int> variableByteEncode(const std::vector<int>& values) {
    std::vector<int> out;
    for (int v : values) {
        std::vector<int> groups;
        int x = v;
        do {
            groups.push_back(x & 0x7F);
            x >>= 7;
        } while (x > 0);
        std::reverse(groups.begin(), groups.end());  // 上位グループから書く
        for (size_t i = 0; i < groups.size(); i++) {
            out.push_back(i + 1 < groups.size() ? groups[i] | 0x80
                                                : groups[i]);
        }
    }
    return out;
}

std::vector<int> variableByteDecode(const std::vector<int>& data) {
    std::vector<int> values;
    int value = 0;
    for (int byte : data) {
        value = (value << 7) | (byte & 0x7F);
        if ((byte & 0x80) == 0) {  // 継続ビットが0なら値の終わり
            values.push_back(value);
            value = 0;
        }
    }
    return values;
}
```

```rust
fn variable_byte_encode(values: &[u32]) -> Vec<u8> {
    let mut out = Vec::new();
    for &v in values {
        let mut groups = Vec::new();
        let mut x = v;
        loop {
            groups.push((x & 0x7F) as u8);
            x >>= 7;
            if x == 0 {
                break;
            }
        }
        groups.reverse(); // 上位グループから書く
        for (i, g) in groups.iter().enumerate() {
            out.push(if i + 1 < groups.len() { g | 0x80 } else { *g });
        }
    }
    out
}

fn variable_byte_decode(data: &[u8]) -> Vec<u32> {
    let mut values = Vec::new();
    let mut value = 0u32;
    for &byte in data {
        value = (value << 7) | (byte & 0x7F) as u32;
        if byte & 0x80 == 0 {
            // 継続ビットが0なら値の終わり
            values.push(value);
            value = 0;
        }
    }
    values
}
```

```csharp
using System.Collections.Generic;

static class VariableByte
{
    public static List<int> Encode(int[] values)
    {
        var outBytes = new List<int>();
        foreach (int v in values)
        {
            var groups = new List<int>();
            int x = v;
            do
            {
                groups.Add(x & 0x7F);
                x >>= 7;
            } while (x > 0);
            groups.Reverse(); // 上位グループから書く
            for (int i = 0; i < groups.Count; i++)
            {
                outBytes.Add(i + 1 < groups.Count ? groups[i] | 0x80 : groups[i]);
            }
        }
        return outBytes;
    }

    public static List<int> Decode(List<int> data)
    {
        var values = new List<int>();
        int value = 0;
        foreach (int b in data)
        {
            value = (value << 7) | (b & 0x7F);
            if ((b & 0x80) == 0) // 継続ビットが0なら値の終わり
            {
                values.Add(value);
                value = 0;
            }
        }
        return values;
    }
}
```
