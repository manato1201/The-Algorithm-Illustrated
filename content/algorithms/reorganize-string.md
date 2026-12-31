---
name: 同じ文字を隣り合わせない
category: 貪欲法
subcategory: 基本貪欲法
complexity: O(n × 文字の種類)
summary: 文字を並べ替えて、同じ文字が隣に来ないようにする。
---

## 概要

いちばん困るのは、数の多い文字が最後に余ること。だから、いつも「残りがいちばん多い文字」を、直前と違う範囲で先に置いていく。困るものから片づけるという、貪欲法のもう 1 つの考え方。

## 仕組み

1. 文字ごとの残りの数を数える
2. 直前に置いた文字を除き、残りが最も多い文字を置く
3. 置ける文字がなくなったのに残っていれば、不可能

## 特性・トレードオフ

- **計算量**: 文字の種類が決まっていれば O(n)
- **できない条件**: ある文字が (n + 1) ÷ 2 より多い
- **仲間**: クールダウン付きのタスクの並べ方

## 実装例

`reorganize("aaabbcd")` の結果は `"ababacd"`(図と同じ入力)。

```python
def reorganize(s: str) -> str:
    left = [0] * 26
    out: list[str] = []
    for c in s:
        left[ord(c) - ord("a")] += 1
    prev = -1
    for t in range(len(s)):
        pick = -1
        for c in range(26):
            if c != prev and left[c] > 0 and (pick < 0 or left[c] > left[pick]):
                pick = c
        if pick < 0:
            return ""
        left[pick] -= 1
        out.append(chr(ord("a") + pick))
        prev = pick
    return "".join(out)
```

```typescript
function reorganize(s: string): string {
  const left = Array<number>(26).fill(0);
  const out: string[] = [];
  for (const c of s) {
    left[c.charCodeAt(0) - "a".charCodeAt(0)]++;
  }
  let prev = -1;
  for (let t = 0; t < s.length; t++) {
    let pick = -1;
    for (let c = 0; c < 26; c++) {
      if (c !== prev && left[c] > 0 && (pick < 0 || left[c] > left[pick])) {
        pick = c;
      }
    }
    if (pick < 0) {
      return "";
    }
    left[pick]--;
    out.push(String.fromCharCode("a".charCodeAt(0) + pick));
    prev = pick;
  }
  return out.join("");
}
```

```cpp
#include <string>
#include <vector>

std::string reorganize(const std::string& s) {
    std::vector<int> left(26, 0);
    std::vector<char> out;
    for (char c : s) {
        left[(int)c - (int)'a']++;
    }
    int prev = -1;
    for (int t = 0; t < (int)s.size(); t++) {
        int pick = -1;
        for (int c = 0; c < 26; c++) {
            if (c != prev && left[c] > 0 && (pick < 0 || left[c] > left[pick])) {
                pick = c;
            }
        }
        if (pick < 0) {
            return "";
        }
        left[pick]--;
        out.push_back((char)((int)'a' + pick));
        prev = pick;
    }
    return std::string(out.begin(), out.end());
}
```

```rust
fn reorganize(s: &str) -> String {
    let mut left = vec![0; 26];
    let mut out: Vec<char> = vec![];
    for c in s.chars() {
        left[(c as i32 - 'a' as i32) as usize] += 1;
    }
    let mut prev: i32 = -1;
    for t in 0..s.len() as i32 {
        let mut pick: i32 = -1;
        for c in 0..26 {
            if c != prev && left[c as usize] > 0 && (pick < 0 || left[c as usize] > left[pick as usize]) {
                pick = c;
            }
        }
        if pick < 0 {
            return "".to_string();
        }
        left[pick as usize] -= 1;
        out.push(('a' as i32 + pick) as u8 as char);
        prev = pick;
    }
    out.iter().collect::<String>()
}
```

```csharp
static string Reorganize(string s)
{
    List<int> left = Enumerable.Repeat(0, 26).ToList();
    var @out = new List<char>();
    foreach (char c in s)
    {
        left[(int)c - (int)'a']++;
    }
    int prev = -1;
    for (int t = 0; t < s.Length; t++)
    {
        int pick = -1;
        for (int c = 0; c < 26; c++)
        {
            if (c != prev && left[c] > 0 && (pick < 0 || left[c] > left[pick]))
            {
                pick = c;
            }
        }
        if (pick < 0)
        {
            return "";
        }
        left[pick]--;
        @out.Add((char)((int)'a' + pick));
        prev = pick;
    }
    return string.Concat(@out);
}
```
