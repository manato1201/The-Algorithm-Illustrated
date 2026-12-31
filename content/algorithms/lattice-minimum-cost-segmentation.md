---
name: ラティスの最小コスト分割
category: 自然言語処理
subcategory: トークン化・前処理
complexity: O(候補の数)
summary: 単語の候補を全部つないだ道の中から、費用の合計が最も小さい分け方を選ぶ。
---

## 概要

左から長い単語を取るだけでは、後で行き詰まっても戻れない。すべての候補を並べて「単語の費用」と「つながりの費用」の合計が最小の道を選べば、文全体で自然な分け方になる。MeCab など、日本語の形態素解析の中心にある考え方。図では、空白を取った英語の文で試す。

## 仕組み

1. 文字の場所ごとに、辞書にある単語をすべて並べる
2. 左から、そこまでの最小の費用を求める
3. 最後から戻って、選んだ単語を取り出す

## 特性・トレードオフ

- **計算量**: 候補のつながりの数に比例(動的計画法)
- **費用の決め方**: 大量の文から学習する

## 実装例

`lattice("thetabledownthere",["the","theta","table","bled","own","down","there","here"],[1,7,4,6,4,3,2,3])` の結果は `["the","table","down","there"]`(図と同じ入力)。

```python
def lattice(s: str, words: list[str], cost: list[int]) -> list[str]:
    a = list(s)
    n = len(a)
    best = [10**9] * (n + 1)
    pick = [-1] * (n + 1)
    best[0] = 0
    for i in range(n):
        if best[i] >= 10**9:
            continue
        for k in range(len(words)):
            w = list(words[k])
            if i + len(w) > n or "".join(a[i:i + len(w)]) != words[k]:
                continue
            c = best[i] + cost[k] + 1
            if c < best[i + len(w)]:
                best[i + len(w)] = c
                pick[i + len(w)] = k
    out: list[str] = []
    i = n
    while i > 0:
        out.append(words[pick[i]])
        i -= len(list(words[pick[i]]))
    out.reverse()
    return out
```

```typescript
function lattice(s: string, words: string[], cost: number[]): string[] {
  const a = [...s];
  const n = a.length;
  const best = Array<number>(n + 1).fill(1e9);
  const pick = Array<number>(n + 1).fill(-1);
  best[0] = 0;
  for (let i = 0; i < n; i++) {
    if (best[i] >= 1e9) {
      continue;
    }
    for (let k = 0; k < words.length; k++) {
      const w = [...words[k]];
      if (i + w.length > n || a.slice(i, i + w.length).join("") !== words[k]) {
        continue;
      }
      const c = best[i] + cost[k] + 1;
      if (c < best[i + w.length]) {
        best[i + w.length] = c;
        pick[i + w.length] = k;
      }
    }
  }
  const out: string[] = [];
  let i = n;
  while (i > 0) {
    out.push(words[pick[i]]);
    i -= [...words[pick[i]]].length;
  }
  out.reverse();
  return out;
}
```

```cpp
#include <algorithm>
#include <string>
#include <vector>

std::vector<std::string> lattice(const std::string& s, const std::vector<std::string>& words, const std::vector<int>& cost) {
    std::vector<char> a = std::vector<char>(s.begin(), s.end());
    int n = (int)a.size();
    std::vector<int> best(n + 1, 1000000000);
    std::vector<int> pick(n + 1, -1);
    best[0] = 0;
    for (int i = 0; i < n; i++) {
        if (best[i] >= 1000000000) {
            continue;
        }
        for (int k = 0; k < (int)words.size(); k++) {
            std::vector<char> w = std::vector<char>(words[k].begin(), words[k].end());
            if (i + (int)w.size() > n || std::string(a.begin() + i, a.begin() + (i + (int)w.size())) != words[k]) {
                continue;
            }
            int c = best[i] + cost[k] + 1;
            if (c < best[i + (int)w.size()]) {
                best[i + (int)w.size()] = c;
                pick[i + (int)w.size()] = k;
            }
        }
    }
    std::vector<std::string> out;
    int i = n;
    while (i > 0) {
        out.push_back(words[pick[i]]);
        i -= (int)std::vector<char>(words[pick[i]].begin(), words[pick[i]].end()).size();
    }
    std::reverse(out.begin(), out.end());
    return out;
}
```

```rust
fn lattice(s: &str, words: &[String], cost: &[i32]) -> Vec<String> {
    let a = s.chars().collect::<Vec<char>>();
    let n = a.len() as i32;
    let mut best = vec![1_000_000_000; (n + 1) as usize];
    let mut pick = vec![-1; (n + 1) as usize];
    best[0] = 0;
    for i in 0..n {
        if best[i as usize] >= 1_000_000_000 {
            continue;
        }
        for k in 0..words.len() as i32 {
            let w = words[k as usize].chars().collect::<Vec<char>>();
            if i + w.len() as i32 > n || a[i as usize..(i + w.len() as i32) as usize].to_vec().iter().collect::<String>()[..] != words[k as usize][..] {
                continue;
            }
            let c = best[i as usize] + cost[k as usize] + 1;
            if c < best[(i + w.len() as i32) as usize] {
                best[(i + w.len() as i32) as usize] = c;
                pick[(i + w.len() as i32) as usize] = k;
            }
        }
    }
    let mut out: Vec<String> = vec![];
    let mut i = n;
    while i > 0 {
        out.push(words[pick[i as usize] as usize].clone());
        i -= words[pick[i as usize] as usize].chars().collect::<Vec<char>>().len() as i32;
    }
    out.reverse();
    out
}
```

```csharp
static List<string> Lattice(string s, List<string> words, List<int> cost)
{
    List<char> a = s.ToList();
    int n = a.Count;
    List<int> best = Enumerable.Repeat(1_000_000_000, n + 1).ToList();
    List<int> pick = Enumerable.Repeat(-1, n + 1).ToList();
    best[0] = 0;
    for (int i2 = 0; i2 < n; i2++)
    {
        if (best[i2] >= 1_000_000_000)
        {
            continue;
        }
        for (int k = 0; k < words.Count; k++)
        {
            List<char> w = words[k].ToList();
            if (i2 + w.Count > n || string.Concat(a.GetRange(i2, i2 + w.Count - i2)) != words[k])
            {
                continue;
            }
            int c = best[i2] + cost[k] + 1;
            if (c < best[i2 + w.Count])
            {
                best[i2 + w.Count] = c;
                pick[i2 + w.Count] = k;
            }
        }
    }
    var @out = new List<string>();
    int i = n;
    while (i > 0)
    {
        @out.Add(words[pick[i]]);
        i -= words[pick[i]].ToList().Count;
    }
    @out.Reverse();
    return @out;
}
```
