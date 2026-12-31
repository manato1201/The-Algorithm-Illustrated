---
name: 見て言う数列
category: 文字列
subcategory: 回文・圧縮その他
complexity: "1 段が O(長さ)"
summary: 「1 が 1 個、2 が 1 個…」と、前の列を声に出して読んだ結果を、次の列として書いていく。
---

## 概要

1, 11, 21, 1211, 111221 … と続く、なぞなぞのような数列。1986 年、数学者のコンウェイは、これが 92 種類の「元素」に分かれて増えていくことを見つけ、長さが毎回およそ 1.3036 倍になることを証明した。同じ文字の続きを数えるだけの、連長圧縮そのものでもある。

## 仕組み

1. 前の列を左から読む
2. 同じ数字が続く間、数える
3. 「個数」と「数字」を書く
4. それを次の列にする

## 特性・トレードオフ

- **性質**: 1 から始めると、4 以上の数字は出てこない
- **仲間**: 連長圧縮。ただし、縮むとは限らない

## 実装例

`lookAndSay("1",6)` の結果は `["1","11","21","1211","111221","312211"]`(図と同じ入力)。

```python
def look_and_say(first: str, rounds: int) -> list[str]:
    out = [first]
    while len(out) < rounds:
        s = out[len(out) - 1]
        next_ = ""
        i = 0
        while i < len(s):
            j = i
            while j < len(s) and s[j] == s[i]:
                j += 1
            next_ += str(j - i)
            next_ += s[i]
            i = j
        out.append(next_)
    return out
```

```typescript
function lookAndSay(first: string, rounds: number): string[] {
  const out: string[] = [first];
  while (out.length < rounds) {
    const s = out[out.length - 1];
    let next = "";
    let i = 0;
    while (i < s.length) {
      let j = i;
      while (j < s.length && s[j] === s[i]) {
        j++;
      }
      next += String(j - i);
      next += s[i];
      i = j;
    }
    out.push(next);
  }
  return out;
}
```

```cpp
#include <string>
#include <vector>

std::vector<std::string> lookAndSay(const std::string& first, int rounds) {
    std::vector<std::string> out = {first};
    while ((int)out.size() < rounds) {
        std::string s = out[(int)out.size() - 1];
        std::string next = "";
        int i = 0;
        while (i < (int)s.size()) {
            int j = i;
            while (j < (int)s.size() && s[j] == s[i]) {
                j++;
            }
            next += std::to_string(j - i);
            next += s[i];
            i = j;
        }
        out.push_back(next);
    }
    return out;
}
```

```rust
fn look_and_say(first: &str, rounds: i32) -> Vec<String> {
    let mut out = vec![first.to_string()];
    while (out.len() as i32) < rounds {
        let s = out[(out.len() as i32 - 1) as usize].clone();
        let mut next = "".to_string();
        let mut i: i32 = 0;
        while i < s.len() as i32 {
            let mut j = i;
            while j < s.len() as i32 && s.as_bytes()[j as usize] as char == s.as_bytes()[i as usize] as char {
                j += 1;
            }
            next.push_str(&(j - i).to_string());
            next.push(s.as_bytes()[i as usize] as char);
            i = j;
        }
        out.push(next.clone());
    }
    out
}
```

```csharp
static List<string> LookAndSay(string first, int rounds)
{
    var @out = new List<string> { first };
    while (@out.Count < rounds)
    {
        string s = @out[@out.Count - 1];
        string next = "";
        int i = 0;
        while (i < s.Length)
        {
            int j = i;
            while (j < s.Length && s[j] == s[i])
            {
                j++;
            }
            next += (j - i).ToString();
            next += s[i];
            i = j;
        }
        @out.Add(next);
    }
    return @out;
}
```
