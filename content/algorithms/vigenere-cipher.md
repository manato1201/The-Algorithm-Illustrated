---
name: ヴィジュネル暗号
category: 数論・暗号
subcategory: 暗号・鍵交換
complexity: O(n)
summary: 合言葉の文字を順に使い、1 文字ごとに違う数だけずらす暗号。
---

## 概要

シーザー暗号は、E のようによく出る文字がそのまま目立つ。場所ごとにずらす数を変えれば、同じ文字が違う文字になり、出やすさがならされる。16 世紀に考えられ、300 年ほど「解けない暗号」と呼ばれた。

## 仕組み

1. 合言葉を、文の長さまで繰り返して並べる
2. 文字の番号に、合言葉の文字の番号を足す
3. 26 で割った余りを文字に戻す

## 特性・トレードオフ

- **弱点**: 合言葉の長さが分かれば、シーザー暗号の集まりに分けられる
- **解かれ方**: 同じ並びの間隔から長さを当てる(カシスキー検査)
- **極限**: 合言葉が文と同じ長さで使い捨てなら、解けない暗号になる

## 実装例

`vigenere("ATTACKATDAWN","LEMON")` の結果は `"LXFOPVEFRNHR"`(図と同じ入力)。

```python
def vigenere(plain: str, word: str) -> str:
    out: list[str] = []
    for i in range(len(plain)):
        shift = ord(word[i % len(word)]) - ord("A")
        out.append(chr(ord("A") + (ord(plain[i]) - ord("A") + shift) % 26))
    return "".join(out)
```

```typescript
function vigenere(plain: string, word: string): string {
  const out: string[] = [];
  for (let i = 0; i < plain.length; i++) {
    const shift = word[i % word.length].charCodeAt(0) - "A".charCodeAt(0);
    out.push(String.fromCharCode("A".charCodeAt(0) + (plain[i].charCodeAt(0) - "A".charCodeAt(0) + shift) % 26));
  }
  return out.join("");
}
```

```cpp
#include <string>
#include <vector>

std::string vigenere(const std::string& plain, const std::string& word) {
    std::vector<char> out;
    for (int i = 0; i < (int)plain.size(); i++) {
        int shift = (int)word[i % (int)word.size()] - (int)'A';
        out.push_back((char)((int)'A' + ((int)plain[i] - (int)'A' + shift) % 26));
    }
    return std::string(out.begin(), out.end());
}
```

```rust
fn vigenere(plain: &str, word: &str) -> String {
    let mut out: Vec<char> = vec![];
    for i in 0..plain.len() as i32 {
        let shift = (word.as_bytes()[(i % word.len() as i32) as usize] as char) as i32 - 'A' as i32;
        out.push(('A' as i32 + ((plain.as_bytes()[i as usize] as char) as i32 - 'A' as i32 + shift) % 26) as u8 as char);
    }
    out.iter().collect::<String>()
}
```

```csharp
static string Vigenere(string plain, string word)
{
    var @out = new List<char>();
    for (int i = 0; i < plain.Length; i++)
    {
        int shift = (int)word[i % word.Length] - (int)'A';
        @out.Add((char)((int)'A' + ((int)plain[i] - (int)'A' + shift) % 26));
    }
    return string.Concat(@out);
}
```
