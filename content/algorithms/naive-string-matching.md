---
name: 素朴な文字列照合
category: 文字列
subcategory: パターンマッチング
complexity: O(nm)
summary: 本文のどの場所でも、頭から 1 文字ずつ比べて探す。
---

## 概要

いちばん単純な探し方だが、ふつうの文章では最初の 1〜2 文字で違うと分かるので、意外に速い。遅くなるのは aaaa…ab のような繰り返しの多い文字列。ほかの方法が「何を省いているのか」を知るための出発点になる。

## 仕組み

1. 本文の先頭に、探す語を重ねる
2. 左から 1 文字ずつ比べ、違ったら 1 つ右へずらす
3. 最後まで合えば見つかった

## 特性・トレードオフ

- **計算量**: 最悪 O(nm)、ふつうの文章では O(n) に近い
- **覚えるもの**: 何もいらない
- **短い語なら**: 準備がいらない分、これがいちばん速いこともある

## 実装例

`findAll("abababcab","abc")` の結果は `[4]`(図と同じ入力)。

```python
def find_all(text_body: str, word: str) -> list[int]:
    out: list[int] = []
    for i in range(len(text_body) - len(word) + 1):
        j = 0
        while j < len(word) and text_body[i + j] == word[j]:
            j += 1
        hit = j == len(word)
        if hit:
            out.append(i)
    return out
```

```typescript
function findAll(textBody: string, word: string): number[] {
  const out: number[] = [];
  for (let i = 0; i <= textBody.length - word.length; i++) {
    let j = 0;
    while (j < word.length && textBody[i + j] === word[j]) {
      j++;
    }
    const hit = j === word.length;
    if (hit) {
      out.push(i);
    }
  }
  return out;
}
```

```cpp
#include <string>
#include <vector>

std::vector<int> findAll(const std::string& textBody, const std::string& word) {
    std::vector<int> out;
    for (int i = 0; i <= (int)textBody.size() - (int)word.size(); i++) {
        int j = 0;
        while (j < (int)word.size() && textBody[i + j] == word[j]) {
            j++;
        }
        bool hit = j == (int)word.size();
        if (hit) {
            out.push_back(i);
        }
    }
    return out;
}
```

```rust
fn find_all(text_body: &str, word: &str) -> Vec<i32> {
    let mut out: Vec<i32> = vec![];
    for i in 0..=text_body.len() as i32 - word.len() as i32 {
        let mut j: i32 = 0;
        while j < word.len() as i32 && text_body.as_bytes()[(i + j) as usize] as char == word.as_bytes()[j as usize] as char {
            j += 1;
        }
        let hit = j == word.len() as i32;
        if hit {
            out.push(i);
        }
    }
    out
}
```

```csharp
static List<int> FindAll(string textBody, string word)
{
    var @out = new List<int>();
    for (int i = 0; i <= textBody.Length - word.Length; i++)
    {
        int j = 0;
        while (j < word.Length && textBody[i + j] == word[j])
        {
            j++;
        }
        bool hit = j == word.Length;
        if (hit)
        {
            @out.Add(i);
        }
    }
    return @out;
}
```
