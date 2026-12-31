---
name: 最も長い繰り返し
category: 文字列
subcategory: 接尾辞構造
complexity: O(n log n)
summary: 文字列の中に 2 回以上現れる部分文字列のうち、最も長いものを見つける。
---

## 概要

2 か所に現れる部分文字列は、2 つの接尾辞の共通の先頭になっている。辞書順に並べれば、共通の先頭が最も長い 2 つは必ずとなり合う。だから、となりどうしだけを比べればよい。文章の使い回しや、DNA の繰り返しの発見に使われる。

## 仕組み

1. 接尾辞を辞書順に並べる
2. となり合う 2 つの共通の先頭の長さを調べる
3. いちばん長いものが答え

## 特性・トレードオフ

- **計算量**: 接尾辞配列と LCP 配列があれば O(n)
- **重なってよい**: banana の ana は、1 文字重なって 2 回現れる

## 実装例

`longestRepeat("mississippi")` の結果は `"issi"`(図と同じ入力)。

```python
def longest_repeat(s: str) -> str:
    suffix: list[str] = []
    for i in range(len(s)):
        suffix.append(s[i:])
    suffix.sort()
    best = ""
    for i in range(1, len(suffix)):
        a = suffix[i - 1]
        b = suffix[i]
        k = 0
        while k < len(a) and k < len(b) and a[k] == b[k]:
            k += 1
        if k > len(best):
            best = b[0:k]
    return best
```

```typescript
function longestRepeat(s: string): string {
  const suffix: string[] = [];
  for (let i = 0; i < s.length; i++) {
    suffix.push(s.slice(i));
  }
  suffix.sort();
  let best = "";
  for (let i = 1; i < suffix.length; i++) {
    const a = suffix[i - 1];
    const b = suffix[i];
    let k = 0;
    while (k < a.length && k < b.length && a[k] === b[k]) {
      k++;
    }
    if (k > best.length) {
      best = b.slice(0, k);
    }
  }
  return best;
}
```

```cpp
#include <algorithm>
#include <string>
#include <vector>

std::string longestRepeat(const std::string& s) {
    std::vector<std::string> suffix;
    for (int i = 0; i < (int)s.size(); i++) {
        suffix.push_back(s.substr(i));
    }
    std::sort(suffix.begin(), suffix.end());
    std::string best = "";
    for (int i = 1; i < (int)suffix.size(); i++) {
        std::string a = suffix[i - 1];
        std::string b = suffix[i];
        int k = 0;
        while (k < (int)a.size() && k < (int)b.size() && a[k] == b[k]) {
            k++;
        }
        if (k > (int)best.size()) {
            best = b.substr(0, k - 0);
        }
    }
    return best;
}
```

```rust
fn longest_repeat(s: &str) -> String {
    let mut suffix: Vec<String> = vec![];
    for i in 0..s.len() as i32 {
        suffix.push(s[i as usize..].to_string());
    }
    suffix.sort();
    let mut best = "".to_string();
    for i in 1..suffix.len() as i32 {
        let a = suffix[(i - 1) as usize].clone();
        let b = suffix[i as usize].clone();
        let mut k: i32 = 0;
        while k < a.len() as i32 && k < b.len() as i32 && a.as_bytes()[k as usize] as char == b.as_bytes()[k as usize] as char {
            k += 1;
        }
        if k > best.len() as i32 {
            best = b[0..k as usize].to_string();
        }
    }
    best
}
```

```csharp
static string LongestRepeat(string s)
{
    var suffix = new List<string>();
    for (int i = 0; i < s.Length; i++)
    {
        suffix.Add(s.Substring(i));
    }
    suffix.Sort(string.CompareOrdinal);
    string best = "";
    for (int i = 1; i < suffix.Count; i++)
    {
        string a = suffix[i - 1];
        string b = suffix[i];
        int k = 0;
        while (k < a.Length && k < b.Length && a[k] == b[k])
        {
            k++;
        }
        if (k > best.Length)
        {
            best = b.Substring(0, k - 0);
        }
    }
    return best;
}
```
