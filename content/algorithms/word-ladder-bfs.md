---
name: 単語のはしご
category: 探索
subcategory: グラフ・経路探索
complexity: O(語数 × 文字数 × 26)
summary: "1 文字ずつ変えて別の単語へ行く最短の手順を、幅優先探索で求める。"
---

## 概要

ルイス・キャロルが考えた言葉遊び。全部の単語の組を比べて辺を作ると、語数の 2 乗かかる。1 文字を伏せた形(c*t など)を共通の目印にすれば、隣の単語をすぐに集められる。

## 仕組み

1. 各単語の 1 文字を伏せた形を作り、同じ形の単語をまとめる
2. 始めの単語から幅優先探索をする
3. 隣は、同じ「伏せた形」を持つ単語
4. 目標に届いたら、来た道を逆にたどる

## 特性・トレードオフ

- **計算量**: 伏せた形は 語数 × 文字数 だけ。組を全部比べるより少ない
- **速くする方法**: 始まりと終わりの両方から広げる(双方向探索)
- **考え方**: 目印でまとめる工夫は、似た文字列の検索でも使う

## 実装例

`wordLadder(["cat","cot","cog","dog","dot","car","bar","bag","hog"],"bar","dog")` の結果は `["bar","car","cat","cot","dot","dog"]`(図と同じ入力)。

```python
def word_ladder(words: list[str], start: str, goal: str) -> list[str]:
    same: dict[str, list[int]] = {}
    for i in range(len(words)):
        for k in range(len(words[i])):
            mask = words[i][0:k] + "*" + words[i][k + 1:]
            if not mask in same:
                same[mask] = []
            same[mask].append(i)
    from_ = [-1] * len(words)
    queue = [words.index(start)]
    from_[queue[0]] = queue[0]
    end = words.index(goal)
    while len(queue) > 0:
        v = queue.pop(0)
        if v == end:
            break
        for k in range(len(words[v])):
            mask = words[v][0:k] + "*" + words[v][k + 1:]
            for to in same[mask]:
                if from_[to] < 0:
                    from_[to] = v
                    queue.append(to)
    path = [goal]
    at = end
    while words[at] != start:
        at = from_[at]
        path.append(words[at])
    path.reverse()
    return path
```

```typescript
function wordLadder(words: string[], start: string, goal: string): string[] {
  const same = new Map<string, number[]>();
  for (let i = 0; i < words.length; i++) {
    for (let k = 0; k < words[i].length; k++) {
      const mask = words[i].slice(0, k) + "*" + words[i].slice(k + 1);
      if (!same.has(mask)) {
        same.set(mask, []);
      }
      same.get(mask)!.push(i);
    }
  }
  const from = Array<number>(words.length).fill(-1);
  const queue: number[] = [words.indexOf(start)];
  from[queue[0]] = queue[0];
  const end = words.indexOf(goal);
  while (queue.length > 0) {
    const v = queue.shift()!;
    if (v === end) {
      break;
    }
    for (let k = 0; k < words[v].length; k++) {
      const mask = words[v].slice(0, k) + "*" + words[v].slice(k + 1);
      for (const to of same.get(mask)!) {
        if (from[to] < 0) {
          from[to] = v;
          queue.push(to);
        }
      }
    }
  }
  const path: string[] = [goal];
  let at = end;
  while (words[at] !== start) {
    at = from[at];
    path.push(words[at]);
  }
  path.reverse();
  return path;
}
```

