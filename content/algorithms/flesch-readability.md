---
name: 文章の読みやすさの点数
category: 自然言語処理
subcategory: トークン化・前処理
complexity: O(文字数)
summary: "1 文の長さと、1 語の音節の数だけから、文章がどれくらい読みやすいかを点数にする。"
---

## 概要

第二次大戦のころ、説明書が難しすぎて兵士に伝わらないことが問題になった。1948 年、フレッシュは、長い文と長い語が読みにくさの大半を決めることに気づき、数えるだけの式を作った。いまも、役所や会社の文書、ワープロの機能で使われている。

## 仕組み

1. 文の数、語の数、音節の数を数える
2. 音節は、続いた母音を 1 つと数える(語の終わりの e は数えない)
3. 206.835 − 1.015 × (語 ÷ 文) − 84.6 × (音節 ÷ 語)
4. 高いほど読みやすい

## 特性・トレードオフ

- **目安**: 60〜70 で中学生、30 以下で専門の論文
- **限界**: 話の分かりやすさや、語のなじみは測れない

## 実装例

`readability(["the cat sat on the mat.","institutional considerations necessitate evaluation."])` の結果は `[116.145,-177.925]`(図と同じ入力)。

```python
def readability(text2: list[str]) -> list[float]:
    out: list[float] = []
    vowel = "aeiouy"
    for s in text2:
        words = 0
        syl = 0
        dots = 0
        len_ = 0
        here = 0
        was = False
        for i in range(len(s)):
            c = s[i]
            if c == " " or c == ".":
                if len_ > 0:
                    # 語の終わりの e は読まない
                    if s[i - 1] == "e" and here > 1:
                        here -= 1
                    words += 1
                    syl += here
                if c == ".":
                    dots += 1
                len_ = 0
                here = 0
                was = False
                continue
            is_ = False
            for k in range(6):
                if vowel[k] == c:
                    is_ = True
            if is_ and not was:
                here += 1
            was = is_
            len_ += 1
        out.append(206.835 - 1.015 * words / dots - 84.6 * syl / words)
    return out
```

```typescript
function readability(text2: string[]): number[] {
  const out: number[] = [];
  const vowel = "aeiouy";
  for (const s of text2) {
    let words = 0;
    let syl = 0;
    let dots = 0;
    let len = 0;
    let here = 0;
    let was = false;
    for (let i = 0; i < s.length; i++) {
      const c = s[i];
      if (c === " " || c === ".") {
        if (len > 0) {
          // 語の終わりの e は読まない
          if (s[i - 1] === "e" && here > 1) {
            here--;
          }
          words++;
          syl += here;
        }
        if (c === ".") {
          dots++;
        }
        len = 0;
        here = 0;
        was = false;
        continue;
      }
      let is = false;
      for (let k = 0; k < 6; k++) {
        if (vowel[k] === c) {
          is = true;
        }
      }
      if (is && !was) {
        here++;
      }
      was = is;
      len++;
    }
    out.push(206.835 - 1.015 * words / dots - 84.6 * syl / words);
  }
  return out;
}
```

```cpp
#include <string>
#include <vector>

std::vector<double> readability(const std::vector<std::string>& text2) {
    std::vector<double> out;
    std::string vowel = "aeiouy";
    for (const std::string& s : text2) {
        int words = 0;
        int syl = 0;
        int dots = 0;
        int len = 0;
        int here = 0;
        bool was = false;
        for (int i = 0; i < (int)s.size(); i++) {
            char c = s[i];
            if (c == ' ' || c == '.') {
                if (len > 0) {
                    // 語の終わりの e は読まない
                    if (s[i - 1] == 'e' && here > 1) {
                        here--;
                    }
                    words++;
                    syl += here;
                }
                if (c == '.') {
                    dots++;
                }
                len = 0;
                here = 0;
                was = false;
                continue;
            }
            bool is = false;
            for (int k = 0; k < 6; k++) {
                if (vowel[k] == c) {
                    is = true;
                }
            }
            if (is && !was) {
                here++;
            }
            was = is;
            len++;
        }
        out.push_back(206.835 - 1.015 * words / dots - 84.6 * syl / words);
    }
    return out;
}
```

```rust
fn readability(text2: &[String]) -> Vec<f64> {
    let mut out: Vec<f64> = vec![];
    let vowel = "aeiouy".to_string();
    for s in text2 {
        let mut words: i32 = 0;
        let mut syl: i32 = 0;
        let mut dots: i32 = 0;
        let mut len: i32 = 0;
        let mut here: i32 = 0;
        let mut was = false;
        for i in 0..s.len() as i32 {
            let c = s.as_bytes()[i as usize] as char;
            if c == ' ' || c == '.' {
                if len > 0 {
                    // 語の終わりの e は読まない
                    if s.as_bytes()[(i - 1) as usize] as char == 'e' && here > 1 {
                        here -= 1;
                    }
                    words += 1;
                    syl += here;
                }
                if c == '.' {
                    dots += 1;
                }
                len = 0;
                here = 0;
                was = false;
                continue;
            }
            let mut is = false;
            for k in 0..6 {
                if vowel.as_bytes()[k as usize] as char == c {
                    is = true;
                }
            }
            if is && !was {
                here += 1;
            }
            was = is;
            len += 1;
        }
        out.push(206.835 - 1.015 * words as f64 / dots as f64 - 84.6 * syl as f64 / words as f64);
    }
    out
}
```

```csharp
static List<double> Readability(List<string> text2)
{
    var @out = new List<double>();
    string vowel = "aeiouy";
    foreach (string s in text2)
    {
        int words = 0;
        int syl = 0;
        int dots = 0;
        int len = 0;
        int here = 0;
        bool was = false;
        for (int i = 0; i < s.Length; i++)
        {
            char c = s[i];
            if (c == ' ' || c == '.')
            {
                if (len > 0)
                {
                    // 語の終わりの e は読まない
                    if (s[i - 1] == 'e' && here > 1)
                    {
                        here--;
                    }
                    words++;
                    syl += here;
                }
                if (c == '.')
                {
                    dots++;
                }
                len = 0;
                here = 0;
                was = false;
                continue;
            }
            bool @is = false;
            for (int k = 0; k < 6; k++)
            {
                if (vowel[k] == c)
                {
                    @is = true;
                }
            }
            if (@is && !was)
            {
                here++;
            }
            was = @is;
            len++;
        }
        @out.Add(206.835 - 1.015 * words / dots - 84.6 * syl / words);
    }
    return @out;
}
```
