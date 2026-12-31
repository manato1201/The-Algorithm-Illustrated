---
name: 回文配列の検出
category: バイオインフォマティクス
subcategory: 配列アラインメント
complexity: O(n × 長さ)
summary: 逆から読んで A↔T、G↔C と入れ替えても同じになる場所を探す。はさみの酵素が切る目印になる。
---

## 概要

DNA は 2 本の鎖が逆向きに組み合っている。逆向きに読んだもう片方の鎖が同じ並びになる所は、2 つ 1 組の形をした酵素がちょうどつかまる場所になる。細菌がウイルスの DNA を切るために持つ酵素の多くが、こうした場所を切り、遺伝子工学の道具になった。

## 仕組み

1. 中心の場所を 1 つ選ぶ
2. 左右の文字が A と T、G と C の組になる間、両側へ広げる
3. 決めた長さ以上なら、目印として記録する

## 特性・トレードオフ

- **計算量**: 場所の数 × 広げた長さ
- **例**: EcoRI という酵素は GAATTC を切る

## 実装例

`dnaPalindromes("CGAATTCAGGCC",4)` の結果は `[[1,6],[8,4]]`(図と同じ入力)。

```python
def dna_palindromes(s: str, least: int) -> list[list[int]]:
    a = list(s)
    out: list[list[int]] = []
    pair: dict[str, str] = {}
    pair["A"] = "T"
    pair["T"] = "A"
    pair["G"] = "C"
    pair["C"] = "G"
    for mid in range(1, len(a)):
        l = mid - 1
        r = mid
        while l >= 0 and r < len(a) and pair[a[l]] == a[r]:
            l -= 1
            r += 1
        len_ = r - l - 1
        if len_ >= least:
            out.append([l + 1, len_])
    return out
```

```typescript
function dnaPalindromes(s: string, least: number): number[][] {
  const a = [...s];
  const out: number[][] = [];
  const pair = new Map<string, string>();
  pair.set("A", "T");
  pair.set("T", "A");
  pair.set("G", "C");
  pair.set("C", "G");
  for (let mid = 1; mid < a.length; mid++) {
    let l = mid - 1;
    let r = mid;
    while (l >= 0 && r < a.length && pair.get(a[l])! === a[r]) {
      l--;
      r++;
    }
    const len = r - l - 1;
    if (len >= least) {
      out.push([l + 1, len]);
    }
  }
  return out;
}
```

```cpp
#include <map>
#include <string>
#include <vector>

std::vector<std::vector<int>> dnaPalindromes(const std::string& s, int least) {
    std::vector<char> a = std::vector<char>(s.begin(), s.end());
    std::vector<std::vector<int>> out;
    std::map<char, char> pair;
    pair['A'] = 'T';
    pair['T'] = 'A';
    pair['G'] = 'C';
    pair['C'] = 'G';
    for (int mid = 1; mid < (int)a.size(); mid++) {
        int l = mid - 1;
        int r = mid;
        while (l >= 0 && r < (int)a.size() && pair.at(a[l]) == a[r]) {
            l--;
            r++;
        }
        int len = r - l - 1;
        if (len >= least) {
            out.push_back(std::vector<int>{l + 1, len});
        }
    }
    return out;
}
```

```rust
use std::collections::BTreeMap;

fn dna_palindromes(s: &str, least: i32) -> Vec<Vec<i32>> {
    let a = s.chars().collect::<Vec<char>>();
    let mut out: Vec<Vec<i32>> = vec![];
    let mut pair: BTreeMap<char, char> = BTreeMap::new();
    pair.insert('A', 'T');
    pair.insert('T', 'A');
    pair.insert('G', 'C');
    pair.insert('C', 'G');
    for mid in 1..a.len() as i32 {
        let mut l = mid - 1;
        let mut r = mid;
        while l >= 0 && r < a.len() as i32 && pair[&a[l as usize]] == a[r as usize] {
            l -= 1;
            r += 1;
        }
        let len = r - l - 1;
        if len >= least {
            out.push(vec![l + 1, len]);
        }
    }
    out
}
```

```csharp
static List<List<int>> DnaPalindromes(string s, int least)
{
    List<char> a = s.ToList();
    var @out = new List<List<int>>();
    var pair = new Dictionary<char, char>();
    pair['A'] = 'T';
    pair['T'] = 'A';
    pair['G'] = 'C';
    pair['C'] = 'G';
    for (int mid = 1; mid < a.Count; mid++)
    {
        int l = mid - 1;
        int r = mid;
        while (l >= 0 && r < a.Count && pair[a[l]] == a[r])
        {
            l--;
            r++;
        }
        int len = r - l - 1;
        if (len >= least)
        {
            @out.Add(new List<int> { l + 1, len });
        }
    }
    return @out;
}
```
