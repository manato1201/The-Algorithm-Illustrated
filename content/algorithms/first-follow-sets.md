---
name: FIRST 集合と FOLLOW 集合
category: コンパイラ・構文解析
subcategory: 構文解析
complexity: O(規則の大きさ × 回数)
summary: それぞれの記号が「何で始まり、後に何が来るか」を、変わらなくなるまで集める。
---

## 概要

次の 1 文字を見ただけでどの規則を使うか決めるには、「この規則は何の文字で始まりうるか」を前もって知っておく必要がある。規則は互いに呼び合うので、1 回では求まらない。変わらなくなるまで足し続ける、という考え方で解く。

## 仕組み

1. 各規則の先頭の記号が始まる文字を、左辺の FIRST に足す
2. 変わらなくなるまでくり返す
3. 規則の中で後に続く記号の FIRST を、FOLLOW に足す

## 特性・トレードオフ

- **使いどころ**: LL(1) と SLR(1) の表作り
- **計算量**: 規則の数 × 変わる回数

## 実装例

`firstSets([["E","T","R"],["R","+","T","R"],["R","e"],["T","F","Q"],["Q","*","F","Q"],["Q","e"],["F","(","E",")"],["F","i"]])` の結果は `["(i","+e","(i","*e","(i"]`(図と同じ入力)。

```python
def first_sets(rule: list[list[str]]) -> list[str]:
    head = ["E", "R", "T", "Q", "F"]
    first = [[] for _ in range(5)]
    again = True
    while again:
        again = False
        for r in rule:
            at = head.index(r[0])
            add = list(r[1])
            if r[1] in head:
                add = first[head.index(r[1])][:]
            fresh: list[str] = []
            for c in add:
                if c in first[at]:
                    continue
                first[at].append(c)
                fresh.append(c)
            if len(fresh) == 0:
                continue
            again = True
    out: list[str] = []
    for s in first:
        out.append("".join(s))
    return out
```

```typescript
function firstSets(rule: string[][]): string[] {
  const head = ["E", "R", "T", "Q", "F"];
  const first: string[][] = Array.from({ length: 5 }, () => []);
  let again = true;
  while (again) {
    again = false;
    for (const r of rule) {
      const at = head.indexOf(r[0]);
      let add: string[] = [...r[1]];
      if (head.includes(r[1])) {
        add = [...first[head.indexOf(r[1])]];
      }
      const fresh: string[] = [];
      for (const c of add) {
        if (first[at].includes(c)) {
          continue;
        }
        first[at].push(c);
        fresh.push(c);
      }
      if (fresh.length === 0) {
        continue;
      }
      again = true;
    }
  }
  const out: string[] = [];
  for (const s of first) {
    out.push(s.join(""));
  }
  return out;
}
```

```cpp
#include <algorithm>
#include <string>
#include <vector>

std::vector<std::string> firstSets(const std::vector<std::vector<std::string>>& rule) {
    std::vector<std::string> head = {"E", "R", "T", "Q", "F"};
    std::vector<std::vector<char>> first(5);
    bool again = true;
    while (again) {
        again = false;
        for (const std::vector<std::string>& r : rule) {
            int at = (int)(std::find(head.begin(), head.end(), r[0]) - head.begin());
            std::vector<char> add = std::vector<char>(r[1].begin(), r[1].end());
            if (std::find(head.begin(), head.end(), r[1]) != head.end()) {
                add = first[(int)(std::find(head.begin(), head.end(), r[1]) - head.begin())];
            }
            std::vector<char> fresh;
            for (char c : add) {
                if (std::find(first[at].begin(), first[at].end(), c) != first[at].end()) {
                    continue;
                }
                first[at].push_back(c);
                fresh.push_back(c);
            }
            if ((int)fresh.size() == 0) {
                continue;
            }
            again = true;
        }
    }
    std::vector<std::string> out;
    for (const std::vector<char>& s : first) {
        out.push_back(std::string(s.begin(), s.end()));
    }
    return out;
}
```

```rust
fn first_sets(rule: &[Vec<String>]) -> Vec<String> {
    let head = vec!["E".to_string(), "R".to_string(), "T".to_string(), "Q".to_string(), "F".to_string()];
    let mut first: Vec<Vec<char>> = vec![Vec::new(); 5];
    let mut again = true;
    while again {
        again = false;
        for r in rule {
            let at = head.iter().position(|v| v == &r[0]).unwrap() as i32;
            let mut add = r[1].chars().collect::<Vec<char>>();
            if head.contains(&r[1]) {
                add = first[(head.iter().position(|v| v == &r[1]).unwrap() as i32) as usize].clone();
            }
            let mut fresh: Vec<char> = vec![];
            for &c in &add {
                if first[at as usize].contains(&c) {
                    continue;
                }
                first[at as usize].push(c);
                fresh.push(c);
            }
            if fresh.len() as i32 == 0 {
                continue;
            }
            again = true;
        }
    }
    let mut out: Vec<String> = vec![];
    for s in &first {
        out.push(s.iter().collect::<String>());
    }
    out
}
```

```csharp
static List<string> FirstSets(List<List<string>> rule)
{
    var head = new List<string> { "E", "R", "T", "Q", "F" };
    List<List<char>> first = Enumerable.Range(0, 5).Select(_ => new List<char>()).ToList();
    bool again = true;
    while (again)
    {
        again = false;
        foreach (List<string> r in rule)
        {
            int at = head.IndexOf(r[0]);
            List<char> add = r[1].ToList();
            if (head.Contains(r[1]))
            {
                add = new List<char>(first[head.IndexOf(r[1])]);
            }
            var fresh = new List<char>();
            foreach (char c in add)
            {
                if (first[at].Contains(c))
                {
                    continue;
                }
                first[at].Add(c);
                fresh.Add(c);
            }
            if (fresh.Count == 0)
            {
                continue;
            }
            again = true;
        }
    }
    var @out = new List<string>();
    foreach (List<char> s in first)
    {
        @out.Add(string.Concat(s));
    }
    return @out;
}
```
