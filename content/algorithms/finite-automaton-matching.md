---
name: 有限オートマトンによる照合
category: 文字列
subcategory: パターンマッチング
complexity: 準備 O(m × 文字の種類)、照合 O(n)
summary: 「いま何文字合っているか」を状態にした表を作り、本文を 1 文字ずつ読むだけで探す。
---

## 概要

途中まで合っていた情報を捨てずに使いたい。何文字合っているかだけを覚え、次の文字ごとの行き先を表にしておけば、本文は 1 回読むだけでよい。KMP 法は、この表を小さく持つ工夫と見ることができる。

## 仕組み

1. 状態 = いままでに合っている文字数
2. 状態と次の文字の組ごとに、行き先を計算しておく
3. 本文を読みながら表をたどり、最後の状態に着いたら見つかった

## 特性・トレードオフ

- **計算量**: 照合は 1 文字につき表を 1 回引くだけ
- **場所**: 文字の種類が多いと、表が大きくなる
- **関係**: 正規表現も、同じようにオートマトンに直して調べる

## 実装例

`automaton("aabaabaaab","aabaaa")` の結果は `[3]`(図と同じ入力)。

```python
def automaton(text_body: str, word: str) -> list[int]:
    m = len(word)
    go = [[0] * 2 for _ in range(m + 1)]
    back = 0
    for s in range(m + 1):
        for c in range(2):
            if s < m and ord(word[s]) - ord("a") == c:
                go[s][c] = s + 1
            elif s > 0:
                go[s][c] = go[back][c]
        if s > 0 and s < m:
            back = go[back][ord(word[s]) - ord("a")]
    out: list[int] = []
    state = 0
    for i in range(len(text_body)):
        c = ord(text_body[i]) - ord("a")
        state = go[state][c]
        if state == m:
            out.append(i - m + 1)
    return out
```

```typescript
function automaton(textBody: string, word: string): number[] {
  const m = word.length;
  const go = Array.from({ length: m + 1 }, () => Array<number>(2).fill(0));
  let back = 0;
  for (let s = 0; s <= m; s++) {
    for (let c = 0; c < 2; c++) {
      if (s < m && word[s].charCodeAt(0) - "a".charCodeAt(0) === c) {
        go[s][c] = s + 1;
      } else if (s > 0) {
        go[s][c] = go[back][c];
      }
    }
    if (s > 0 && s < m) {
      back = go[back][word[s].charCodeAt(0) - "a".charCodeAt(0)];
    }
  }
  const out: number[] = [];
  let state = 0;
  for (let i = 0; i < textBody.length; i++) {
    const c = textBody[i].charCodeAt(0) - "a".charCodeAt(0);
    state = go[state][c];
    if (state === m) {
      out.push(i - m + 1);
    }
  }
  return out;
}
```

```cpp
#include <string>
#include <vector>

std::vector<int> automaton(const std::string& textBody, const std::string& word) {
    int m = (int)word.size();
    std::vector<std::vector<int>> go(m + 1, std::vector<int>(2, 0));
    int back = 0;
    for (int s = 0; s <= m; s++) {
        for (int c = 0; c < 2; c++) {
            if (s < m && (int)word[s] - (int)'a' == c) {
                go[s][c] = s + 1;
            } else if (s > 0) {
                go[s][c] = go[back][c];
            }
        }
        if (s > 0 && s < m) {
            back = go[back][(int)word[s] - (int)'a'];
        }
    }
    std::vector<int> out;
    int state = 0;
    for (int i = 0; i < (int)textBody.size(); i++) {
        int c = (int)textBody[i] - (int)'a';
        state = go[state][c];
        if (state == m) {
            out.push_back(i - m + 1);
        }
    }
    return out;
}
```

```rust
fn automaton(text_body: &str, word: &str) -> Vec<i32> {
    let m = word.len() as i32;
    let mut go = vec![vec![0; 2]; (m + 1) as usize];
    let mut back: i32 = 0;
    for s in 0..=m {
        for c in 0..2 {
            if s < m && (word.as_bytes()[s as usize] as char) as i32 - 'a' as i32 == c {
                go[s as usize][c as usize] = s + 1;
            } else if s > 0 {
                go[s as usize][c as usize] = go[back as usize][c as usize];
            }
        }
        if s > 0 && s < m {
            back = go[back as usize][((word.as_bytes()[s as usize] as char) as i32 - 'a' as i32) as usize];
        }
    }
    let mut out: Vec<i32> = vec![];
    let mut state: i32 = 0;
    for i in 0..text_body.len() as i32 {
        let mut c = (text_body.as_bytes()[i as usize] as char) as i32 - 'a' as i32;
        state = go[state as usize][c as usize];
        if state == m {
            out.push(i - m + 1);
        }
    }
    out
}
```

```csharp
static List<int> Automaton(string textBody, string word)
{
    int m = word.Length;
    List<List<int>> go = Enumerable.Range(0, m + 1).Select(_ => Enumerable.Repeat(0, 2).ToList()).ToList();
    int back = 0;
    for (int s = 0; s <= m; s++)
    {
        for (int c = 0; c < 2; c++)
        {
            if (s < m && (int)word[s] - (int)'a' == c)
            {
                go[s][c] = s + 1;
            }
            else if (s > 0)
            {
                go[s][c] = go[back][c];
            }
        }
        if (s > 0 && s < m)
        {
            back = go[back][(int)word[s] - (int)'a'];
        }
    }
    var @out = new List<int>();
    int state = 0;
    for (int i = 0; i < textBody.Length; i++)
    {
        int c = (int)textBody[i] - (int)'a';
        state = go[state][c];
        if (state == m)
        {
            @out.Add(i - m + 1);
        }
    }
    return @out;
}
```
