---
name: 何語で書かれているかを当てる
category: 自然言語処理
subcategory: トークン化・前処理
complexity: O(文字数 + 順位表の長さ)
summary: 文の中のよく出る切れ端の順位を、言葉ごとの順位表と比べ、順位のずれがいちばん小さい言葉を答える。
---

## 概要

1994 年、キャヴナーとトレンクルは、文字の切れ端を多い順に並べた表だけで、短い文でも 99% 以上、何語かを当てられることを示した。辞書も文法も要らず、数えるだけでよい。検索の前の振り分けや、メールの仕分けなどで長く使われてきた。

## 仕組み

1. 言葉ごとに、見本の文からよく出る切れ端の順位表を作る
2. 調べる文の順位表も作る
3. 切れ端ごとに順位のずれを足す。表にない物は最大のずれにする
4. 合計が最も小さい言葉を答える

## 特性・トレードオフ

- **長所**: 書き間違いや、知らない語があっても崩れにくい

## 実装例

`identify(["the cat sat on the mat and the hat","der hund und die katze und der mann","le chat est sur la table et la chaise"],"the man and the hen")` の結果は `0`(図と同じ入力)。

```python
def identify(sample: list[str], s: str) -> int:
    ranks: list[list[int]] = []
    all = sample[:]
    all.append(s)
    for t in all:
        many = [0] * 26
        order = list(range(26))
        for i in range(len(t)):
            if t[i] != " ":
                many[ord(t[i]) - 97] += 1
        order.sort(key=lambda c: -many[c] * 100 + c)
        ranks.append(order[0:7])
    mine = ranks.pop()
    best = 0
    low = 10**9
    for k in range(len(ranks)):
        gap = 0
        for i in range(len(mine)):
            at = -1
            for j in range(len(ranks[k])):
                if ranks[k][j] == mine[i]:
                    at = j
            gap += 7 if at < 0 else abs(at - i)
        if gap < low:
            low = gap
            best = k
    return best
```

```typescript
function identify(sample: string[], s: string): number {
  const ranks: number[][] = [];
  const all = [...sample];
  all.push(s);
  for (const t of all) {
    const many = Array<number>(26).fill(0);
    const order = Array.from({ length: 26 }, (_, i) => i);
    for (let i = 0; i < t.length; i++) {
      if (t[i] !== " ") {
        many[t[i].charCodeAt(0) - 97]++;
      }
    }
    order.sort((x, y) => -many[x] * 100 + x - (-many[y] * 100 + y));
    ranks.push(order.slice(0, 7));
  }
  const mine = ranks.pop()!;
  let best = 0;
  let low = 1e9;
  for (let k = 0; k < ranks.length; k++) {
    let gap = 0;
    for (let i = 0; i < mine.length; i++) {
      let at = -1;
      for (let j = 0; j < ranks[k].length; j++) {
        if (ranks[k][j] === mine[i]) {
          at = j;
        }
      }
      gap += at < 0 ? 7 : Math.abs(at - i);
    }
    if (gap < low) {
      low = gap;
      best = k;
    }
  }
  return best;
}
```

```cpp
#include <algorithm>
#include <cmath>
#include <numeric>
#include <string>
#include <vector>

// 0, 1, …, n-1
std::vector<int> range(int n) {
    std::vector<int> v(n);
    std::iota(v.begin(), v.end(), 0);
    return v;
}

int identify(const std::vector<std::string>& sample, const std::string& s) {
    std::vector<std::vector<int>> ranks;
    std::vector<std::string> all = sample;
    all.push_back(s);
    for (const std::string& t : all) {
        std::vector<int> many(26, 0);
        std::vector<int> order = range(26);
        for (int i = 0; i < (int)t.size(); i++) {
            if (t[i] != ' ') {
                many[(int)t[i] - 97]++;
            }
        }
        std::stable_sort(order.begin(), order.end(), [&](const auto& x, const auto& y) { return -many[x] * 100 + x < -many[y] * 100 + y; });
        ranks.push_back(std::vector<int>(order.begin() + 0, order.begin() + 7));
    }
    std::vector<int> mine = ranks.back();
    ranks.pop_back();
    int best = 0;
    int low = 1000000000;
    for (int k = 0; k < (int)ranks.size(); k++) {
        int gap = 0;
        for (int i = 0; i < (int)mine.size(); i++) {
            int at = -1;
            for (int j = 0; j < (int)ranks[k].size(); j++) {
                if (ranks[k][j] == mine[i]) {
                    at = j;
                }
            }
            gap += at < 0 ? 7 : std::abs(at - i);
        }
        if (gap < low) {
            low = gap;
            best = k;
        }
    }
    return best;
}
```

```rust
fn identify(sample: &[String], s: &str) -> i32 {
    let mut ranks: Vec<Vec<i32>> = vec![];
    let mut all = sample.to_vec();
    all.push(s.to_string());
    for t in &all {
        let mut many = vec![0; 26];
        let mut order = (0..26).collect::<Vec<i32>>();
        for i in 0..t.len() as i32 {
            if t.as_bytes()[i as usize] as char != ' ' {
                many[((t.as_bytes()[i as usize] as char) as i32 - 97) as usize] += 1;
            }
        }
        order.sort_by_key(|&c| -many[c as usize] * 100 + c);
        ranks.push(order[0..7].to_vec());
    }
    let mine = ranks.pop().unwrap();
    let mut best: i32 = 0;
    let mut low = 1_000_000_000;
    for k in 0..ranks.len() as i32 {
        let mut gap: i32 = 0;
        for i in 0..mine.len() as i32 {
            let mut at: i32 = -1;
            for j in 0..ranks[k as usize].len() as i32 {
                if ranks[k as usize][j as usize] == mine[i as usize] {
                    at = j;
                }
            }
            gap += if at < 0 { 7 } else { (at - i).abs() };
        }
        if gap < low {
            low = gap;
            best = k;
        }
    }
    best
}
```

```csharp
static int Identify(List<string> sample, string s)
{
    var ranks = new List<List<int>>();
    var all = new List<string>(sample);
    all.Add(s);
    foreach (string t in all)
    {
        List<int> many = Enumerable.Repeat(0, 26).ToList();
        List<int> order = Enumerable.Range(0, 26).ToList();
        for (int i = 0; i < t.Length; i++)
        {
            if (t[i] != ' ')
            {
                many[(int)t[i] - 97]++;
            }
        }
        order = order.OrderBy(c => -many[c] * 100 + c).ToList();
        ranks.Add(order.GetRange(0, 7 - 0));
    }
    List<int> mine = ranks[^1];
    ranks.RemoveAt(ranks.Count - 1);
    int best = 0;
    int low = 1_000_000_000;
    for (int k = 0; k < ranks.Count; k++)
    {
        int gap = 0;
        for (int i = 0; i < mine.Count; i++)
        {
            int at = -1;
            for (int j = 0; j < ranks[k].Count; j++)
            {
                if (ranks[k][j] == mine[i])
                {
                    at = j;
                }
            }
            gap += at < 0 ? 7 : Math.Abs(at - i);
        }
        if (gap < low)
        {
            low = gap;
            best = k;
        }
    }
    return best;
}
```
