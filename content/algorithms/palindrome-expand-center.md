---
name: 中心から広げる回文探し
category: 文字列
subcategory: 回文・圧縮その他
complexity: O(n²)
summary: どこを真ん中にするかを決め、左右に広げて最も長い回文を探す。
---

## 概要

回文は真ん中から左右対称なので、中心を決めれば広げるだけで調べられる。中心は文字の上か、文字の間のどちらかで、2n − 1 か所。もっと速いマナカー法は、この「広げる」作業の使い回しをしている。

## 仕組み

1. 文字の上と、文字の間の、両方を中心として試す
2. 左右の文字が同じあいだ広げる
3. いちばん長かったものを覚える

## 特性・トレードオフ

- **計算量**: O(n²)、覚えるのは 2 つの数だけ
- **速くする**: マナカー法なら O(n)

## 実装例

`longestPalindrome("abacabaxy")` の結果は `"abacaba"`(図と同じ入力)。

```python
def longest_palindrome(s: str) -> str:
    from_ = 0
    best = 0
    for center in range(2 * len(s) - 1):
        l = center // 2
        r = l + center % 2
        while l >= 0 and r < len(s) and s[l] == s[r]:
            l -= 1
            r += 1
        len_ = r - l - 1
        if len_ > best:
            best = len_
            from_ = l + 1
    return s[from_:from_ + best]
```

```typescript
function longestPalindrome(s: string): string {
  let from = 0;
  let best = 0;
  for (let center = 0; center < 2 * s.length - 1; center++) {
    let l = Math.floor(center / 2);
    let r = l + center % 2;
    while (l >= 0 && r < s.length && s[l] === s[r]) {
      l--;
      r++;
    }
    const len = r - l - 1;
    if (len > best) {
      best = len;
      from = l + 1;
    }
  }
  return s.slice(from, from + best);
}
```

```cpp
#include <string>

std::string longestPalindrome(const std::string& s) {
    int from = 0;
    int best = 0;
    for (int center = 0; center < 2 * (int)s.size() - 1; center++) {
        int l = center / 2;
        int r = l + center % 2;
        while (l >= 0 && r < (int)s.size() && s[l] == s[r]) {
            l--;
            r++;
        }
        int len = r - l - 1;
        if (len > best) {
            best = len;
            from = l + 1;
        }
    }
    return s.substr(from, from + best - from);
}
```

```rust
fn longest_palindrome(s: &str) -> String {
    let mut from: i32 = 0;
    let mut best: i32 = 0;
    for center in 0..2 * s.len() as i32 - 1 {
        let mut l = center / 2;
        let mut r = l + center % 2;
        while l >= 0 && r < s.len() as i32 && s.as_bytes()[l as usize] as char == s.as_bytes()[r as usize] as char {
            l -= 1;
            r += 1;
        }
        let len = r - l - 1;
        if len > best {
            best = len;
            from = l + 1;
        }
    }
    s[from as usize..(from + best) as usize].to_string()
}
```

```csharp
static string LongestPalindrome(string s)
{
    int from = 0;
    int best = 0;
    for (int center = 0; center < 2 * s.Length - 1; center++)
    {
        int l = center / 2;
        int r = l + center % 2;
        while (l >= 0 && r < s.Length && s[l] == s[r])
        {
            l--;
            r++;
        }
        int len = r - l - 1;
        if (len > best)
        {
            best = len;
            from = l + 1;
        }
    }
    return s.Substring(from, from + best - from);
}
```
