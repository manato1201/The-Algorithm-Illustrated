---
name: アフィン暗号
category: 数論・暗号
subcategory: 暗号・鍵交換
complexity: O(n)
summary: 文字の番号 x を ax + b に変えて 26 で割る、シーザー暗号を広げた暗号。
---

## 概要

足すだけのシーザー暗号に掛け算を加えると、鍵が 312 通りに増える。ただし a が 26 と互いに素でないと、違う文字が同じ文字に重なって戻せなくなる。余りの世界の逆数が必要になる、よい例題。

## 仕組み

1. 鍵 a は 26 と互いに素な数を選ぶ
2. 番号 x を ax + b に変え、26 で割った余りを取る
3. 解くときは b を引いて、a の逆数を掛ける

## 特性・トレードオフ

- **鍵の数**: 12 × 26 = 312 通り
- **弱点**: 2 文字の対応が分かれば、連立方程式で鍵が解ける
- b だけならシーザー暗号、a だけなら乗法暗号

## 実装例

`affine("CIPHER",5,8)` の結果は `"SWFRCP"`(図と同じ入力)。

```python
def affine(plain: str, a: int, b: int) -> str:
    out: list[str] = []
    for c in plain:
        x = ord(c) - ord("A")
        y = (a * x + b) % 26
        out.append(chr(ord("A") + y))
    return "".join(out)
```

```typescript
function affine(plain: string, a: number, b: number): string {
  const out: string[] = [];
  for (const c of plain) {
    const x = c.charCodeAt(0) - "A".charCodeAt(0);
    const y = (a * x + b) % 26;
    out.push(String.fromCharCode("A".charCodeAt(0) + y));
  }
  return out.join("");
}
```

```cpp
#include <string>
#include <vector>

std::string affine(const std::string& plain, int a, int b) {
    std::vector<char> out;
    for (char c : plain) {
        int x = (int)c - (int)'A';
        int y = (a * x + b) % 26;
        out.push_back((char)((int)'A' + y));
    }
    return std::string(out.begin(), out.end());
}
```

```rust
fn affine(plain: &str, a: i32, b: i32) -> String {
    let mut out: Vec<char> = vec![];
    for c in plain.chars() {
        let x = c as i32 - 'A' as i32;
        let y = (a * x + b) % 26;
        out.push(('A' as i32 + y) as u8 as char);
    }
    out.iter().collect::<String>()
}
```

```csharp
static string Affine(string plain, int a, int b)
{
    var @out = new List<char>();
    foreach (char c in plain)
    {
        int x = (int)c - (int)'A';
        int y = (a * x + b) % 26;
        @out.Add((char)((int)'A' + y));
    }
    return string.Concat(@out);
}
```
