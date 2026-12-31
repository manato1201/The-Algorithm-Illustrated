---
name: ヒル暗号
category: 数論・暗号
subcategory: 暗号・鍵交換
complexity: O(n × k)
summary: 文字を数の組と見て、行列を掛けて変える暗号。
---

## 概要

1929 年、暗号に初めて線形代数を持ち込んだ。1 文字を変えると組の全部が変わるので、文字の出やすさが隠れる。ただし行列の掛け算は 1 次式なので、文と暗号文の組がいくつか分かれば、連立方程式で鍵が求まる。

## 仕組み

1. 文字を 2 つずつの組にし、番号の縦の並びにする
2. 鍵の行列を掛け、26 で割った余りを取る
3. 解くときは、26 の世界での逆行列を掛ける

## 特性・トレードオフ

- **鍵の条件**: 行列式が 26 と互いに素
- **長所**: 混ぜる力(1 文字の変化が広がる)が強い
- **弱点**: 1 次式だけでできている。AES は、これに曲がった置きかえを足している

## 実装例

`hill("HELP",[[3,3],[2,5]])` の結果は `"HIAT"`(図と同じ入力)。

```python
def hill(plain: str, key: list[list[int]]) -> str:
    out: list[str] = []
    for i in range(0, len(plain), 2):
        x = ord(plain[i]) - ord("A")
        y = ord(plain[i + 1]) - ord("A")
        for row in key:
            out.append(chr(ord("A") + (row[0] * x + row[1] * y) % 26))
    return "".join(out)
```

```typescript
function hill(plain: string, key: number[][]): string {
  const out: string[] = [];
  for (let i = 0; i < plain.length; i += 2) {
    const x = plain[i].charCodeAt(0) - "A".charCodeAt(0);
    const y = plain[i + 1].charCodeAt(0) - "A".charCodeAt(0);
    for (const row of key) {
      out.push(String.fromCharCode("A".charCodeAt(0) + (row[0] * x + row[1] * y) % 26));
    }
  }
  return out.join("");
}
```

```cpp
#include <string>
#include <vector>

std::string hill(const std::string& plain, const std::vector<std::vector<int>>& key) {
    std::vector<char> out;
    for (int i = 0; i < (int)plain.size(); i += 2) {
        int x = (int)plain[i] - (int)'A';
        int y = (int)plain[i + 1] - (int)'A';
        for (const std::vector<int>& row : key) {
            out.push_back((char)((int)'A' + (row[0] * x + row[1] * y) % 26));
        }
    }
    return std::string(out.begin(), out.end());
}
```

```rust
fn hill(plain: &str, key: &[Vec<i32>]) -> String {
    let mut out: Vec<char> = vec![];
    for i in (0..plain.len() as i32).step_by(2) {
        let x = (plain.as_bytes()[i as usize] as char) as i32 - 'A' as i32;
        let y = (plain.as_bytes()[(i + 1) as usize] as char) as i32 - 'A' as i32;
        for row in key {
            out.push(('A' as i32 + (row[0] * x + row[1] * y) % 26) as u8 as char);
        }
    }
    out.iter().collect::<String>()
}
```

```csharp
static string Hill(string plain, List<List<int>> key)
{
    var @out = new List<char>();
    for (int i = 0; i < plain.Length; i += 2)
    {
        int x = (int)plain[i] - (int)'A';
        int y = (int)plain[i + 1] - (int)'A';
        foreach (List<int> row in key)
        {
            @out.Add((char)((int)'A' + (row[0] * x + row[1] * y) % 26));
        }
    }
    return string.Concat(@out);
}
```
