---
name: シーザー暗号
category: 数論・暗号
subcategory: 暗号・鍵交換
complexity: O(n)
summary: 文字をアルファベット順に決まった数だけずらす、最も古い暗号の 1 つ。
---

## 概要

紀元前のローマで、カエサルが伝令の手紙に使ったと伝えられる。読めない形にするだけで十分だった時代の工夫。鍵は 25 通りしかなく、全部試せば解けてしまうので、いまは暗号の考え方を学ぶ入り口として使われる。

## 仕組み

1. 文字を 0〜25 の番号に直す
2. 鍵の数だけ足し、26 で割った余りを取る
3. 番号を文字に戻す。解くときは同じ数だけ引く

## 特性・トレードオフ

- **計算量**: 文字数に比例
- **弱点**: 鍵が 25 通り。文字の出やすさも、そのまま残る
- **名残**: ROT13 は鍵が 13 で、2 回かけるともとに戻る

## 実装例

`caesar("ATTACKATDAWN",3)` の結果は `"DWWDFNDWGDZQ"`(図と同じ入力)。

```python
def caesar(plain: str, key: int) -> str:
    out: list[str] = []
    for i in range(len(plain)):
        v = (ord(plain[i]) - ord("A") + key) % 26
        out.append(chr(ord("A") + v))
    return "".join(out)
```

```typescript
function caesar(plain: string, key: number): string {
  const out: string[] = [];
  for (let i = 0; i < plain.length; i++) {
    const v = (plain[i].charCodeAt(0) - "A".charCodeAt(0) + key) % 26;
    out.push(String.fromCharCode("A".charCodeAt(0) + v));
  }
  return out.join("");
}
```

```cpp
#include <string>
#include <vector>

std::string caesar(const std::string& plain, int key) {
    std::vector<char> out;
    for (int i = 0; i < (int)plain.size(); i++) {
        int v = ((int)plain[i] - (int)'A' + key) % 26;
        out.push_back((char)((int)'A' + v));
    }
    return std::string(out.begin(), out.end());
}
```

```rust
fn caesar(plain: &str, key: i32) -> String {
    let mut out: Vec<char> = vec![];
    for i in 0..plain.len() as i32 {
        let v = ((plain.as_bytes()[i as usize] as char) as i32 - 'A' as i32 + key) % 26;
        out.push(('A' as i32 + v) as u8 as char);
    }
    out.iter().collect::<String>()
}
```

```csharp
static string Caesar(string plain, int key)
{
    var @out = new List<char>();
    for (int i = 0; i < plain.Length; i++)
    {
        int v = ((int)plain[i] - (int)'A' + key) % 26;
        @out.Add((char)((int)'A' + v));
    }
    return string.Concat(@out);
}
```
