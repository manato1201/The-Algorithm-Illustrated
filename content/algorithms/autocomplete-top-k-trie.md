---
name: 入力補完(上位候補つきトライ)
category: 情報検索・ランキング
subcategory: スコアリング
complexity: "1 文字が O(1)"
summary: トライの節ごとに「この先で人気の高い語」を前もって入れておき、1 文字打つたびに候補をすぐに出す。
---

## 概要

1 文字打つごとに全部の語を調べていては、指に追い付かない。打った文字までの節の下にある語を毎回集めるのも、短い文字だと何万語にもなる。そこで、上位の数語だけを節に覚えさせておけば、たどるだけで答えが出る。検索の窓や、携帯の予測変換でおなじみの仕組み。

## 仕組み

1. 語を 1 文字ずつ節に分けて木に入れる
2. 通った節に、人気の順で上位 k 語を残す
3. 打った文字の節へ進み、覚えてある候補を出す

## 特性・トレードオフ

- **長所**: 候補を出す時間が、語の数によらない
- **弱点**: 人気が変わると、通り道の節を全部直す

## 実装例

`complete(["car","cat","care","dog","cart","cap"],[50,90,70,60,20,40],3,"car")` の結果は `[2,0,4]`(図と同じ入力)。

```python
def complete(words: list[str], hot: list[int], k: int, typed: str) -> list[int]:
    parent = [-1]
    letter = [32]
    top = [[] for _ in range(1)]
    order = list(range(len(words)))
    order.sort(key=lambda i: -hot[i])
    for i in order:
        at = 0
        for c in words[i]:
            next_ = -1
            for v in range(1, len(parent)):
                if parent[v] == at and letter[v] == ord(c):
                    next_ = v
            if next_ < 0:
                next_ = len(parent)
                parent.append(at)
                letter.append(ord(c))
                empty: list[int] = []
                top.append(empty)
            at = next_
            if len(top[at]) < k:
                top[at].append(i)
    at = 0
    for c in typed:
        for v in range(1, len(parent)):
            if parent[v] == at and letter[v] == ord(c):
                at = v
                break
    return top[at]
```

```typescript
function complete(words: string[], hot: number[], k: number, typed: string): number[] {
  const parent = [-1];
  const letter = [32];
  const top = Array.from({ length: 1 }, (): number[] => []);
  const order = Array.from({ length: words.length }, (_, i) => i);
  order.sort((x, y) => -hot[x] - -hot[y]);
  for (const i of order) {
    let at = 0;
    for (const c of words[i]) {
      let next = -1;
      for (let v = 1; v < parent.length; v++) {
        if (parent[v] === at && letter[v] === c.charCodeAt(0)) {
          next = v;
        }
      }
      if (next < 0) {
        next = parent.length;
        parent.push(at);
        letter.push(c.charCodeAt(0));
        const empty: number[] = [];
        top.push(empty);
      }
      at = next;
      if (top[at].length < k) {
        top[at].push(i);
      }
    }
  }
  let at = 0;
  for (const c of typed) {
    for (let v = 1; v < parent.length; v++) {
      if (parent[v] === at && letter[v] === c.charCodeAt(0)) {
        at = v;
        break;
      }
    }
  }
  return top[at];
}
```

```cpp
#include <algorithm>
#include <numeric>
#include <string>
#include <vector>

// 0, 1, …, n-1
std::vector<int> range(int n) {
    std::vector<int> v(n);
    std::iota(v.begin(), v.end(), 0);
    return v;
}

std::vector<int> complete(const std::vector<std::string>& words, const std::vector<int>& hot, int k, const std::string& typed) {
    std::vector<int> parent = {-1};
    std::vector<int> letter = {32};
    std::vector<std::vector<int>> top(1);
    std::vector<int> order = range((int)words.size());
    std::stable_sort(order.begin(), order.end(), [&](const auto& x, const auto& y) { return -hot[x] < -hot[y]; });
    for (int i : order) {
        int at = 0;
        for (char c : words[i]) {
            int next = -1;
            for (int v = 1; v < (int)parent.size(); v++) {
                if (parent[v] == at && letter[v] == (int)c) {
                    next = v;
                }
            }
            if (next < 0) {
                next = (int)parent.size();
                parent.push_back(at);
                letter.push_back((int)c);
                std::vector<int> empty;
                top.push_back(empty);
            }
            at = next;
            if ((int)top[at].size() < k) {
                top[at].push_back(i);
            }
        }
    }
    int at = 0;
    for (char c : typed) {
        for (int v = 1; v < (int)parent.size(); v++) {
            if (parent[v] == at && letter[v] == (int)c) {
                at = v;
                break;
            }
        }
    }
    return top[at];
}
```

```rust
fn complete(words: &[String], hot: &[i32], k: i32, typed: &str) -> Vec<i32> {
    let mut parent = vec![-1];
    let mut letter = vec![32];
    let mut top: Vec<Vec<i32>> = vec![Vec::new(); 1];
    let mut order = (0..words.len() as i32).collect::<Vec<i32>>();
    order.sort_by_key(|&i| -hot[i as usize]);
    for &i in &order {
        let mut at: i32 = 0;
        for c in words[i as usize].chars() {
            let mut next: i32 = -1;
            for v in 1..parent.len() as i32 {
                if parent[v as usize] == at && letter[v as usize] == c as i32 {
                    next = v;
                }
            }
            if next < 0 {
                next = parent.len() as i32;
                parent.push(at);
                letter.push(c as i32);
                let empty: Vec<i32> = vec![];
                top.push(empty.clone());
            }
            at = next;
            if (top[at as usize].len() as i32) < k {
                top[at as usize].push(i);
            }
        }
    }
    let mut at: i32 = 0;
    for c in typed.chars() {
        for v in 1..parent.len() as i32 {
            if parent[v as usize] == at && letter[v as usize] == c as i32 {
                at = v;
                break;
            }
        }
    }
    top[at as usize].clone()
}
```

```csharp
static List<int> Complete(List<string> words, List<int> hot, int k, string typed)
{
    var parent = new List<int> { -1 };
    var letter = new List<int> { 32 };
    List<List<int>> top = Enumerable.Range(0, 1).Select(_ => new List<int>()).ToList();
    List<int> order = Enumerable.Range(0, words.Count).ToList();
    order = order.OrderBy(i => -hot[i]).ToList();
    foreach (int i in order)
    {
        int at2 = 0;
        foreach (char c in words[i])
        {
            int next = -1;
            for (int v = 1; v < parent.Count; v++)
            {
                if (parent[v] == at2 && letter[v] == (int)c)
                {
                    next = v;
                }
            }
            if (next < 0)
            {
                next = parent.Count;
                parent.Add(at2);
                letter.Add((int)c);
                var empty = new List<int>();
                top.Add(empty);
            }
            at2 = next;
            if (top[at2].Count < k)
            {
                top[at2].Add(i);
            }
        }
    }
    int at = 0;
    foreach (char c in typed)
    {
        for (int v = 1; v < parent.Count; v++)
        {
            if (parent[v] == at && letter[v] == (int)c)
            {
                at = v;
                break;
            }
        }
    }
    return top[at];
}
```
