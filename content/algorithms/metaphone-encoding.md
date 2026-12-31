---
name: メタフォン
category: 自然言語処理
subcategory: トークン化・前処理
complexity: O(文字数)
summary: 英語のつづりを発音に近い記号へ直し、書き方の違う同じ音の名前を見つける。
---

## 概要

名前は、聞こえたとおりに書くと何通りにもつづられる。1918 年の Soundex は字ごとの番号だけで、「ph」が「f」と読まれることも知らない。1990 年、フィリップスは英語の読み方のきまりを取り入れ、より正確に音で探せるようにした。

## 仕組み

1. 読まない字(kn の k など)や、2 字で 1 つの音になる組を直す
2. 同じ音の子音を、1 つの記号にそろえる
3. 先頭以外の母音を落とす

## 特性・トレードオフ

- **計算量**: 文字数に比例
- **使いどころ**: 名簿の検索、つづり間違いの候補

## 実装例

`metaphone(["knight","nite","phone","fone","thick","smith"])` の結果は `["nt","nt","fn","fn","0k","sm0"]`(図と同じ入力)。

```python
def metaphone(words: list[str]) -> list[str]:
    out: list[str] = []
    for w in words:
        s = list(w)
        code: list[str] = []
        i = 0
        while i < len(s):
            c = s[i]
            next_ = s[i + 1] if i + 1 < len(s) else "-"
            step = 1
            put = c
            if i == 0 and c == "k" and next_ == "n":
                put = "-"
            elif c == "p" and next_ == "h":
                put = "f"
                step = 2
            elif c == "t" and next_ == "h":
                put = "0"
                step = 2
            elif c == "g" and next_ == "h":
                put = "-"
                step = 2
            elif c == "c":
                put = "-" if next_ == "k" else "k"
            elif (c == "a" or c == "e" or c == "i" or c == "o" or c == "u") and i > 0:
                put = "-"
            if put != "-" and (len(code) == 0 or code[len(code) - 1] != put):
                code.append(put)
            i += step
        out.append("".join(code))
    return out
```

```typescript
function metaphone(words: string[]): string[] {
  const out: string[] = [];
  for (const w of words) {
    const s = [...w];
    const code: string[] = [];
    let i = 0;
    while (i < s.length) {
      const c = s[i];
      const next = i + 1 < s.length ? s[i + 1] : "-";
      let step = 1;
      let put = c;
      if (i === 0 && c === "k" && next === "n") {
        put = "-";
      } else if (c === "p" && next === "h") {
        put = "f";
        step = 2;
      } else if (c === "t" && next === "h") {
        put = "0";
        step = 2;
      } else if (c === "g" && next === "h") {
        put = "-";
        step = 2;
      } else if (c === "c") {
        put = next === "k" ? "-" : "k";
      } else if ((c === "a" || c === "e" || c === "i" || c === "o" || c === "u") && i > 0) {
        put = "-";
      }
      if (put !== "-" && (code.length === 0 || code[code.length - 1] !== put)) {
        code.push(put);
      }
      i += step;
    }
    out.push(code.join(""));
  }
  return out;
}
```

```cpp
#include <string>
#include <vector>

std::vector<std::string> metaphone(const std::vector<std::string>& words) {
    std::vector<std::string> out;
    for (const std::string& w : words) {
        std::vector<char> s = std::vector<char>(w.begin(), w.end());
        std::vector<char> code;
        int i = 0;
        while (i < (int)s.size()) {
            char c = s[i];
            char next = i + 1 < (int)s.size() ? s[i + 1] : '-';
            int step = 1;
            char put = c;
            if (i == 0 && c == 'k' && next == 'n') {
                put = '-';
            } else if (c == 'p' && next == 'h') {
                put = 'f';
                step = 2;
            } else if (c == 't' && next == 'h') {
                put = '0';
                step = 2;
            } else if (c == 'g' && next == 'h') {
                put = '-';
                step = 2;
            } else if (c == 'c') {
                put = next == 'k' ? '-' : 'k';
            } else if ((c == 'a' || c == 'e' || c == 'i' || c == 'o' || c == 'u') && i > 0) {
                put = '-';
            }
            if (put != '-' && ((int)code.size() == 0 || code[(int)code.size() - 1] != put)) {
                code.push_back(put);
            }
            i += step;
        }
        out.push_back(std::string(code.begin(), code.end()));
    }
    return out;
}
```

```rust
fn metaphone(words: &[String]) -> Vec<String> {
    let mut out: Vec<String> = vec![];
    for w in words {
        let s = w.chars().collect::<Vec<char>>();
        let mut code: Vec<char> = vec![];
        let mut i: i32 = 0;
        while i < s.len() as i32 {
            let c = s[i as usize];
            let next = if i + 1 < s.len() as i32 { s[(i + 1) as usize] } else { '-' };
            let mut step: i32 = 1;
            let mut put = c;
            if i == 0 && c == 'k' && next == 'n' {
                put = '-';
            } else if c == 'p' && next == 'h' {
                put = 'f';
                step = 2;
            } else if c == 't' && next == 'h' {
                put = '0';
                step = 2;
            } else if c == 'g' && next == 'h' {
                put = '-';
                step = 2;
            } else if c == 'c' {
                put = if next == 'k' { '-' } else { 'k' };
            } else if (c == 'a' || c == 'e' || c == 'i' || c == 'o' || c == 'u') && i > 0 {
                put = '-';
            }
            if put != '-' && (code.len() as i32 == 0 || code[(code.len() as i32 - 1) as usize] != put) {
                code.push(put);
            }
            i += step;
        }
        out.push(code.iter().collect::<String>());
    }
    out
}
```

```csharp
static List<string> Metaphone(List<string> words)
{
    var @out = new List<string>();
    foreach (string w in words)
    {
        List<char> s = w.ToList();
        var code = new List<char>();
        int i = 0;
        while (i < s.Count)
        {
            char c = s[i];
            char next = i + 1 < s.Count ? s[i + 1] : '-';
            int step = 1;
            char put = c;
            if (i == 0 && c == 'k' && next == 'n')
            {
                put = '-';
            }
            else if (c == 'p' && next == 'h')
            {
                put = 'f';
                step = 2;
            }
            else if (c == 't' && next == 'h')
            {
                put = '0';
                step = 2;
            }
            else if (c == 'g' && next == 'h')
            {
                put = '-';
                step = 2;
            }
            else if (c == 'c')
            {
                put = next == 'k' ? '-' : 'k';
            }
            else if ((c == 'a' || c == 'e' || c == 'i' || c == 'o' || c == 'u') && i > 0)
            {
                put = '-';
            }
            if (put != '-' && (code.Count == 0 || code[code.Count - 1] != put))
            {
                code.Add(put);
            }
            i += step;
        }
        @out.Add(string.Concat(code));
    }
    return @out;
}
```
