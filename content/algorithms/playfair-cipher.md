---
name: プレイフェア暗号
category: 数論・暗号
subcategory: 暗号・鍵交換
complexity: O(n)
summary: "5×5 の文字の表を使い、2 文字ずつまとめて置きかえる暗号。"
---

## 概要

1 文字ずつの置きかえは、文字の出やすさから破られる。2 文字の組なら 600 通りほどあり、統計がずっと取りにくい。1854 年に考えられ、紙と鉛筆だけで使えたので、戦場の暗号として長く使われた。

## 仕組み

1. 合言葉から 5×5 の表を作る(I と J は同じ)
2. 2 文字が違う行・違う列なら、長方形の反対の角の文字にする
3. 同じ行なら右どなり、同じ列なら下どなりの文字にする

## 特性・トレードオフ

- **下ごしらえ**: 同じ文字が並ぶ組には X をはさむ
- **弱点**: 2 文字の組の出やすさは残る
- **新しさ**: 文字の組をまとめて変えた、最初の実用的な暗号

## 実装例

`playfair("HIDETHEGOLDX","MONARCHYBDEFGIKLPQSTUVWXZ")` の結果は `"BFCKPDFIMPBZ"`(図と同じ入力)。

```python
def playfair(plain: str, table: str) -> str:
    out: list[str] = []
    for i in range(0, len(plain), 2):
        a = table.index(plain[i])
        b = table.index(plain[i + 1])
        r = a // 5
        c = a % 5
        q = b // 5
        d = b % 5
        if r == q:
            c = (c + 1) % 5
            d = (d + 1) % 5
        elif c == d:
            r = (r + 1) % 5
            q = (q + 1) % 5
        else:
            t = c
            c = d
            d = t
        out.append(table[r * 5 + c])
        out.append(table[q * 5 + d])
    return "".join(out)
```

```typescript
function playfair(plain: string, table: string): string {
  const out: string[] = [];
  for (let i = 0; i < plain.length; i += 2) {
    const a = table.indexOf(plain[i]);
    const b = table.indexOf(plain[i + 1]);
    let r = Math.floor(a / 5);
    let c = a % 5;
    let q = Math.floor(b / 5);
    let d = b % 5;
    if (r === q) {
      c = (c + 1) % 5;
      d = (d + 1) % 5;
    } else if (c === d) {
      r = (r + 1) % 5;
      q = (q + 1) % 5;
    } else {
      const t = c;
      c = d;
      d = t;
    }
    out.push(table[r * 5 + c]);
    out.push(table[q * 5 + d]);
  }
  return out.join("");
}
```

```cpp
#include <algorithm>
#include <string>
#include <vector>

std::string playfair(const std::string& plain, const std::string& table) {
    std::vector<char> out;
    for (int i = 0; i < (int)plain.size(); i += 2) {
        int a = (int)(std::find(table.begin(), table.end(), plain[i]) - table.begin());
        int b = (int)(std::find(table.begin(), table.end(), plain[i + 1]) - table.begin());
        int r = a / 5;
        int c = a % 5;
        int q = b / 5;
        int d = b % 5;
        if (r == q) {
            c = (c + 1) % 5;
            d = (d + 1) % 5;
        } else if (c == d) {
            r = (r + 1) % 5;
            q = (q + 1) % 5;
        } else {
            int t = c;
            c = d;
            d = t;
        }
        out.push_back(table[r * 5 + c]);
        out.push_back(table[q * 5 + d]);
    }
    return std::string(out.begin(), out.end());
}
```

```rust
fn playfair(plain: &str, table: &str) -> String {
    let mut out: Vec<char> = vec![];
    for i in (0..plain.len() as i32).step_by(2) {
        let a = table.find(plain.as_bytes()[i as usize] as char).unwrap() as i32;
        let b = table.find(plain.as_bytes()[(i + 1) as usize] as char).unwrap() as i32;
        let mut r = a / 5;
        let mut c = a % 5;
        let mut q = b / 5;
        let mut d = b % 5;
        if r == q {
            c = (c + 1) % 5;
            d = (d + 1) % 5;
        } else if c == d {
            r = (r + 1) % 5;
            q = (q + 1) % 5;
        } else {
            let t = c;
            c = d;
            d = t;
        }
        out.push(table.as_bytes()[(r * 5 + c) as usize] as char);
        out.push(table.as_bytes()[(q * 5 + d) as usize] as char);
    }
    out.iter().collect::<String>()
}
```

```csharp
static string Playfair(string plain, string table)
{
    var @out = new List<char>();
    for (int i = 0; i < plain.Length; i += 2)
    {
        int a = table.IndexOf(plain[i]);
        int b = table.IndexOf(plain[i + 1]);
        int r = a / 5;
        int c = a % 5;
        int q = b / 5;
        int d = b % 5;
        if (r == q)
        {
            c = (c + 1) % 5;
            d = (d + 1) % 5;
        }
        else if (c == d)
        {
            r = (r + 1) % 5;
            q = (q + 1) % 5;
        }
        else
        {
            int t = c;
            c = d;
            d = t;
        }
        @out.Add(table[r * 5 + c]);
        @out.Add(table[q * 5 + d]);
    }
    return string.Concat(@out);
}
```
