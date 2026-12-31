---
name: 最小有向木(エドモンズ法)
category: グラフ
subcategory: 最小全域木
complexity: O(VE)
summary: 根からすべての点へ行ける、最も軽い有向の木を求める。
---

## 概要

辺に向きがあると、クラスカル法やプリム法は正しく動かない。各点に入る最も軽い辺を選び、輪ができたら 1 点に縮めて考え直す。朱永津と劉振宏(1965 年)、エドモンズ(1967 年)が別々に見つけた。

## 仕組み

1. 根のほかの各点で、入ってくる最も軽い辺を選ぶ
2. 輪がなければ、それが答え
3. 輪があれば 1 点に縮める。輪へ入る辺の重みは、輪の中で取りやめる辺の分を引く
4. 縮めたグラフで同じことを繰り返す

## 特性・トレードオフ

- **計算量**: 縮めるのは多くても V 回、1 回に O(E)
- **引く理由**: 輪へ外から入るなら、その点へ入る輪の中の辺を 1 本やめられる
- **応用**: 係り受け解析(文の中の語のつながり)で、最も良い木を選ぶ

## 実装例

`minArborescence(5,[[0,1,9],[1,2,2],[2,3,1],[3,1,3],[0,3,7],[2,4,4],[3,4,5]],0)` の結果は `16`(図と同じ入力)。

```python
def min_arborescence(n: int, edges: list[list[int]], root: int) -> int:
    list_ = [row[:] for row in edges]
    total = 0
    count = n
    r = root
    while True:
        cheap = [10**9] * count
        from_ = [-1] * count
        for a, b, w in list_:
            if b != r and a != b and w < cheap[b]:
                cheap[b] = w
                from_[b] = a
        for v in range(count):
            if v != r:
                total += cheap[v]
        # さかのぼって、自分に戻る点を探す
        id_ = [-1] * count
        seen = [-1] * count
        next_ = 0
        for v in range(count):
            u = v
            while u != r and seen[u] != v and id_[u] < 0:
                seen[u] = v
                u = from_[u]
            if u != r and id_[u] < 0:
                x = from_[u]
                while x != u:
                    id_[x] = next_
                    x = from_[x]
                id_[u] = next_
                next_ += 1
        if next_ == 0:
            return total
        for v in range(count):
            if id_[v] < 0:
                id_[v] = next_
                next_ += 1
        small: list[list[int]] = []
        for a, b, w in list_:
            if id_[a] != id_[b]:
                small.append([id_[a], id_[b], w if b == r else w - cheap[b]])
        list_ = small
        count = next_
        r = id_[r]
    return total
```

```typescript
function minArborescence(n: number, edges: number[][], root: number): number {
  let list: number[][] = edges.map((row) => [...row]);
  let total = 0;
  let count = n;
  let r = root;
  while (true) {
    const cheap = Array<number>(count).fill(1e9);
    const from = Array<number>(count).fill(-1);
    for (const [a, b, w] of list) {
      if (b !== r && a !== b && w < cheap[b]) {
        cheap[b] = w;
        from[b] = a;
      }
    }
    for (let v = 0; v < count; v++) {
      if (v !== r) {
        total += cheap[v];
      }
    }
    // さかのぼって、自分に戻る点を探す
    const id = Array<number>(count).fill(-1);
    const seen = Array<number>(count).fill(-1);
    let next = 0;
    for (let v = 0; v < count; v++) {
      let u = v;
      while (u !== r && seen[u] !== v && id[u] < 0) {
        seen[u] = v;
        u = from[u];
      }
      if (u !== r && id[u] < 0) {
        let x = from[u];
        while (x !== u) {
          id[x] = next;
          x = from[x];
        }
        id[u] = next;
        next++;
      }
    }
    if (next === 0) {
      return total;
    }
    for (let v = 0; v < count; v++) {
      if (id[v] < 0) {
        id[v] = next;
        next++;
      }
    }
    const small: number[][] = [];
    for (const [a, b, w] of list) {
      if (id[a] !== id[b]) {
        small.push([id[a], id[b], b === r ? w : w - cheap[b]]);
      }
    }
    list = small;
    count = next;
    r = id[r];
  }
  return total;
}
```

