---
name: ワイルドカードの戻り 1 回照合
category: 文字列
subcategory: パターンマッチング
complexity: 平均 O(n)、最悪 O(n × m)
summary: 「*」に出会うたびに戻り先を 1 つだけ覚え、合わなくなったら、直前の「*」に 1 文字多く食べさせてやり直す。
---

## 概要

ファイルの名前を「*.txt」のように指定する書き方は、1970 年ごろの Unix の glob という小さな道具から始まった。再帰で書くと「*」が多いときに爆発的に遅くなる。だが、直前の「*」だけを覚えておけば十分だと分かると、短いくり返しだけで書け、場所もほとんど使わない。

## 仕組み

1. 同じ文字か「?」なら、両方を進める
2. 「*」なら、場所を覚えて型だけを進める
3. 合わなければ、覚えた「*」に 1 文字食べさせて戻る
4. 覚えた「*」がなければ失敗

## 特性・トレードオフ

- **直前だけでよい理由**: 前の「*」が多く食べても、後の「*」でまかなえるから

## 実装例

`globMatch("report_final.txt","r*t_*?.txt")` の結果は `true`(図と同じ入力)。

```python
def glob_match(s: str, p: str) -> bool:
    i = 0
    j = 0
    star = -1
    back = 0
    while i < len(s):
        if j < len(p) and p[j] == "*":
            star = j
            back = i
            j += 1
        elif j < len(p) and (p[j] == s[i] or p[j] == "?"):
            i += 1
            j += 1
        elif star >= 0:
            back += 1
            i = back
            j = star + 1
        else:
            return False
    while j < len(p) and p[j] == "*":
        j += 1
    return j == len(p)
```

```typescript
function globMatch(s: string, p: string): boolean {
  let i = 0;
  let j = 0;
  let star = -1;
  let back = 0;
  while (i < s.length) {
    if (j < p.length && p[j] === "*") {
      star = j;
      back = i;
      j++;
    } else if (j < p.length && (p[j] === s[i] || p[j] === "?")) {
      i++;
      j++;
    } else if (star >= 0) {
      back++;
      i = back;
      j = star + 1;
    } else {
      return false;
    }
  }
  while (j < p.length && p[j] === "*") {
    j++;
  }
  return j === p.length;
}
```

```cpp
#include <string>

bool globMatch(const std::string& s, const std::string& p) {
    int i = 0;
    int j = 0;
    int star = -1;
    int back = 0;
    while (i < (int)s.size()) {
        if (j < (int)p.size() && p[j] == '*') {
            star = j;
            back = i;
            j++;
        } else if (j < (int)p.size() && (p[j] == s[i] || p[j] == '?')) {
            i++;
            j++;
        } else if (star >= 0) {
            back++;
            i = back;
            j = star + 1;
        } else {
            return false;
        }
    }
    while (j < (int)p.size() && p[j] == '*') {
        j++;
    }
    return j == (int)p.size();
}
```

```rust
fn glob_match(s: &str, p: &str) -> bool {
    let mut i: i32 = 0;
    let mut j: i32 = 0;
    let mut star: i32 = -1;
    let mut back: i32 = 0;
    while i < s.len() as i32 {
        if j < p.len() as i32 && p.as_bytes()[j as usize] as char == '*' {
            star = j;
            back = i;
            j += 1;
        } else if j < p.len() as i32 && (p.as_bytes()[j as usize] as char == s.as_bytes()[i as usize] as char || p.as_bytes()[j as usize] as char == '?') {
            i += 1;
            j += 1;
        } else if star >= 0 {
            back += 1;
            i = back;
            j = star + 1;
        } else {
            return false;
        }
    }
    while j < p.len() as i32 && p.as_bytes()[j as usize] as char == '*' {
        j += 1;
    }
    j == p.len() as i32
}
```

```csharp
static bool GlobMatch(string s, string p)
{
    int i = 0;
    int j = 0;
    int star = -1;
    int back = 0;
    while (i < s.Length)
    {
        if (j < p.Length && p[j] == '*')
        {
            star = j;
            back = i;
            j++;
        }
        else if (j < p.Length && (p[j] == s[i] || p[j] == '?'))
        {
            i++;
            j++;
        }
        else if (star >= 0)
        {
            back++;
            i = back;
            j = star + 1;
        }
        else
        {
            return false;
        }
    }
    while (j < p.Length && p[j] == '*')
    {
        j++;
    }
    return j == p.Length;
}
```
