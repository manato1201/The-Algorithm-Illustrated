---
name: トライによる予約語の判定
category: コンパイラ・構文解析
subcategory: 字句解析
complexity: O(文字数)
summary: 予約語を木に入れておき、文字を 1 つずつたどって、予約語かただの名前かを見分ける。
---

## 概要

字句解析では、読んだ単語が if や while のような予約語かどうかを必ず調べる。1 つずつ比べると予約語の数だけ手間がかかる。共通の頭をまとめた木をたどれば、単語の長さだけの手間で決まる。V8 などの実行系も、これに近い分岐を自動で作っている。

## 仕組み

1. 予約語を 1 文字ずつ、木に入れる
2. 単語の文字に合わせて木を下る
3. 下りきった所に「終わり」の印があれば予約語

## 特性・トレードオフ

- **計算量**: 単語の長さに比例(予約語の数によらない)
- **ほかの方法**: 決まった予約語だけに合う完全ハッシュ

## 実装例

`keywordTrie(["if","in","int","for","fn"],["int","inta","fo","if"])` の結果は `[2,-1,-1,0]`(図と同じ入力)。

```python
def keyword_trie(words: list[str], query: list[str]) -> list[int]:
    next_ = [{}]
    end = [-1]
    out: list[int] = []
    for k in range(len(words)):
        u = 0
        for c in list(words[k]):
            if not c in next_[u]:
                made = len(next_)
                next_[u][c] = made
                next_.append({})
                end.append(-1)
            u = next_[u][c]
        end[u] = k
    for q in query:
        u = 0
        read = 0
        for c in list(q):
            if not c in next_[u]:
                u = -1
                break
            u = next_[u][c]
            read += 1
        out.append(-1 if u < 0 else end[u])
    return out
```

```typescript
function keywordTrie(words: string[], query: string[]): number[] {
  const next: Map<string, number>[] = [new Map<string, number>()];
  const end: number[] = [-1];
  const out: number[] = [];
  for (let k = 0; k < words.length; k++) {
    let u = 0;
    for (const c of [...words[k]]) {
      if (!next[u].has(c)) {
        const made = next.length;
        next[u].set(c, made);
        next.push(new Map<string, number>());
        end.push(-1);
      }
      u = next[u].get(c)!;
    }
    end[u] = k;
  }
  for (const q of query) {
    let u = 0;
    let read = 0;
    for (const c of [...q]) {
      if (!next[u].has(c)) {
        u = -1;
        break;
      }
      u = next[u].get(c)!;
      read++;
    }
    out.push(u < 0 ? -1 : end[u]);
  }
  return out;
}
```

```cpp
#include <map>
#include <string>
#include <vector>

std::vector<int> keywordTrie(const std::vector<std::string>& words, const std::vector<std::string>& query) {
    std::vector<std::map<char, int>> next = {std::map<char, int>{}};
    std::vector<int> end = {-1};
    std::vector<int> out;
    for (int k = 0; k < (int)words.size(); k++) {
        int u = 0;
        for (char c : std::vector<char>(words[k].begin(), words[k].end())) {
            if (!(next[u].count(c) > 0)) {
                int made = (int)next.size();
                next[u][c] = made;
                next.push_back(std::map<char, int>{});
                end.push_back(-1);
            }
            u = next[u].at(c);
        }
        end[u] = k;
    }
    for (const std::string& q : query) {
        int u = 0;
        int read = 0;
        for (char c : std::vector<char>(q.begin(), q.end())) {
            if (!(next[u].count(c) > 0)) {
                u = -1;
                break;
            }
            u = next[u].at(c);
            read++;
        }
        out.push_back(u < 0 ? -1 : end[u]);
    }
    return out;
}
```

```rust
use std::collections::BTreeMap;

fn keyword_trie(words: &[String], query: &[String]) -> Vec<i32> {
    let mut next = vec![BTreeMap::new()];
    let mut end = vec![-1];
    let mut out: Vec<i32> = vec![];
    for k in 0..words.len() as i32 {
        let mut u: i32 = 0;
        for c in words[k as usize].chars().collect::<Vec<char>>() {
            if !next[u as usize].contains_key(&c) {
                let made = next.len() as i32;
                next[u as usize].insert(c, made);
                next.push(BTreeMap::new());
                end.push(-1);
            }
            u = next[u as usize][&c];
        }
        end[u as usize] = k;
    }
    for q in query {
        let mut u: i32 = 0;
        let mut read: i32 = 0;
        for c in q.chars().collect::<Vec<char>>() {
            if !next[u as usize].contains_key(&c) {
                u = -1;
                break;
            }
            u = next[u as usize][&c];
            read += 1;
        }
        out.push(if u < 0 { -1 } else { end[u as usize] });
    }
    out
}
```

```csharp
static List<int> KeywordTrie(List<string> words, List<string> query)
{
    var next = new List<Dictionary<char, int>> { new Dictionary<char, int>() };
    var end = new List<int> { -1 };
    var @out = new List<int>();
    for (int k = 0; k < words.Count; k++)
    {
        int u = 0;
        foreach (char c in words[k].ToList())
        {
            if (!next[u].ContainsKey(c))
            {
                int made = next.Count;
                next[u][c] = made;
                next.Add(new Dictionary<char, int>());
                end.Add(-1);
            }
            u = next[u][c];
        }
        end[u] = k;
    }
    foreach (string q in query)
    {
        int u = 0;
        int read = 0;
        foreach (char c in q.ToList())
        {
            if (!next[u].ContainsKey(c))
            {
                u = -1;
                break;
            }
            u = next[u][c];
            read++;
        }
        @out.Add(u < 0 ? -1 : end[u]);
    }
    return @out;
}
```
