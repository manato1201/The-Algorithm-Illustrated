---
name: 最長一致による単語分割
category: 自然言語処理
subcategory: トークン化・前処理
complexity: O(文字数 × 単語の長さ)
summary: 辞書にある最も長い単語を左から順に取り、空白のない文を単語に分ける。
---

## 概要

日本語や中国語の文には、単語の区切りがない(図では、空白を取った英語の文で試す)。いちばん簡単なのは、左から見て辞書にある最も長い単語を切り取っていく方法。短いのにかなり当たるが、先の事を考えないので、ときどき変な所で切ってしまう。

## 仕組み

1. いまの場所から始まる単語を、長い方から辞書で探す
2. 見つかったら切り取り、次へ進む
3. 見つからなければ、1 文字だけを切り取る

## 特性・トレードオフ

- **計算量**: 文字数 × いちばん長い単語の長さ
- **弱点**: 「the table down there」を「theta bled own there」と切ってしまう

## 実装例

`longestMatch("thetabledownthere",["the","theta","table","bled","own","down","there","here"])` の結果は `["theta","bled","own","there"]`(図と同じ入力)。

```python
def longest_match(s: str, words: list[str]) -> list[str]:
    dict_: set[str] = set()
    a = list(s)
    out: list[str] = []
    most = 0
    for w in words:
        dict_.add(w)
        most = max(most, len(list(w)))
    i = 0
    while i < len(a):
        size = min(most, len(a) - i)
        while size > 1:
            part = "".join(a[i:i + size])
            if part in dict_:
                break
            size -= 1
        out.append("".join(a[i:i + size]))
        i += size
    return out
```

```typescript
function longestMatch(s: string, words: string[]): string[] {
  const dict = new Set<string>();
  const a = [...s];
  const out: string[] = [];
  let most = 0;
  for (const w of words) {
    dict.add(w);
    most = Math.max(most, [...w].length);
  }
  let i = 0;
  while (i < a.length) {
    let size = Math.min(most, a.length - i);
    while (size > 1) {
      const part = a.slice(i, i + size).join("");
      if (dict.has(part)) {
        break;
      }
      size--;
    }
    out.push(a.slice(i, i + size).join(""));
    i += size;
  }
  return out;
}
```

```cpp
#include <algorithm>
#include <set>
#include <string>
#include <vector>

std::vector<std::string> longestMatch(const std::string& s, const std::vector<std::string>& words) {
    std::set<std::string> dict;
    std::vector<char> a = std::vector<char>(s.begin(), s.end());
    std::vector<std::string> out;
    int most = 0;
    for (const std::string& w : words) {
        dict.insert(w);
        most = std::max(most, (int)std::vector<char>(w.begin(), w.end()).size());
    }
    int i = 0;
    while (i < (int)a.size()) {
        int size = std::min(most, (int)a.size() - i);
        while (size > 1) {
            std::string part = std::string(a.begin() + i, a.begin() + (i + size));
            if (dict.count(part) > 0) {
                break;
            }
            size--;
        }
        out.push_back(std::string(a.begin() + i, a.begin() + (i + size)));
        i += size;
    }
    return out;
}
```

```rust
use std::collections::BTreeSet;

fn longest_match(s: &str, words: &[String]) -> Vec<String> {
    let mut dict: BTreeSet<String> = BTreeSet::new();
    let a = s.chars().collect::<Vec<char>>();
    let mut out: Vec<String> = vec![];
    let mut most: i32 = 0;
    for w in words {
        dict.insert(w.to_string());
        most = most.max(w.chars().collect::<Vec<char>>().len() as i32);
    }
    let mut i: i32 = 0;
    while i < a.len() as i32 {
        let mut size = most.min(a.len() as i32 - i);
        while size > 1 {
            let part = a[i as usize..(i + size) as usize].to_vec().iter().collect::<String>();
            if dict.contains(&part) {
                break;
            }
            size -= 1;
        }
        out.push(a[i as usize..(i + size) as usize].to_vec().iter().collect::<String>());
        i += size;
    }
    out
}
```

```csharp
static List<string> LongestMatch(string s, List<string> words)
{
    var dict = new HashSet<string>();
    List<char> a = s.ToList();
    var @out = new List<string>();
    int most = 0;
    foreach (string w in words)
    {
        dict.Add(w);
        most = Math.Max(most, w.ToList().Count);
    }
    int i = 0;
    while (i < a.Count)
    {
        int size = Math.Min(most, a.Count - i);
        while (size > 1)
        {
            string part = string.Concat(a.GetRange(i, i + size - i));
            if (dict.Contains(part))
            {
                break;
            }
            size--;
        }
        @out.Add(string.Concat(a.GetRange(i, i + size - i)));
        i += size;
    }
    return @out;
}
```