```cpp
#include <vector>

int minArborescence(int n, const std::vector<std::vector<int>>& edges, int root) {
    std::vector<std::vector<int>> list = edges;
    int total = 0;
    int count = n;
    int r = root;
    while (true) {
        std::vector<int> cheap(count, 1000000000);
        std::vector<int> from(count, -1);
        for (const auto& item : list) {
            int a = item[0], b = item[1], w = item[2];
            if (b != r && a != b && w < cheap[b]) {
                cheap[b] = w;
                from[b] = a;
            }
        }
        for (int v = 0; v < count; v++) {
            if (v != r) {
                total += cheap[v];
            }
        }
        // さかのぼって、自分に戻る点を探す
        std::vector<int> id(count, -1);
        std::vector<int> seen(count, -1);
        int next = 0;
        for (int v = 0; v < count; v++) {
            int u = v;
            while (u != r && seen[u] != v && id[u] < 0) {
                seen[u] = v;
                u = from[u];
            }
            if (u != r && id[u] < 0) {
                int x = from[u];
                while (x != u) {
                    id[x] = next;
                    x = from[x];
                }
                id[u] = next;
                next++;
            }
        }
        if (next == 0) {
            return total;
        }
        for (int v = 0; v < count; v++) {
            if (id[v] < 0) {
                id[v] = next;
                next++;
            }
        }
        std::vector<std::vector<int>> small_;
        for (const auto& item2 : list) {
            int a = item2[0], b = item2[1], w = item2[2];
            if (id[a] != id[b]) {
                small_.push_back(std::vector<int>{id[a], id[b], b == r ? w : w - cheap[b]});
            }
        }
        list = small_;
        count = next;
        r = id[r];
    }
    return total;
}
```

```rust
fn min_arborescence(n: i32, edges: &[Vec<i32>], root: i32) -> i32 {
    let mut list = edges.to_vec();
    let mut total: i32 = 0;
    let mut count = n;
    let mut r = root;
    loop {
        let mut cheap = vec![1_000_000_000; count as usize];
        let mut from = vec![-1; count as usize];
        for item in &list {
            let (a, b, w) = (item[0], item[1], item[2]);
            if b != r && a != b && w < cheap[b as usize] {
                cheap[b as usize] = w;
                from[b as usize] = a;
            }
        }
        for v in 0..count {
            if v != r {
                total += cheap[v as usize];
            }
        }
        // さかのぼって、自分に戻る点を探す
        let mut id = vec![-1; count as usize];
        let mut seen = vec![-1; count as usize];
        let mut next: i32 = 0;
        for v in 0..count {
            let mut u = v;
            while u != r && seen[u as usize] != v && id[u as usize] < 0 {
                seen[u as usize] = v;
                u = from[u as usize];
            }
            if u != r && id[u as usize] < 0 {
                let mut x = from[u as usize];
                while x != u {
                    id[x as usize] = next;
                    x = from[x as usize];
                }
                id[u as usize] = next;
                next += 1;
            }
        }
        if next == 0 {
            return total;
        }
        for v in 0..count {
            if id[v as usize] < 0 {
                id[v as usize] = next;
                next += 1;
            }
        }
        let mut small: Vec<Vec<i32>> = vec![];
        for item in &list {
            let (a, b, w) = (item[0], item[1], item[2]);
            if id[a as usize] != id[b as usize] {
                small.push(vec![id[a as usize], id[b as usize], if b == r { w } else { w - cheap[b as usize] }]);
            }
        }
        list = small.clone();
        count = next;
        r = id[r as usize];
    }
    total
}
```

```csharp
static int MinArborescence(int n, List<List<int>> edges, int root)
{
    List<List<int>> list = edges.Select(row => new List<int>(row)).ToList();
    int total = 0;
    int count = n;
    int r = root;
    while (true)
    {
        List<int> cheap = Enumerable.Repeat(1_000_000_000, count).ToList();
        List<int> from = Enumerable.Repeat(-1, count).ToList();
        foreach (var item in list)
        {
            int a = item[0], b = item[1], w = item[2];
            if (b != r && a != b && w < cheap[b])
            {
                cheap[b] = w;
                from[b] = a;
            }
        }
        for (int v = 0; v < count; v++)
        {
            if (v != r)
            {
                total += cheap[v];
            }
        }
        // さかのぼって、自分に戻る点を探す
        List<int> id = Enumerable.Repeat(-1, count).ToList();
        List<int> seen = Enumerable.Repeat(-1, count).ToList();
        int next = 0;
        for (int v = 0; v < count; v++)
        {
            int u = v;
            while (u != r && seen[u] != v && id[u] < 0)
            {
                seen[u] = v;
                u = from[u];
            }
            if (u != r && id[u] < 0)
            {
                int x = from[u];
                while (x != u)
                {
                    id[x] = next;
                    x = from[x];
                }
                id[u] = next;
                next++;
            }
        }
        if (next == 0)
        {
            return total;
        }
        for (int v = 0; v < count; v++)
        {
            if (id[v] < 0)
            {
                id[v] = next;
                next++;
            }
        }
        var small = new List<List<int>>();
        foreach (var item2 in list)
        {
            int a = item2[0], b = item2[1], w = item2[2];
            if (id[a] != id[b])
            {
                small.Add(new List<int> { id[a], id[b], b == r ? w : w - cheap[b] });
            }
        }
        list = small;
        count = next;
        r = id[r];
    }
    return total;
}
```
