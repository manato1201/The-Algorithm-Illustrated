---
name: ワイスファイラー・レーマン検定
category: グラフ
subcategory: 連結性・順序
complexity: O((V + E) log V)
summary: 隣の色の集まりを自分の色に混ぜ込むことを繰り返し、2 つのグラフの違いを見つける。
---

## 概要

2 つのグラフが同じ形かどうかを調べるのは難しい。点の色を「自分の色 + 隣の色の一覧」で塗り直していくと、形の違いが色の数の違いになって表れる。1968 年の方法で、いまはグラフニューラルネットワークの表現力の目安になっている。

## 仕組み

1. 全部の点を同じ色にする
2. 「自分の色と、隣の色を並べたもの」が同じ点に、同じ新しい色を付ける
3. 色の種類が増えなくなるまで繰り返す

## 特性・トレードオフ

- **分かること**: 色の数の一覧が違えば、別の形と言い切れる
- **分からないこと**: 一覧が同じでも、別の形のことがある
- **いま**: 隣の情報を集めて混ぜる仕組みは、グラフの深層学習の基本と同じ

## 実装例

`refine(8,[[0,1],[1,2],[2,3],[3,0],[3,4],[4,5],[5,6],[5,7]])` の結果は `[0,1,0,2,3,4,5,5]`(図と同じ入力)。

```python
def refine(n: int, edges: list[list[int]]) -> list[int]:
    color = [0] * n
    kinds = 1
    while True:
        sign: list[str] = []
        for v in range(n):
            near: list[int] = []
            for a, b in edges:
                if a == v:
                    near.append(color[b])
                if b == v:
                    near.append(color[a])
            near.sort()
            s = str(color[v]) + ":"
            for c in near:
                s += str(c) + " "
            sign.append(s)
        id_: dict[str, int] = {}
        for s in sign:
            if not s in id_:
                id_[s] = len(id_)
        next_: list[int] = []
        for s in sign:
            next_.append(id_[s])
        color = next_
        if len(id_) == kinds:
            break
        kinds = len(id_)
    return color
```

```typescript
function refine(n: number, edges: number[][]): number[] {
  let color = Array<number>(n).fill(0);
  let kinds = 1;
  while (true) {
    const sign: string[] = [];
    for (let v = 0; v < n; v++) {
      const near: number[] = [];
      for (const [a, b] of edges) {
        if (a === v) {
          near.push(color[b]);
        }
        if (b === v) {
          near.push(color[a]);
        }
      }
      near.sort((x, y) => x - y);
      let s = String(color[v]) + ":";
      for (const c of near) {
        s += String(c) + " ";
      }
      sign.push(s);
    }
    const id = new Map<string, number>();
    for (const s of sign) {
      if (!id.has(s)) {
        id.set(s, id.size);
      }
    }
    const next: number[] = [];
    for (const s of sign) {
      next.push(id.get(s)!);
    }
    color = next;
    if (id.size === kinds) {
      break;
    }
    kinds = id.size;
  }
  return color;
}
```

```cpp
#include <algorithm>
#include <map>
#include <string>
#include <vector>

std::vector<int> refine(int n, const std::vector<std::vector<int>>& edges) {
    std::vector<int> color(n, 0);
    int kinds = 1;
    while (true) {
        std::vector<std::string> sign;
        for (int v = 0; v < n; v++) {
            std::vector<int> near_;
            for (const auto& item : edges) {
                int a = item[0], b = item[1];
                if (a == v) {
                    near_.push_back(color[b]);
                }
                if (b == v) {
                    near_.push_back(color[a]);
                }
            }
            std::sort(near_.begin(), near_.end());
            std::string s = std::to_string(color[v]) + ":";
            for (int c : near_) {
                s += std::to_string(c) + " ";
            }
            sign.push_back(s);
        }
        std::map<std::string, int> id;
        for (const std::string& s : sign) {
            if (!(id.count(s) > 0)) {
                id[s] = (int)id.size();
            }
        }
        std::vector<int> next;
        for (const std::string& s : sign) {
            next.push_back(id.at(s));
        }
        color = next;
        if ((int)id.size() == kinds) {
            break;
        }
        kinds = (int)id.size();
    }
    return color;
}
```

```rust
use std::collections::BTreeMap;

fn refine(n: i32, edges: &[Vec<i32>]) -> Vec<i32> {
    let mut color = vec![0; n as usize];
    let mut kinds: i32 = 1;
    loop {
        let mut sign: Vec<String> = vec![];
        for v in 0..n {
            let mut near: Vec<i32> = vec![];
            for item in edges {
                let (a, b) = (item[0], item[1]);
                if a == v {
                    near.push(color[b as usize]);
                }
                if b == v {
                    near.push(color[a as usize]);
                }
            }
            near.sort();
            let mut s = format!("{}:", color[v as usize].to_string());
            for &c in &near {
                s.push_str(&format!("{} ", c.to_string()));
            }
            sign.push(s.clone());
        }
        let mut id: BTreeMap<String, i32> = BTreeMap::new();
        for s in &sign {
            if !id.contains_key(s) {
                id.insert(s.to_string(), id.len() as i32);
            }
        }
        let mut next: Vec<i32> = vec![];
        for s in &sign {
            next.push(id[s]);
        }
        color = next.clone();
        if id.len() as i32 == kinds {
            break;
        }
        kinds = id.len() as i32;
    }
    color
}
```

```csharp
static List<int> Refine(int n, List<List<int>> edges)
{
    List<int> color = Enumerable.Repeat(0, n).ToList();
    int kinds = 1;
    while (true)
    {
        var sign = new List<string>();
        for (int v = 0; v < n; v++)
        {
            var near = new List<int>();
            foreach (var item in edges)
            {
                int a = item[0], b = item[1];
                if (a == v)
                {
                    near.Add(color[b]);
                }
                if (b == v)
                {
                    near.Add(color[a]);
                }
            }
            near.Sort();
            string s = color[v].ToString() + ":";
            foreach (int c in near)
            {
                s += c.ToString() + " ";
            }
            sign.Add(s);
        }
        var id = new Dictionary<string, int>();
        foreach (string s in sign)
        {
            if (!id.ContainsKey(s))
            {
                id[s] = id.Count;
            }
        }
        var next = new List<int>();
        foreach (string s in sign)
        {
            next.Add(id[s]);
        }
        color = next;
        if (id.Count == kinds)
        {
            break;
        }
        kinds = id.Count;
    }
    return color;
}
```
