---
name: "1 度読みのハフマン符号"
category: 文字列
subcategory: 回文・圧縮その他
complexity: O(文字数 × 種類)
summary: 文字の回数を前もって数えずに、読みながら木を作り直し、よく出る文字ほど短い符号へ変えていく。
---

## 概要

ふつうのハフマン符号は、先に全部を読んで回数を数え、その表も一緒に送らなければならない。1973 年からファラー、ギャラガー、クヌース、ヴィッターが、読みながら木を直す方法を作り上げた。送る側と受ける側が同じ手順で木を直すので、表を送る必要がない。

## 仕組み

1. まだ出ていない文字は「新しい」の印 + 文字そのもので送る
2. 出たことのある文字は、いまの木の符号で送る
3. 回数を 1 増やし、木を直す
4. 受け取る側も、同じ順に木を直す

## 特性・トレードオフ

- **長所**: 流れてくる文を、待たずに縮められる

## 実装例

`adaptive("abacabad")` の結果は `45`(図と同じ入力)。

```python
def adaptive(s: str) -> int:
    many = [0] * 26
    bits = 0
    for i in range(len(s)):
        # いまの回数から木を作る。0 番は「新しい」の印
        parent = [-1]
        weight = [0]
        who = [-1]
        live = [0]
        for c in range(26):
            if many[c] == 0:
                continue
            live.append(len(parent))
            parent.append(-1)
            weight.append(many[c])
            who.append(c)
        while len(live) > 1:
            live.sort(key=lambda v: weight[v] * 100 + v)
            a = live.pop(0)
            b = live.pop(0)
            v = len(parent)
            parent.append(-1)
            weight.append(weight[a] + weight[b])
            who.append(-2)
            parent[a] = v
            parent[b] = v
            live.append(v)
        c = ord(s[i]) - 97
        leaf = 0
        for v in range(len(who)):
            if who[v] == c:
                leaf = v
        deep = 0
        v = leaf
        while parent[v] >= 0:
            v = parent[v]
            deep += 1
        cost = deep + 8 if leaf == 0 else deep
        bits += cost
        many[c] += 1
    return bits
```

```typescript
function adaptive(s: string): number {
  const many = Array<number>(26).fill(0);
  let bits = 0;
  for (let i = 0; i < s.length; i++) {
    // いまの回数から木を作る。0 番は「新しい」の印
    const parent = [-1];
    const weight = [0];
    const who = [-1];
    const live = [0];
    for (let c = 0; c < 26; c++) {
      if (many[c] === 0) {
        continue;
      }
      live.push(parent.length);
      parent.push(-1);
      weight.push(many[c]);
      who.push(c);
    }
    while (live.length > 1) {
      live.sort((x, y) => weight[x] * 100 + x - (weight[y] * 100 + y));
      const a = live.shift()!;
      const b = live.shift()!;
      const v = parent.length;
      parent.push(-1);
      weight.push(weight[a] + weight[b]);
      who.push(-2);
      parent[a] = v;
      parent[b] = v;
      live.push(v);
    }
    const c = s[i].charCodeAt(0) - 97;
    let leaf = 0;
    for (let v = 0; v < who.length; v++) {
      if (who[v] === c) {
        leaf = v;
      }
    }
    let deep = 0;
    let v = leaf;
    while (parent[v] >= 0) {
      v = parent[v];
      deep++;
    }
    const cost = leaf === 0 ? deep + 8 : deep;
    bits += cost;
    many[c]++;
  }
  return bits;
}
```

