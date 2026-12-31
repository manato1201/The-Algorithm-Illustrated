---
name: Elias delta 符号
category: 文字列
subcategory: 回文・圧縮その他
complexity: O(log n)
summary: 数の桁数も短く書いて、大きな数をガンマ符号より短くする符号。
---

## 概要

終わりの印がなくても、続けて書いた数を切り分けられる符号がほしい。ガンマ符号は桁数を 0 の並びで書くので、大きな数で長くなる。デルタ符号は、桁数そのものをガンマ符号で書く。1975 年にイライアスが示した。

## 仕組み

1. 数を 2 進数にし、桁数 L を数える
2. L をガンマ符号で書く(L の桁数 − 1 個の 0 と、L の 2 進数)
3. 最後に、もとの数の 2 進数から先頭の 1 を除いて書く

## 特性・トレードオフ

- **長さ**: log n + 2 log log n ほど
- **ガンマより短くなるのは**: 32 以上の数
- **使いどころ**: 転置インデックスの番号の差

## 実装例

`eliasDelta([1,3,10,17,100])` の結果は `["1","0101","00100010","001010001","00111100100"]`(図と同じ入力)。

```python
def binary(v: int) -> str:
    out = ""
    x = v
    while x > 0:
        out = ("1" if x % 2 == 1 else "0") + out
        x = x // 2
    return out


def elias_delta(values: list[int]) -> list[str]:
    out: list[str] = []
    for v in values:
        bits = binary(v)
        size = binary(len(bits))
        word = ""
        for i in range(1, len(size)):
            word += "0"
        word += size + bits[1:]
        out.append(word)
    return out
```

```typescript
function binary(v: number): string {
  let out = "";
  let x = v;
  while (x > 0) {
    out = (x % 2 === 1 ? "1" : "0") + out;
    x = Math.floor(x / 2);
  }
  return out;
}

function eliasDelta(values: number[]): string[] {
  const out: string[] = [];
  for (const v of values) {
    const bits = binary(v);
    const size = binary(bits.length);
    let word = "";
    for (let i = 1; i < size.length; i++) {
      word += "0";
    }
    word += size + bits.slice(1);
    out.push(word);
  }
  return out;
}
```

```cpp
#include <string>
#include <vector>

std::string binary(int v) {
    std::string out = "";
    int x = v;
    while (x > 0) {
        out = (x % 2 == 1 ? "1" : "0") + out;
        x = x / 2;
    }
    return out;
}

std::vector<std::string> eliasDelta(const std::vector<int>& values) {
    std::vector<std::string> out;
    for (int v : values) {
        std::string bits = binary(v);
        std::string size = binary((int)bits.size());
        std::string word = "";
        for (int i = 1; i < (int)size.size(); i++) {
            word += "0";
        }
        word += size + bits.substr(1);
        out.push_back(word);
    }
    return out;
}
```

```rust
fn binary(v: i32) -> String {
    let mut out = "".to_string();
    let mut x = v;
    while x > 0 {
        out = format!("{}{}", if x % 2 == 1 { "1".to_string() } else { "0".to_string() }, out);
        x = x / 2;
    }
    out
}

fn elias_delta(values: &[i32]) -> Vec<String> {
    let mut out: Vec<String> = vec![];
    for &v in values {
        let bits = binary(v);
        let size = binary(bits.len() as i32);
        let mut word = "".to_string();
        for i in 1..size.len() as i32 {
            word.push_str("0");
        }
        word.push_str(&format!("{}{}", size, bits[1..].to_string()));
        out.push(word.clone());
    }
    out
}
```

```csharp
static string Binary(int v)
{
    string @out = "";
    int x = v;
    while (x > 0)
    {
        @out = (x % 2 == 1 ? "1" : "0") + @out;
        x = x / 2;
    }
    return @out;
}

static List<string> EliasDelta(List<int> values)
{
    var @out = new List<string>();
    foreach (int v in values)
    {
        string bits = Binary(v);
        string size = Binary(bits.Length);
        string word = "";
        for (int i = 1; i < size.Length; i++)
        {
            word += "0";
        }
        word += size + bits.Substring(1);
        @out.Add(word);
    }
    return @out;
}
```
