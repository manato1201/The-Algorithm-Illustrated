---
name: レールフェンス暗号
category: 数論・暗号
subcategory: 暗号・鍵交換
complexity: O(n)
summary: 文字をジグザグに書き、段ごとに読み出す、並べ替えの暗号。
---

## 概要

文字を別の文字に変えるのではなく、順番だけを入れ替える「転置暗号」の代表。文字の出やすさは変わらないので単独では弱いが、「置きかえる」と「並べ替える」を重ねる考えは、いまの暗号にも残っている。

## 仕組み

1. 文字を、段の数だけ下りては上がるジグザグに置く
2. 上の段から順に、横に読み出す
3. 戻すときは、各段の文字数を数えて同じ形に置き直す

## 特性・トレードオフ

- **計算量**: 文字数に比例
- **弱点**: 段の数を全部試せば解ける
- **いまの暗号**: AES も、置きかえ(SubBytes)と並べ替え(ShiftRows)を重ねる

## 実装例

`railFence("WEAREDISCOVERED",3)` の結果は `"WECRERDSOEEAIVD"`(図と同じ入力)。

```python
def rail_fence(plain: str, rails: int) -> str:
    row = [[] for _ in range(rails)]
    r = 0
    step = 1
    for i in range(len(plain)):
        row[r].append(plain[i])
        if r + step < 0 or r + step >= rails:
            step = -step
        r += step
    out: list[str] = []
    for k in range(rails):
        for c in row[k]:
            out.append(c)
    return "".join(out)
```

```typescript
function railFence(plain: string, rails: number): string {
  const row: string[][] = Array.from({ length: rails }, () => []);
  let r = 0;
  let step = 1;
  for (let i = 0; i < plain.length; i++) {
    row[r].push(plain[i]);
    if (r + step < 0 || r + step >= rails) {
      step = -step;
    }
    r += step;
  }
  const out: string[] = [];
  for (let k = 0; k < rails; k++) {
    for (const c of row[k]) {
      out.push(c);
    }
  }
  return out.join("");
}
```

```cpp
#include <string>
#include <vector>

std::string railFence(const std::string& plain, int rails) {
    std::vector<std::vector<char>> row(rails);
    int r = 0;
    int step = 1;
    for (int i = 0; i < (int)plain.size(); i++) {
        row[r].push_back(plain[i]);
        if (r + step < 0 || r + step >= rails) {
            step = -step;
        }
        r += step;
    }
    std::vector<char> out;
    for (int k = 0; k < rails; k++) {
        for (char c : row[k]) {
            out.push_back(c);
        }
    }
    return std::string(out.begin(), out.end());
}
```

```rust
fn rail_fence(plain: &str, rails: i32) -> String {
    let mut row: Vec<Vec<char>> = vec![Vec::new(); rails as usize];
    let mut r: i32 = 0;
    let mut step: i32 = 1;
    for i in 0..plain.len() as i32 {
        row[r as usize].push(plain.as_bytes()[i as usize] as char);
        if r + step < 0 || r + step >= rails {
            step = -step;
        }
        r += step;
    }
    let mut out: Vec<char> = vec![];
    for k in 0..rails {
        for &c in &row[k as usize] {
            out.push(c);
        }
    }
    out.iter().collect::<String>()
}
```

```csharp
static string RailFence(string plain, int rails)
{
    List<List<char>> row = Enumerable.Range(0, rails).Select(_ => new List<char>()).ToList();
    int r = 0;
    int step = 1;
    for (int i = 0; i < plain.Length; i++)
    {
        row[r].Add(plain[i]);
        if (r + step < 0 || r + step >= rails)
        {
            step = -step;
        }
        r += step;
    }
    var @out = new List<char>();
    for (int k = 0; k < rails; k++)
    {
        foreach (char c in row[k])
        {
            @out.Add(c);
        }
    }
    return string.Concat(@out);
}
```