```cpp
#include <algorithm>
#include <string>
#include <vector>

int adaptive(const std::string& s) {
    std::vector<int> many(26, 0);
    int bits = 0;
    for (int i = 0; i < (int)s.size(); i++) {
        // いまの回数から木を作る。0 番は「新しい」の印
        std::vector<int> parent = {-1};
        std::vector<int> weight = {0};
        std::vector<int> who = {-1};
        std::vector<int> live = {0};
        for (int c = 0; c < 26; c++) {
            if (many[c] == 0) {
                continue;
            }
            live.push_back((int)parent.size());
            parent.push_back(-1);
            weight.push_back(many[c]);
            who.push_back(c);
        }
        while ((int)live.size() > 1) {
            std::stable_sort(live.begin(), live.end(), [&](const auto& x, const auto& y) { return weight[x] * 100 + x < weight[y] * 100 + y; });
            int a = live.front();
            live.erase(live.begin());
            int b = live.front();
            live.erase(live.begin());
            int v = (int)parent.size();
            parent.push_back(-1);
            weight.push_back(weight[a] + weight[b]);
            who.push_back(-2);
            parent[a] = v;
            parent[b] = v;
            live.push_back(v);
        }
        int c = (int)s[i] - 97;
        int leaf = 0;
        for (int v = 0; v < (int)who.size(); v++) {
            if (who[v] == c) {
                leaf = v;
            }
        }
        int deep = 0;
        int v = leaf;
        while (parent[v] >= 0) {
            v = parent[v];
            deep++;
        }
        int cost = leaf == 0 ? deep + 8 : deep;
        bits += cost;
        many[c]++;
    }
    return bits;
}
```

```rust
fn adaptive(s: &str) -> i32 {
    let mut many = vec![0; 26];
    let mut bits: i32 = 0;
    for i in 0..s.len() as i32 {
        // いまの回数から木を作る。0 番は「新しい」の印
        let mut parent = vec![-1];
        let mut weight = vec![0];
        let mut who = vec![-1];
        let mut live = vec![0];
        for c in 0..26 {
            if many[c as usize] == 0 {
                continue;
            }
            live.push(parent.len() as i32);
            parent.push(-1);
            weight.push(many[c as usize]);
            who.push(c);
        }
        while live.len() as i32 > 1 {
            live.sort_by_key(|&v| weight[v as usize] * 100 + v);
            let a = live.remove(0);
            let b = live.remove(0);
            let mut v = parent.len() as i32;
            parent.push(-1);
            weight.push(weight[a as usize] + weight[b as usize]);
            who.push(-2);
            parent[a as usize] = v;
            parent[b as usize] = v;
            live.push(v);
        }
        let mut c = (s.as_bytes()[i as usize] as char) as i32 - 97;
        let mut leaf: i32 = 0;
        for v in 0..who.len() as i32 {
            if who[v as usize] == c {
                leaf = v;
            }
        }
        let mut deep: i32 = 0;
        let mut v = leaf;
        while parent[v as usize] >= 0 {
            v = parent[v as usize];
            deep += 1;
        }
        let cost = if leaf == 0 { deep + 8 } else { deep };
        bits += cost;
        many[c as usize] += 1;
    }
    bits
}
```

```csharp
static int Adaptive(string s)
{
    List<int> many = Enumerable.Repeat(0, 26).ToList();
    int bits = 0;
    for (int i = 0; i < s.Length; i++)
    {
        // いまの回数から木を作る。0 番は「新しい」の印
        var parent = new List<int> { -1 };
        var weight = new List<int> { 0 };
        var who = new List<int> { -1 };
        var live = new List<int> { 0 };
        for (int c2 = 0; c2 < 26; c2++)
        {
            if (many[c2] == 0)
            {
                continue;
            }
            live.Add(parent.Count);
            parent.Add(-1);
            weight.Add(many[c2]);
            who.Add(c2);
        }
        while (live.Count > 1)
        {
            live = live.OrderBy(v2 => weight[v2] * 100 + v2).ToList();
            int a = live[0];
            live.RemoveAt(0);
            int b = live[0];
            live.RemoveAt(0);
            int v2 = parent.Count;
            parent.Add(-1);
            weight.Add(weight[a] + weight[b]);
            who.Add(-2);
            parent[a] = v2;
            parent[b] = v2;
            live.Add(v2);
        }
        int c = (int)s[i] - 97;
        int leaf = 0;
        for (int v2 = 0; v2 < who.Count; v2++)
        {
            if (who[v2] == c)
            {
                leaf = v2;
            }
        }
        int deep = 0;
        int v = leaf;
        while (parent[v] >= 0)
        {
            v = parent[v];
            deep++;
        }
        int cost = leaf == 0 ? deep + 8 : deep;
        bits += cost;
        many[c]++;
    }
    return bits;
}
```
