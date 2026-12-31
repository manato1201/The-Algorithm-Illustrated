---
name: 言い回しから上下の関係を集める
category: 自然言語処理
subcategory: 系列ラベリング・構文解析
complexity: O(語の数)
summary: 「A などの B」のような決まった言い回しを探すだけで、「A は B の仲間」という知識を文章から集める。
---

## 概要

機械に「りんごは果物」と教えるには、人が 1 つずつ書くしかなかった。1992 年、ハーストは、辞書を作らなくても、文章に自然に現れる言い回しを探すだけで、上下の関係が大量に集まることを示した。言葉の意味の深い解析をせずに知識を取り出す、情報抽出の始まりになった。

## 仕組み

1. 決まった言い回しを用意する
2. 文の中で、その印の語を探す
3. 前後の名詞を、下位と上位の組にする
4. 同じ組が何度も出るほど、確かだとみなす

## 特性・トレードオフ

- **弱点**: たとえ話や、間違った文も拾ってしまう。回数で確かめる

## 実装例

`hearst([["apple","banana","and other","fruit"],["animal","such as","dog","cat"],["apple","is a","fruit"],["dog","and other","animal"],["sky","over","city"]])` の結果は `["apple < fruit","banana < fruit","dog < animal","cat < animal","apple < fruit","dog < animal"]`(図と同じ入力)。

```python
def hearst(lines: list[list[str]]) -> list[str]:
    out: list[str] = []
    for w in lines:
        mark = -1
        up = -1
        for i in range(len(w)):
            if w[i] == "and other" or w[i] == "is a":
                mark = i
                up = i + 1
            if w[i] == "such as":
                mark = i
                up = i - 1
        if mark >= 0:
            for i in range(len(w)):
                if i != mark and i != up:
                    out.append(w[i] + " < " + w[up])
    return out
```

```typescript
function hearst(lines: string[][]): string[] {
  const out: string[] = [];
  for (const w of lines) {
    let mark = -1;
    let up = -1;
    for (let i = 0; i < w.length; i++) {
      if (w[i] === "and other" || w[i] === "is a") {
        mark = i;
        up = i + 1;
      }
      if (w[i] === "such as") {
        mark = i;
        up = i - 1;
      }
    }
    if (mark >= 0) {
      for (let i = 0; i < w.length; i++) {
        if (i !== mark && i !== up) {
          out.push(w[i] + " < " + w[up]);
        }
      }
    }
  }
  return out;
}
```

```cpp
#include <string>
#include <vector>

std::vector<std::string> hearst(const std::vector<std::vector<std::string>>& lines) {
    std::vector<std::string> out;
    for (const std::vector<std::string>& w : lines) {
        int mark = -1;
        int up = -1;
        for (int i = 0; i < (int)w.size(); i++) {
            if (w[i] == "and other" || w[i] == "is a") {
                mark = i;
                up = i + 1;
            }
            if (w[i] == "such as") {
                mark = i;
                up = i - 1;
            }
        }
        if (mark >= 0) {
            for (int i = 0; i < (int)w.size(); i++) {
                if (i != mark && i != up) {
                    out.push_back(w[i] + " < " + w[up]);
                }
            }
        }
    }
    return out;
}
```

```rust
fn hearst(lines: &[Vec<String>]) -> Vec<String> {
    let mut out: Vec<String> = vec![];
    for w in lines {
        let mut mark: i32 = -1;
        let mut up: i32 = -1;
        for i in 0..w.len() as i32 {
            if w[i as usize] == "and other" || w[i as usize] == "is a" {
                mark = i;
                up = i + 1;
            }
            if w[i as usize] == "such as" {
                mark = i;
                up = i - 1;
            }
        }
        if mark >= 0 {
            for i in 0..w.len() as i32 {
                if i != mark && i != up {
                    out.push(format!("{} < {}", w[i as usize], w[up as usize]));
                }
            }
        }
    }
    out
}
```

```csharp
static List<string> Hearst(List<List<string>> lines)
{
    var @out = new List<string>();
    foreach (List<string> w in lines)
    {
        int mark = -1;
        int up = -1;
        for (int i = 0; i < w.Count; i++)
        {
            if (w[i] == "and other" || w[i] == "is a")
            {
                mark = i;
                up = i + 1;
            }
            if (w[i] == "such as")
            {
                mark = i;
                up = i - 1;
            }
        }
        if (mark >= 0)
        {
            for (int i = 0; i < w.Count; i++)
            {
                if (i != mark && i != up)
                {
                    @out.Add(w[i] + " < " + w[up]);
                }
            }
        }
    }
    return @out;
}
```
