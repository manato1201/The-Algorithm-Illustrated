---
name: Golomb-Rice符号
category: 文字列
subcategory: 回文・圧縮その他
complexity: O(出力ビット数)(値の個数と大きさに依存)
summary: 非負整数を商の単進符号と剰余の固定長ビットに分けて書く符号で、小さい値が多い幾何分布的なデータに適する。
---

## 概要

予測残差のように「小さい値が圧倒的に多い」整数列では、固定長で書くのは無駄が大きい。Golomb符号は値をパラメータで割り、商を単進符号(1を並べて0で止める)、剰余を短いビット列で書くことで、小さい値ほど短い符号を与える。割る数を2の冪に限ったRice符号は、商と剰余がビットシフトとマスクで求まるため実装が速く、音声圧縮などで使われる。

## 仕組み

1. **分割**: パラメータ`k`に対して、値`v`を商`q = v / 2^k`と剰余`r = v mod 2^k`に分ける
2. **商の符号化**: `1`を`q`個並べ、最後に`0`を置く単進符号で書く
3. **剰余の符号化**: `r`を`k`ビット固定長で書く
4. **復号**: `1`の個数を数えて商を得て、続く`k`ビットを剰余として値を復元する。区切りなしに連続して読める接頭辞符号になっている

## 特性・トレードオフ

- **計算量**: 商と剰余の計算はシフトとマスクのみだが、単進符号部分を書き出す分、全体の処理量は出力ビット数に比例する。大きな値では商の分だけ長くなる
- **適する分布**: 幾何分布に近い列で最適に近く、パラメータkは平均値の大きさに合わせて選ぶ
- **Golomb符号との関係**: 割る数が2の冪でない一般形がGolomb符号で、剰余の書き方に工夫が要る
- **使いどころ**: FLACなどの音声圧縮の残差符号化、画像の予測残差

## 使うときの注意

- 大きな値が混ざると単進符号部分が長くなり、かえって膨らむ。分布に合ったkの選択や、適応的な切り替えが要る
- 負の値はジグザグ変換などで非負整数に写してから符号化する

## 実装例

値[5, 2, 9, 0, 7]をk=2で符号化し、ビット列を返す形で実装する。

```python
def golomb_rice_encode(values: list[int], k: int) -> str:
    parts = []
    for v in values:
        q, r = divmod(v, 1 << k)
        parts.append("1" * q + "0" + format(r, f"0{k}b"))
    return "".join(parts)


def golomb_rice_decode(bits: str, k: int) -> list[int]:
    values = []
    pos = 0
    while pos < len(bits):
        q = 0
        while bits[pos] == "1":
            q += 1
            pos += 1
        pos += 1  # 区切りの0
        r = int(bits[pos:pos + k], 2) if k > 0 else 0
        pos += k
        values.append((q << k) + r)
    return values
```

```typescript
function golombRiceEncode(values: number[], k: number): string {
  let out = "";
  for (const v of values) {
    const q = Math.floor(v / 2 ** k);
    const r = v % 2 ** k;
    out += `${"1".repeat(q)}0${r.toString(2).padStart(k, "0")}`;
  }
  return out;
}

function golombRiceDecode(bits: string, k: number): number[] {
  const values: number[] = [];
  let pos = 0;
  while (pos < bits.length) {
    let q = 0;
    while (bits[pos] === "1") {
      q++;
      pos++;
    }
    pos++; // 区切りの0
    const r = k > 0 ? parseInt(bits.slice(pos, pos + k), 2) : 0;
    pos += k;
    values.push((q << k) + r);
  }
  return values;
}
```

```cpp
#include <string>
#include <vector>

std::string golombRiceEncode(const std::vector<int>& values, int k) {
    std::string out;
    for (int v : values) {
        int q = v >> k;
        int r = v & ((1 << k) - 1);
        out += std::string(q, '1') + "0";
        for (int i = k - 1; i >= 0; i--) {
            out += ((r >> i) & 1) ? '1' : '0';
        }
    }
    return out;
}

std::vector<int> golombRiceDecode(const std::string& bits, int k) {
    std::vector<int> values;
    size_t pos = 0;
    while (pos < bits.size()) {
        int q = 0;
        while (bits[pos] == '1') {
            q++;
            pos++;
        }
        pos++;  // 区切りの0
        int r = 0;
        for (int i = 0; i < k; i++) {
            r = (r << 1) + (bits[pos++] - '0');
        }
        values.push_back((q << k) + r);
    }
    return values;
}
```

```rust
fn golomb_rice_encode(values: &[u32], k: u32) -> String {
    let mut out = String::new();
    for &v in values {
        let q = v >> k;
        let r = v & ((1 << k) - 1);
        out.push_str(&"1".repeat(q as usize));
        out.push('0');
        out.push_str(&format!("{:0width$b}", r, width = k as usize));
    }
    out
}

fn golomb_rice_decode(bits: &str, k: u32) -> Vec<u32> {
    let bytes = bits.as_bytes();
    let mut values = Vec::new();
    let mut pos = 0;
    while pos < bytes.len() {
        let mut q = 0u32;
        while bytes[pos] == b'1' {
            q += 1;
            pos += 1;
        }
        pos += 1; // 区切りの0
        let mut r = 0u32;
        for _ in 0..k {
            r = (r << 1) + (bytes[pos] - b'0') as u32;
            pos += 1;
        }
        values.push((q << k) + r);
    }
    values
}
```

```csharp
using System.Collections.Generic;

static class GolombRice
{
    public static string Encode(int[] values, int k)
    {
        string outBits = "";
        foreach (int v in values)
        {
            int q = v >> k;
            int r = v & ((1 << k) - 1);
            outBits += new string('1', q) + "0";
            for (int i = k - 1; i >= 0; i--)
            {
                outBits += ((r >> i) & 1) == 1 ? '1' : '0';
            }
        }
        return outBits;
    }

    public static List<int> Decode(string bits, int k)
    {
        var values = new List<int>();
        int pos = 0;
        while (pos < bits.Length)
        {
            int q = 0;
            while (bits[pos] == '1')
            {
                q++;
                pos++;
            }
            pos++; // 区切りの0
            int r = 0;
            for (int i = 0; i < k; i++)
            {
                r = (r << 1) + (bits[pos++] - '0');
            }
            values.Add((q << k) + r);
        }
        return values;
    }
}
```
