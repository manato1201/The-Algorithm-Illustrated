---
name: 違いを許す文字列さがし
category: 文字列
subcategory: パターンマッチング
complexity: O(nm)
summary: k 文字までの違いを許して、語に似た場所を探す。
---

## 概要

打ち間違いや DNA の変異があると、ぴったり同じ場所を探すだけでは見つからない。同じ長さの 2 つで「違う文字の数」を数えたものをハミング距離と言い、もとは通信の誤りの数を表すために考えられた。

## 仕組み

1. 語を本文の各場所に重ねる
2. 違う文字を数え、k を超えたら途中でやめる
3. 最後まで超えなければ、似ている場所として記録する

## 特性・トレードオフ

- **計算量**: 途中でやめるので、ふつうは O(nk)
- **できないこと**: 文字の抜けや余分は扱えない(それには編集距離)

## 実装例

`similar("GATTACAGATCACA","GATCA",1)` の結果は `[0,7]`(図と同じ入力)。

```python
def similar(s: str, word: str, limit: int) -> list[int]:
    out: list[int] = []
    for i in range(len(s) - len(word) + 1):
        miss = 0
        j = 0
        while j < len(word) and miss <= limit:
            if s[i + j] != word[j]:
                miss += 1
            j += 1
        ok = miss <= limit
        if ok:
            out.append(i)
    return out
```

```typescript
function similar(s: string, word: string, limit: number): number[] {
  const out: number[] = [];
  for (let i = 0; i <= s.length - word.length; i++) {
    let miss = 0;
    let j = 0;
    while (j < word.length && miss <= limit) {
      if (s[i + j] !== word[j]) {
        miss++;
      }
      j++;
    }
    const ok = miss <= limit;
    if (ok) {
      out.push(i);
    }
  }
  return out;
}
```

```cpp
#include <string>
#include <vector>

std::vector<int> similar(const std::string& s, const std::string& word, int limit) {
    std::vector<int> out;
    for (int i = 0; i <= (int)s.size() - (int)word.size(); i++) {
        int miss = 0;
        int j = 0;
        while (j < (int)word.size() && miss <= limit) {
            if (s[i + j] != word[j]) {
                miss++;
            }
            j++;
        }
        bool ok = miss <= limit;
        if (ok) {
            out.push_back(i);
        }
    }
    return out;
}
```

```rust
fn similar(s: &str, word: &str, limit: i32) -> Vec<i32> {
    let mut out: Vec<i32> = vec![];
    for i in 0..=s.len() as i32 - word.len() as i32 {
        let mut miss: i32 = 0;
        let mut j: i32 = 0;
        while j < word.len() as i32 && miss <= limit {
            if s.as_bytes()[(i + j) as usize] as char != word.as_bytes()[j as usize] as char {
                miss += 1;
            }
            j += 1;
        }
        let ok = miss <= limit;
        if ok {
            out.push(i);
        }
    }
    out
}
```

```csharp
static List<int> Similar(string s, string word, int limit)
{
    var @out = new List<int>();
    for (int i = 0; i <= s.Length - word.Length; i++)
    {
        int miss = 0;
        int j = 0;
        while (j < word.Length && miss <= limit)
        {
            if (s[i + j] != word[j])
            {
                miss++;
            }
            j++;
        }
        bool ok = miss <= limit;
        if (ok)
        {
            @out.Add(i);
        }
    }
    return @out;
}
```
