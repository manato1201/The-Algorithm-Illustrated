---
name: アナグラムのまとめ分け
category: 文字列
subcategory: 回文・圧縮その他
complexity: O(語の数 × 長さ)
summary: 文字を並べ替えると同じになる語どうしを、1 つの組にまとめる。
---

## 概要

語を 1 組ずつ比べると、語の数の 2 乗かかる。文字を並べ替えた形を「見出し」にすれば、同じ仲間は同じ見出しになり、辞書に入れるだけで集まる。仲間に共通する代表の形を作る、よく使われる考え方。

## 仕組み

1. 語の文字を小さい順に並べ替えて、見出しにする
2. 見出しが同じ組に、その語を入れる
3. 全部入れ終わったときの組が答え

## 特性・トレードオフ

- **計算量**: 1 語の並べ替え × 語の数
- **別の見出し**: 文字ごとの数でもよい。長い語ではその方が速い

## 実装例

`groupAnagrams(["listen","enlist","google","silent","elgoog","inlets","banana"])` の結果は `3`(図と同じ入力)。

```python
def group_anagrams(words: list[str]) -> int:
    group: dict[str, int] = {}
    members: list[list[str]] = []
    for w in words:
        letters = list(w)
        letters.sort()
        key = "".join(letters)
        if not key in group:
            group[key] = len(members)
            members.append([])
        g = group[key]
        members[g].append(w)
    return len(members)
```

```typescript
function groupAnagrams(words: string[]): number {
  const group = new Map<string, number>();
  const members: string[][] = [];
  for (const w of words) {
    const letters = [...w];
    letters.sort();
    const key = letters.join("");
    if (!group.has(key)) {
      group.set(key, members.length);
      members.push([]);
    }
    const g = group.get(key)!;
    members[g].push(w);
  }
  return members.length;
}
```

```cpp
#include <algorithm>
#include <map>
#include <string>
#include <vector>

int groupAnagrams(const std::vector<std::string>& words) {
    std::map<std::string, int> group;
    std::vector<std::vector<std::string>> members;
    for (const std::string& w : words) {
        std::vector<char> letters = std::vector<char>(w.begin(), w.end());
        std::sort(letters.begin(), letters.end());
        std::string key = std::string(letters.begin(), letters.end());
        if (!(group.count(key) > 0)) {
            group[key] = (int)members.size();
            members.push_back(std::vector<std::string>{});
        }
        int g = group.at(key);
        members[g].push_back(w);
    }
    return (int)members.size();
}
```

```rust
use std::collections::BTreeMap;

fn group_anagrams(words: &[String]) -> i32 {
    let mut group: BTreeMap<String, i32> = BTreeMap::new();
    let mut members: Vec<Vec<String>> = vec![];
    for w in words {
        let mut letters = w.chars().collect::<Vec<char>>();
        letters.sort();
        let key = letters.iter().collect::<String>();
        if !group.contains_key(&key) {
            group.insert(key.clone(), members.len() as i32);
            members.push(vec![]);
        }
        let g = group[&key];
        members[g as usize].push(w.to_string());
    }
    members.len() as i32
}
```

```csharp
static int GroupAnagrams(List<string> words)
{
    var group = new Dictionary<string, int>();
    var members = new List<List<string>>();
    foreach (string w in words)
    {
        List<char> letters = w.ToList();
        letters.Sort();
        string key = string.Concat(letters);
        if (!group.ContainsKey(key))
        {
            group[key] = members.Count;
            members.Add(new List<string>());
        }
        int g = group[key];
        members[g].Add(w);
    }
    return members.Count;
}
```
