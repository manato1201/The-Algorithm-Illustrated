---
name: Base64
category: 文字列
subcategory: 回文・圧縮その他
complexity: O(n)
summary: どんなデータも、64 種類の文字だけで書き表す。
---

## 概要

電子メールは昔、英語の文字しか安全に運べなかった。画像などを送るために、3 バイト(24 ビット)を 6 ビットずつ 4 つに切り直し、文字に置きかえる。長さは 3 分の 4 倍になるが、どこを通っても壊れない。

## 仕組み

1. 3 バイトをつなげて 24 ビットにする
2. 6 ビットずつ 4 つに切り、表の文字に置きかえる
3. 余りが出たら 0 を詰め、足りない文字の数だけ = を付ける

## 特性・トレードオフ

- **大きさ**: 約 1.33 倍になる
- **注意**: 暗号ではない。誰でも戻せる
- **使いどころ**: メールの添付、ウェブページへの画像の埋め込み

## 実装例

`base64([77,97,110,121],"ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/")` の結果は `"TWFueQ=="`(図と同じ入力)。

```python
def base64(bytes: list[int], table: str) -> str:
    out: list[str] = []
    for i in range(0, len(bytes), 3):
        left = len(bytes) - i
        v = bytes[i] * 65536 + (bytes[i + 1] * 256 if left > 1 else 0) + (bytes[i + 2] if left > 2 else 0)
        out.append(table[v // 262144])
        out.append(table[v // 4096 % 64])
        out.append(table[v // 64 % 64] if left > 1 else "=")
        out.append(table[v % 64] if left > 2 else "=")
    return "".join(out)
```

```typescript
function base64(bytes: number[], table: string): string {
  const out: string[] = [];
  for (let i = 0; i < bytes.length; i += 3) {
    const left = bytes.length - i;
    const v = bytes[i] * 65536 + (left > 1 ? bytes[i + 1] * 256 : 0) + (left > 2 ? bytes[i + 2] : 0);
    out.push(table[Math.floor(v / 262144)]);
    out.push(table[Math.floor(v / 4096) % 64]);
    out.push(left > 1 ? table[Math.floor(v / 64) % 64] : "=");
    out.push(left > 2 ? table[v % 64] : "=");
  }
  return out.join("");
}
```

```cpp
#include <string>
#include <vector>

std::string base64(const std::vector<int>& bytes, const std::string& table) {
    std::vector<char> out;
    for (int i = 0; i < (int)bytes.size(); i += 3) {
        int left = (int)bytes.size() - i;
        int v = bytes[i] * 65536 + (left > 1 ? bytes[i + 1] * 256 : 0) + (left > 2 ? bytes[i + 2] : 0);
        out.push_back(table[v / 262144]);
        out.push_back(table[v / 4096 % 64]);
        out.push_back(left > 1 ? table[v / 64 % 64] : '=');
        out.push_back(left > 2 ? table[v % 64] : '=');
    }
    return std::string(out.begin(), out.end());
}
```

```rust
fn base64(bytes: &[i32], table: &str) -> String {
    let mut out: Vec<char> = vec![];
    for i in (0..bytes.len() as i32).step_by(3) {
        let left = bytes.len() as i32 - i;
        let v = bytes[i as usize] * 65536 + (if left > 1 { bytes[(i + 1) as usize] * 256 } else { 0 }) + (if left > 2 { bytes[(i + 2) as usize] } else { 0 });
        out.push(table.as_bytes()[(v / 262144) as usize] as char);
        out.push(table.as_bytes()[(v / 4096 % 64) as usize] as char);
        out.push(if left > 1 { table.as_bytes()[(v / 64 % 64) as usize] as char } else { '=' });
        out.push(if left > 2 { table.as_bytes()[(v % 64) as usize] as char } else { '=' });
    }
    out.iter().collect::<String>()
}
```

```csharp
static string Base64(List<int> bytes, string table)
{
    var @out = new List<char>();
    for (int i = 0; i < bytes.Count; i += 3)
    {
        int left = bytes.Count - i;
        int v = bytes[i] * 65536 + (left > 1 ? bytes[i + 1] * 256 : 0) + (left > 2 ? bytes[i + 2] : 0);
        @out.Add(table[v / 262144]);
        @out.Add(table[v / 4096 % 64]);
        @out.Add(left > 1 ? table[v / 64 % 64] : '=');
        @out.Add(left > 2 ? table[v % 64] : '=');
    }
    return string.Concat(@out);
}
```
