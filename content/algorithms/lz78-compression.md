---
name: LZ78 圧縮
category: 文字列
subcategory: 回文・圧縮その他
complexity: O(n)
summary: 出てきた並びを番号付きの辞書にためながら、「番号 + 次の 1 文字」で書き表す。
---

## 概要

LZ77 は「何文字前から何文字」と書くが、LZ78 は辞書の番号で書く。文を読みながら辞書を育てるので、前もって辞書を送る必要がない。受け取る側も、同じ順番で同じ辞書を作れる。GIF に使われた LZW のもとになった。

## 仕組み

1. 辞書にある並びを、できるだけ長く読む
2. 「その番号 + 次の文字」を出力する
3. その並びに次の文字を付けたものを、新しく辞書に加える

## 特性・トレードオフ

- **計算量**: トライ木で辞書を持てば O(n)
- **発展**: LZW は、初めから 1 文字を全部辞書に入れて番号だけを送る

## 実装例

`lz78("ababcababab")` の結果は `[[0,97],[0,98],[1,98],[0,99],[3,97],[2,97],[2,0]]`(図と同じ入力)。

```python
def lz78(s: str) -> list[list[int]]:
    dict_: dict[str, int] = {}
    out: list[list[int]] = []
    i = 0
    while i < len(s):
        cur = ""
        id_ = 0
        while i < len(s) and cur + str(s[i]) in dict_:
            cur += str(s[i])
            id_ = dict_[cur]
            i += 1
        next_ = str(s[i]) if i < len(s) else ""
        i += 1
        if next_ != "":
            dict_[cur + next_] = len(dict_) + 1
        out.append([id_, 0 if next_ == "" else ord(s[i - 1])])
    return out
```

```typescript
function lz78(s: string): number[][] {
  const dict = new Map<string, number>();
  const out: number[][] = [];
  let i = 0;
  while (i < s.length) {
    let cur = "";
    let id = 0;
    while (i < s.length && dict.has(cur + String(s[i]))) {
      cur += String(s[i]);
      id = dict.get(cur)!;
      i++;
    }
    const next = i < s.length ? String(s[i]) : "";
    i++;
    if (next !== "") {
      dict.set(cur + next, dict.size + 1);
    }
    out.push([id, next === "" ? 0 : s[i - 1].charCodeAt(0)]);
  }
  return out;
}
```

```cpp
#include <map>
#include <string>
#include <vector>

std::vector<std::vector<int>> lz78(const std::string& s) {
    std::map<std::string, int> dict;
    std::vector<std::vector<int>> out;
    int i = 0;
    while (i < (int)s.size()) {
        std::string cur = "";
        int id = 0;
        while (i < (int)s.size() && dict.count(cur + std::string(1, s[i])) > 0) {
            cur += std::string(1, s[i]);
            id = dict.at(cur);
            i++;
        }
        std::string next = i < (int)s.size() ? std::string(1, s[i]) : "";
        i++;
        if (next != "") {
            dict[cur + next] = (int)dict.size() + 1;
        }
        out.push_back(std::vector<int>{id, next == "" ? 0 : (int)s[i - 1]});
    }
    return out;
}
```

```rust
use std::collections::BTreeMap;

fn lz78(s: &str) -> Vec<Vec<i32>> {
    let mut dict: BTreeMap<String, i32> = BTreeMap::new();
    let mut out: Vec<Vec<i32>> = vec![];
    let mut i: i32 = 0;
    while i < s.len() as i32 {
        let mut cur = "".to_string();
        let mut id: i32 = 0;
        while i < s.len() as i32 && dict.contains_key(&format!("{}{}", cur, (s.as_bytes()[i as usize] as char).to_string())) {
            cur.push_str(&(s.as_bytes()[i as usize] as char).to_string());
            id = dict[&cur];
            i += 1;
        }
        let next = if i < s.len() as i32 { (s.as_bytes()[i as usize] as char).to_string() } else { "".to_string() };
        i += 1;
        if next != "" {
            dict.insert(format!("{}{}", cur, next), dict.len() as i32 + 1);
        }
        out.push(vec![id, if next == "" { 0 } else { (s.as_bytes()[(i - 1) as usize] as char) as i32 }]);
    }
    out
}
```

```csharp
static List<List<int>> Lz78(string s)
{
    var dict = new Dictionary<string, int>();
    var @out = new List<List<int>>();
    int i = 0;
    while (i < s.Length)
    {
        string cur = "";
        int id = 0;
        while (i < s.Length && dict.ContainsKey(cur + s[i].ToString()))
        {
            cur += s[i].ToString();
            id = dict[cur];
            i++;
        }
        string next = i < s.Length ? s[i].ToString() : "";
        i++;
        if (next != "")
        {
            dict[cur + next] = dict.Count + 1;
        }
        @out.Add(new List<int> { id, next == "" ? 0 : (int)s[i - 1] });
    }
    return @out;
}
```
