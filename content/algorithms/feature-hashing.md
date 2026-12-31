---
name: 特徴ハッシュ(辞書を持たない)
category: 機械学習
subcategory: 教師なし学習
complexity: O(語の数)
summary: 語に番号を振る辞書を作らず、ハッシュの値をそのまま列の番号にして、決まった長さの表に押しこむ。
---

## 概要

文章を数の列にするには、語ごとに列を割り当てる辞書が要る。語は際限なく増え、何百万行もの辞書を配るのも大変だ。2009 年、ワインバーガーたちは、ハッシュで列を決め、別のハッシュで符号を付ければ、ぶつかっても平均で打ち消し合うことを示した。

## 仕組み

1. 語のハッシュで、列の番号を決める
2. もう 1 つのハッシュで、+1 か −1 を決める
3. その列に足す

## 特性・トレードオフ

- **長所**: 辞書がいらず、大きさがいつも同じ
- **弱点**: 列から元の語に戻せない。ぶつかりは避けられない

## 実装例

`featureHashing(["the","cat","sat","on","the","red","mat","and","the","dog","ran"],8)` の結果は `[0,-1,2,3,0,1,-1,1]`(図と同じ入力)。

```python
def hash_text(s: str, base: int) -> int:
    h = 7
    for c in s:
        h = (h * base + ord(c)) % 1000003
    return h


def feature_hashing(words: list[str], size: int) -> list[int]:
    out = [0] * size
    for w in words:
        at = hash_text(w, 131) % size
        sign = 1 if hash_text(w, 257) % 2 == 0 else -1
        out[at] += sign
    return out
```

```typescript
function hashText(s: string, base: number): number {
  let h = 7;
  for (const c of s) {
    h = (h * base + c.charCodeAt(0)) % 1000003;
  }
  return h;
}

function featureHashing(words: string[], size: number): number[] {
  const out = Array<number>(size).fill(0);
  for (const w of words) {
    const at = hashText(w, 131) % size;
    const sign = hashText(w, 257) % 2 === 0 ? 1 : -1;
    out[at] += sign;
  }
  return out;
}
```

```cpp
#include <string>
#include <vector>

int hashText(const std::string& s, int base) {
    int h = 7;
    for (char c : s) {
        h = (h * base + (int)c) % 1000003;
    }
    return h;
}

std::vector<int> featureHashing(const std::vector<std::string>& words, int size) {
    std::vector<int> out(size, 0);
    for (const std::string& w : words) {
        int at = hashText(w, 131) % size;
        int sign = hashText(w, 257) % 2 == 0 ? 1 : -1;
        out[at] += sign;
    }
    return out;
}
```

```rust
fn hash_text(s: &str, base: i32) -> i32 {
    let mut h: i32 = 7;
    for c in s.chars() {
        h = (h * base + c as i32) % 1000003;
    }
    h
}

fn feature_hashing(words: &[String], size: i32) -> Vec<i32> {
    let mut out = vec![0; size as usize];
    for w in words {
        let at = hash_text(w, 131) % size;
        let sign = if hash_text(w, 257) % 2 == 0 { 1 } else { -1 };
        out[at as usize] += sign;
    }
    out
}
```

```csharp
static int HashText(string s, int @base)
{
    int h = 7;
    foreach (char c in s)
    {
        h = (h * @base + (int)c) % 1000003;
    }
    return h;
}

static List<int> FeatureHashing(List<string> words, int size)
{
    List<int> @out = Enumerable.Repeat(0, size).ToList();
    foreach (string w in words)
    {
        int at = HashText(w, 131) % size;
        int sign = HashText(w, 257) % 2 == 0 ? 1 : -1;
        @out[at] += sign;
    }
    return @out;
}
```
