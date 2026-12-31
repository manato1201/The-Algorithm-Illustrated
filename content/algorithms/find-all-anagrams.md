---
name: 並べ替えの出てくる場所を全部探す
category: 文字列
subcategory: パターンマッチング
complexity: O(文字数)
summary: 長い文の中から、ある語の文字を並べ替えた物が出てくる場所を、文字の個数の差を 1 つずつ直しながら全部見つける。
---

## 概要

場所ごとに文字を数え直すと、語の長さだけ余分にかかる。窓を 1 文字ずらしたとき、変わるのは「入る文字」と「出る文字」の 2 つだけ。個数の合っていない文字の種類を覚えておけば、それが 0 になった所が答えだと、すぐに分かる。

## 仕組み

1. 語の文字の個数を数える
2. 窓の右端の文字を足し、左端から出た文字を引く
3. 合っていない種類の数を直す
4. 0 なら、その場所は並べ替え

## 特性・トレードオフ

- **仲間**: 語を含む最短の範囲を探す問題も、同じ数え方で解ける

## 実装例

`anagrams("cbaebabacd","abc")` の結果は `[0,6]`(図と同じ入力)。

```python
def anagrams(s: str, word: str) -> list[int]:
    diff = [0] * 26
    out: list[int] = []
    wrong = 0
    for c in word:
        if diff[ord(c) - 97] == 0:
            wrong += 1
        diff[ord(c) - 97] -= 1
    for i in range(len(s)):
        add = ord(s[i]) - 97
        if diff[add] == 0:
            wrong += 1
        diff[add] += 1
        if diff[add] == 0:
            wrong -= 1
        if i >= len(word):
            drop = ord(s[i - len(word)]) - 97
            if diff[drop] == 0:
                wrong += 1
            diff[drop] -= 1
            if diff[drop] == 0:
                wrong -= 1
        at = i - len(word) + 1
        if wrong == 0:
            out.append(at)
    return out
```

```typescript
function anagrams(s: string, word: string): number[] {
  const diff = Array<number>(26).fill(0);
  const out: number[] = [];
  let wrong = 0;
  for (const c of word) {
    if (diff[c.charCodeAt(0) - 97] === 0) {
      wrong++;
    }
    diff[c.charCodeAt(0) - 97]--;
  }
  for (let i = 0; i < s.length; i++) {
    const add = s[i].charCodeAt(0) - 97;
    if (diff[add] === 0) {
      wrong++;
    }
    diff[add]++;
    if (diff[add] === 0) {
      wrong--;
    }
    if (i >= word.length) {
      const drop = s[i - word.length].charCodeAt(0) - 97;
      if (diff[drop] === 0) {
        wrong++;
      }
      diff[drop]--;
      if (diff[drop] === 0) {
        wrong--;
      }
    }
    const at = i - word.length + 1;
    if (wrong === 0) {
      out.push(at);
    }
  }
  return out;
}
```

```cpp
#include <string>
#include <vector>

std::vector<int> anagrams(const std::string& s, const std::string& word) {
    std::vector<int> diff(26, 0);
    std::vector<int> out;
    int wrong = 0;
    for (char c : word) {
        if (diff[(int)c - 97] == 0) {
            wrong++;
        }
        diff[(int)c - 97]--;
    }
    for (int i = 0; i < (int)s.size(); i++) {
        int add = (int)s[i] - 97;
        if (diff[add] == 0) {
            wrong++;
        }
        diff[add]++;
        if (diff[add] == 0) {
            wrong--;
        }
        if (i >= (int)word.size()) {
            int drop = (int)s[i - (int)word.size()] - 97;
            if (diff[drop] == 0) {
                wrong++;
            }
            diff[drop]--;
            if (diff[drop] == 0) {
                wrong--;
            }
        }
        int at = i - (int)word.size() + 1;
        if (wrong == 0) {
            out.push_back(at);
        }
    }
    return out;
}
```

```rust
fn anagrams(s: &str, word: &str) -> Vec<i32> {
    let mut diff = vec![0; 26];
    let mut out: Vec<i32> = vec![];
    let mut wrong: i32 = 0;
    for c in word.chars() {
        if diff[(c as i32 - 97) as usize] == 0 {
            wrong += 1;
        }
        diff[(c as i32 - 97) as usize] -= 1;
    }
    for i in 0..s.len() as i32 {
        let add = (s.as_bytes()[i as usize] as char) as i32 - 97;
        if diff[add as usize] == 0 {
            wrong += 1;
        }
        diff[add as usize] += 1;
        if diff[add as usize] == 0 {
            wrong -= 1;
        }
        if i >= word.len() as i32 {
            let drop = (s.as_bytes()[(i - word.len() as i32) as usize] as char) as i32 - 97;
            if diff[drop as usize] == 0 {
                wrong += 1;
            }
            diff[drop as usize] -= 1;
            if diff[drop as usize] == 0 {
                wrong -= 1;
            }
        }
        let at = i - word.len() as i32 + 1;
        if wrong == 0 {
            out.push(at);
        }
    }
    out
}
```

```csharp
static List<int> Anagrams(string s, string word)
{
    List<int> diff = Enumerable.Repeat(0, 26).ToList();
    var @out = new List<int>();
    int wrong = 0;
    foreach (char c in word)
    {
        if (diff[(int)c - 97] == 0)
        {
            wrong++;
        }
        diff[(int)c - 97]--;
    }
    for (int i = 0; i < s.Length; i++)
    {
        int add = (int)s[i] - 97;
        if (diff[add] == 0)
        {
            wrong++;
        }
        diff[add]++;
        if (diff[add] == 0)
        {
            wrong--;
        }
        if (i >= word.Length)
        {
            int drop = (int)s[i - word.Length] - 97;
            if (diff[drop] == 0)
            {
                wrong++;
            }
            diff[drop]--;
            if (diff[drop] == 0)
            {
                wrong--;
            }
        }
        int at = i - word.Length + 1;
        if (wrong == 0)
        {
            @out.Add(at);
        }
    }
    return @out;
}
```