```cpp
#include <algorithm>
#include <map>
#include <string>
#include <vector>

std::vector<std::string> wordLadder(const std::vector<std::string>& words, const std::string& start, const std::string& goal) {
    std::map<std::string, std::vector<int>> same;
    for (int i = 0; i < (int)words.size(); i++) {
        for (int k = 0; k < (int)words[i].size(); k++) {
            std::string mask = words[i].substr(0, k - 0) + "*" + words[i].substr(k + 1);
            if (!(same.count(mask) > 0)) {
                same[mask] = std::vector<int>{};
            }
            same.at(mask).push_back(i);
        }
    }
    std::vector<int> from((int)words.size(), -1);
    std::vector<int> queue = {(int)(std::find(words.begin(), words.end(), start) - words.begin())};
    from[queue[0]] = queue[0];
    int end = (int)(std::find(words.begin(), words.end(), goal) - words.begin());
    while ((int)queue.size() > 0) {
        int v = queue.front();
        queue.erase(queue.begin());
        if (v == end) {
            break;
        }
        for (int k = 0; k < (int)words[v].size(); k++) {
            std::string mask = words[v].substr(0, k - 0) + "*" + words[v].substr(k + 1);
            for (int to : same.at(mask)) {
                if (from[to] < 0) {
                    from[to] = v;
                    queue.push_back(to);
                }
            }
        }
    }
    std::vector<std::string> path = {goal};
    int at = end;
    while (words[at] != start) {
        at = from[at];
        path.push_back(words[at]);
    }
    std::reverse(path.begin(), path.end());
    return path;
}
```

```rust
use std::collections::BTreeMap;

fn word_ladder(words: &[String], start: &str, goal: &str) -> Vec<String> {
    let mut same: BTreeMap<String, Vec<i32>> = BTreeMap::new();
    for i in 0..words.len() as i32 {
        for k in 0..words[i as usize].len() as i32 {
            let mask = format!("{}*{}", words[i as usize][0..k as usize].to_string(), words[i as usize][(k + 1) as usize..].to_string());
            if !same.contains_key(&mask) {
                same.insert(mask.clone(), vec![]);
            }
            same.get_mut(&mask).unwrap().push(i);
        }
    }
    let mut from = vec![-1; (words.len() as i32) as usize];
    let mut queue = vec![words.iter().position(|v| v == start).unwrap() as i32];
    from[queue[0] as usize] = queue[0];
    let end = words.iter().position(|v| v == goal).unwrap() as i32;
    while queue.len() as i32 > 0 {
        let v = queue.remove(0);
        if v == end {
            break;
        }
        for k in 0..words[v as usize].len() as i32 {
            let mask = format!("{}*{}", words[v as usize][0..k as usize].to_string(), words[v as usize][(k + 1) as usize..].to_string());
            for &to in &same[&mask] {
                if from[to as usize] < 0 {
                    from[to as usize] = v;
                    queue.push(to);
                }
            }
        }
    }
    let mut path = vec![goal.to_string()];
    let mut at = end;
    while words[at as usize][..] != start[..] {
        at = from[at as usize];
        path.push(words[at as usize].clone());
    }
    path.reverse();
    path
}
```

```csharp
static List<string> WordLadder(List<string> words, string start, string goal)
{
    var same = new Dictionary<string, List<int>>();
    for (int i = 0; i < words.Count; i++)
    {
        for (int k = 0; k < words[i].Length; k++)
        {
            string mask = words[i].Substring(0, k - 0) + "*" + words[i].Substring(k + 1);
            if (!same.ContainsKey(mask))
            {
                same[mask] = new List<int>();
            }
            same[mask].Add(i);
        }
    }
    List<int> from = Enumerable.Repeat(-1, words.Count).ToList();
    var queue = new List<int> { words.IndexOf(start) };
    from[queue[0]] = queue[0];
    int end = words.IndexOf(goal);
    while (queue.Count > 0)
    {
        int v = queue[0];
        queue.RemoveAt(0);
        if (v == end)
        {
            break;
        }
        for (int k = 0; k < words[v].Length; k++)
        {
            string mask = words[v].Substring(0, k - 0) + "*" + words[v].Substring(k + 1);
            foreach (int to in same[mask])
            {
                if (from[to] < 0)
                {
                    from[to] = v;
                    queue.Add(to);
                }
            }
        }
    }
    var path = new List<string> { goal };
    int at = end;
    while (words[at] != start)
    {
        at = from[at];
        path.Add(words[at]);
    }
    path.Reverse();
    return path;
}
```
