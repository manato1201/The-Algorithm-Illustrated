---
name: コドンの翻訳
category: バイオインフォマティクス
subcategory: 配列アラインメント
complexity: O(n)
summary: DNA を 3 文字ずつ読み、対応する表を引いてアミノ酸の並びに変える。
---

## 概要

4 種類の文字で 20 種類のアミノ酸を表すには、2 文字(16 通り)では足りず、3 文字(64 通り)がいる。1961 年、ニーレンバーグが「UUU はフェニルアラニン」と突き止めてから、数年で全部の対応が分かった。ほとんどすべての生き物が、同じ表を使っている。

## 仕組み

1. 3 文字を 1 組として取り出す
2. 3 文字を 4 進数の番号に直し、64 個の表を引く
3. 終わりの印(*)が出たら止める

## 特性・トレードオフ

- **計算量**: 配列の長さに比例
- **余りの意味**: 64 通りで 20 種類なので、3 文字目の間違いは影響しないことが多い

## 実装例

`translate("ATGTTTGGCAAATGCGATTAA")` の結果は `"MFGKCD"`(図と同じ入力)。

```python
def translate(s: str) -> str:
    list_ = "FFLLSSSSYY**CC*WLLLLPPPPHHQQRRRRIIIMTTTTNNKKSSRRVVVVAAAADDEEGGGG"
    base = list("TCAG")
    table = list(list_)
    a = list(s)
    out: list[str] = []
    i = 0
    while i + 3 <= len(a):
        k = 0
        for j in range(3):
            k = k * 4 + base.index(a[i + j])
        stop = table[k] == "*"
        if not stop:
            out.append(table[k])
        if stop:
            break
        i += 3
    return "".join(out)
```

```typescript
function translate(s: string): string {
  const list = "FFLLSSSSYY**CC*WLLLLPPPPHHQQRRRRIIIMTTTTNNKKSSRRVVVVAAAADDEEGGGG";
  const base = [..."TCAG"];
  const table = [...list];
  const a = [...s];
  const out: string[] = [];
  for (let i = 0; i + 3 <= a.length; i += 3) {
    let k = 0;
    for (let j = 0; j < 3; j++) {
      k = k * 4 + base.indexOf(a[i + j]);
    }
    const stop = table[k] === "*";
    if (!stop) {
      out.push(table[k]);
    }
    if (stop) {
      break;
    }
  }
  return out.join("");
}
```

```cpp
#include <algorithm>
#include <string>
#include <vector>

std::string translate(const std::string& s) {
    std::string list = "FFLLSSSSYY**CC*WLLLLPPPPHHQQRRRRIIIMTTTTNNKKSSRRVVVVAAAADDEEGGGG";
    std::vector<char> base = std::vector<char>{'T', 'C', 'A', 'G'};
    std::vector<char> table = std::vector<char>(list.begin(), list.end());
    std::vector<char> a = std::vector<char>(s.begin(), s.end());
    std::vector<char> out;
    for (int i = 0; i + 3 <= (int)a.size(); i += 3) {
        int k = 0;
        for (int j = 0; j < 3; j++) {
            k = k * 4 + (int)(std::find(base.begin(), base.end(), a[i + j]) - base.begin());
        }
        bool stop = table[k] == '*';
        if (!stop) {
            out.push_back(table[k]);
        }
        if (stop) {
            break;
        }
    }
    return std::string(out.begin(), out.end());
}
```

```rust
fn translate(s: &str) -> String {
    let list = "FFLLSSSSYY**CC*WLLLLPPPPHHQQRRRRIIIMTTTTNNKKSSRRVVVVAAAADDEEGGGG".to_string();
    let base = "TCAG".chars().collect::<Vec<char>>();
    let table = list.chars().collect::<Vec<char>>();
    let a = s.chars().collect::<Vec<char>>();
    let mut out: Vec<char> = vec![];
    let mut i: i32 = 0;
    while i + 3 <= a.len() as i32 {
        let mut k: i32 = 0;
        for j in 0..3 {
            k = k * 4 + base.iter().position(|v| *v == a[(i + j) as usize]).unwrap() as i32;
        }
        let stop = table[k as usize] == '*';
        if !stop {
            out.push(table[k as usize]);
        }
        if stop {
            break;
        }
        i += 3;
    }
    out.iter().collect::<String>()
}
```

```csharp
static string Translate(string s)
{
    string list = "FFLLSSSSYY**CC*WLLLLPPPPHHQQRRRRIIIMTTTTNNKKSSRRVVVVAAAADDEEGGGG";
    List<char> @base = "TCAG".ToList();
    List<char> table = list.ToList();
    List<char> a = s.ToList();
    var @out = new List<char>();
    for (int i = 0; i + 3 <= a.Count; i += 3)
    {
        int k = 0;
        for (int j = 0; j < 3; j++)
        {
            k = k * 4 + @base.IndexOf(a[i + j]);
        }
        bool stop = table[k] == '*';
        if (!stop)
        {
            @out.Add(table[k]);
        }
        if (stop)
        {
            break;
        }
    }
    return string.Concat(@out);
}
```
