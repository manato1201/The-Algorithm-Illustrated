---
name: Elias gamma符号
category: 文字列
subcategory: 回文・圧縮その他
complexity: O(出力ビット数)(値の個数と大きさに依存)
summary: 正整数のビット長を単進符号で前置し、その後に二進表記を書く、パラメータ不要の普遍符号。
---

## 概要

値の分布が分からない、あるいは小さい値が多いことが分かっているだけの場面では、パラメータ調整の要らない符号が便利である。Elias gamma符号は、正整数の二進表記のビット長を0の個数で伝え、その後に二進表記そのものを書く。値が大きいほど符号は長くなるが、どんな正整数でも有限の符号で表せる普遍符号であり、転置索引の圧縮などで使われてきた。

## 仕組み

1. **ビット長**: 値`v`の二進表記のビット長を`L`とする(例: 5は101で`L=3`)
2. **前置部**: `0`を`L-1`個並べる。これで復号側は本体のビット長を知ることができる
3. **本体**: `v`の二進表記をそのまま書く。先頭ビットは必ず1なので、省略する変種もある(その場合は復号時に先頭の1を補って読む)
4. **復号**: 先頭の0の個数を数え、続く`L`ビットを値として読む。区切りなしに連続して読める

## 特性・トレードオフ

- **符号長**: 値vに対して`2 x floor(log2(v)) + 1`ビット。小さい値ほど短い
- **パラメータ不要**: 分布の事前知識なしに使える反面、分布が分かっている場合はGolomb符号などに劣る
- **普遍性**: どんな正整数でも符号化でき、接頭辞符号なので連結しても一意に復号できる
- **使いどころ**: 転置索引の文書ID差分や出現位置の圧縮、整数列の簡易な圧縮

## 使うときの注意

- 0は符号化できないため、0を含む列は全要素に1を足すなどの変換が要る。下の実装に0を渡すと正しい符号にならない
- 大きな値では符号長が値の対数の2倍になり、固定長より長くなることがある

## 実装例

値[1, 2, 3, 5, 9]を符号化し、ビット列を返す形で実装する。

```python
def elias_gamma_encode(values: list[int]) -> str:
    parts = []
    for v in values:
        binary = format(v, "b")
        parts.append("0" * (len(binary) - 1) + binary)
    return "".join(parts)


def elias_gamma_decode(bits: str) -> list[int]:
    values = []
    pos = 0
    while pos < len(bits):
        zeros = 0
        while bits[pos] == "0":
            zeros += 1
            pos += 1
        values.append(int(bits[pos:pos + zeros + 1], 2))
        pos += zeros + 1
    return values
```

```typescript
function eliasGammaEncode(values: number[]): string {
  let out = "";
  for (const v of values) {
    const binary = v.toString(2);
    out += `${"0".repeat(binary.length - 1)}${binary}`;
  }
  return out;
}

function eliasGammaDecode(bits: string): number[] {
  const values: number[] = [];
  let pos = 0;
  while (pos < bits.length) {
    let zeros = 0;
    while (bits[pos] === "0") {
      zeros++;
      pos++;
    }
    values.push(parseInt(bits.slice(pos, pos + zeros + 1), 2));
    pos += zeros + 1;
  }
  return values;
}
```

```cpp
#include <string>
#include <vector>

std::string eliasGammaEncode(const std::vector<int>& values) {
    std::string out;
    for (int v : values) {
        std::string binary;
        for (int x = v; x > 0; x >>= 1) {
            binary = char('0' + (x & 1)) + binary;
        }
        out += std::string(binary.size() - 1, '0') + binary;
    }
    return out;
}

std::vector<int> eliasGammaDecode(const std::string& bits) {
    std::vector<int> values;
    size_t pos = 0;
    while (pos < bits.size()) {
        int zeros = 0;
        while (bits[pos] == '0') {
            zeros++;
            pos++;
        }
        int value = 0;
        for (int i = 0; i < zeros + 1; i++) {
            value = (value << 1) + (bits[pos++] - '0');
        }
        values.push_back(value);
    }
    return values;
}
```

```rust
fn elias_gamma_encode(values: &[u32]) -> String {
    let mut out = String::new();
    for &v in values {
        let binary = format!("{:b}", v);
        out.push_str(&"0".repeat(binary.len() - 1));
        out.push_str(&binary);
    }
    out
}

fn elias_gamma_decode(bits: &str) -> Vec<u32> {
    let bytes = bits.as_bytes();
    let mut values = Vec::new();
    let mut pos = 0;
    while pos < bytes.len() {
        let mut zeros = 0;
        while bytes[pos] == b'0' {
            zeros += 1;
            pos += 1;
        }
        let mut value = 0u32;
        for _ in 0..zeros + 1 {
            value = (value << 1) + (bytes[pos] - b'0') as u32;
            pos += 1;
        }
        values.push(value);
    }
    values
}
```

```csharp
using System;
using System.Collections.Generic;

static class EliasGamma
{
    public static string Encode(int[] values)
    {
        string outBits = "";
        foreach (int v in values)
        {
            string binary = Convert.ToString(v, 2);
            outBits += new string('0', binary.Length - 1) + binary;
        }
        return outBits;
    }

    public static List<int> Decode(string bits)
    {
        var values = new List<int>();
        int pos = 0;
        while (pos < bits.Length)
        {
            int zeros = 0;
            while (bits[pos] == '0')
            {
                zeros++;
                pos++;
            }
            int value = 0;
            for (int i = 0; i < zeros + 1; i++)
            {
                value = (value << 1) + (bits[pos++] - '0');
            }
            values.Add(value);
        }
        return values;
    }
}
```
