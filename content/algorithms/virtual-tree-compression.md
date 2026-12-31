---
name: 仮想木(木の圧縮)
category: ゲーム/競技プログラミング
subcategory: 競技プログラミング典型
complexity: O(k log n)
summary: 大きな木から、質問に出てくる点とその分かれ目だけを抜き出して、小さな木を作る。
---

## 概要

何十万もの点がある木で、「この 4 点に関する計算」を何度も聞かれる。毎回木全体を見ていては間に合わない。必要なのは、その 4 点と、道が分かれる所だけ。深さ優先の順に並べ、となりどうしの共通の祖先を加えれば、点は 2k 個より少なくなる。

## 仕組み

1. 質問の点を、深さ優先探索の順番で並べる
2. となり合う 2 点の共通の祖先を加える
3. スタックを使って、親子を決めていく

## 特性・トレードオフ

- **大きさ**: k 個の点から、多くても 2k − 1 個の木になる
- **条件**: 共通の祖先を速く求められること

## 実装例

`virtualTree([-1,0,0,1,1,2,2,3,3,4,6,6,8],[7,12,9,10])` の結果は `[0,1,3,7,9,10,12]`(図と同じ入力)。

```python
def virtual_tree(parent: list[int], ask: list[int]) -> list[int]:
    n = len(parent)
    kid = [[] for _ in range(n)]
    depth = [0] * n
    order = [0] * n
    for v in range(1, n):
        kid[parent[v]].append(v)
        depth[v] = depth[parent[v]] + 1
    st = [0]
    t = 0
    while len(st) > 0:
        v = st.pop()
        order[v] = t
        t += 1
        for i in range(len(kid[v]) - 1, -1, -1):
            st.append(kid[v][i])
    a = ask[:]
    a.sort(key=lambda v: order[v])
    all = a[:]
    i = 0
    while i + 1 < len(a):
        x = a[i]
        y = a[i + 1]
        while x != y:
            if depth[x] >= depth[y]:
                x = parent[x]
            else:
                y = parent[y]
        if not x in all:
            all.append(x)
        i += 1
    if not 0 in all:
        all.append(0)
    all.sort(key=lambda v: order[v])
    up = [-1] * len(all)
    chain: list[int] = []
    for i in range(len(all)):
        while len(chain) > 0:
            x = all[i]
            top = all[chain[len(chain) - 1]]
            while depth[x] > depth[top]:
                x = parent[x]
            if x == top:
                break
            chain.pop()
        if len(chain) > 0:
            up[i] = chain[len(chain) - 1]
        chain.append(i)
    out = all[:]
    out.sort()
    return out
```

```typescript
function virtualTree(parent: number[], ask: number[]): number[] {
  const n = parent.length;
  const kid: number[][] = Array.from({ length: n }, () => []);
  const depth = Array<number>(n).fill(0);
  const order = Array<number>(n).fill(0);
  for (let v = 1; v < n; v++) {
    kid[parent[v]].push(v);
    depth[v] = depth[parent[v]] + 1;
  }
  const st = [0];
  let t = 0;
  while (st.length > 0) {
    const v = st.pop()!;
    order[v] = t;
    t++;
    for (let i = kid[v].length - 1; i >= 0; i--) {
      st.push(kid[v][i]);
    }
  }
  const a = [...ask];
  a.sort((x, y) => order[x] - order[y]);
  const all = [...a];
  for (let i = 0; i + 1 < a.length; i++) {
    let x = a[i];
    let y = a[i + 1];
    while (x !== y) {
      if (depth[x] >= depth[y]) {
        x = parent[x];
      } else {
        y = parent[y];
      }
    }
    if (!all.includes(x)) {
      all.push(x);
    }
  }
  if (!all.includes(0)) {
    all.push(0);
  }
  all.sort((x, y) => order[x] - order[y]);
  const up = Array<number>(all.length).fill(-1);
  const chain: number[] = [];
  for (let i = 0; i < all.length; i++) {
    while (chain.length > 0) {
      let x = all[i];
      const top = all[chain[chain.length - 1]];
      while (depth[x] > depth[top]) {
        x = parent[x];
      }
      if (x === top) {
        break;
      }
      chain.pop()!;
    }
    if (chain.length > 0) {
      up[i] = chain[chain.length - 1];
    }
    chain.push(i);
  }
  const out = [...all];
  out.sort((x, y) => x - y);
  return out;
}
```

```cpp
#include <algorithm>
#include <vector>

std::vector<int> virtualTree(const std::vector<int>& parent, const std::vector<int>& ask) {
    int n = (int)parent.size();
    std::vector<std::vector<int>> kid(n);
    std::vector<int> depth(n, 0);
    std::vector<int> order(n, 0);
    for (int v = 1; v < n; v++) {
        kid[parent[v]].push_back(v);
        depth[v] = depth[parent[v]] + 1;
    }
    std::vector<int> st = {0};
    int t = 0;
    while ((int)st.size() > 0) {
        int v = st.back();
        st.pop_back();
        order[v] = t;
        t++;
        for (int i = (int)kid[v].size() - 1; i >= 0; i--) {
            st.push_back(kid[v][i]);
        }
    }
    std::vector<int> a = ask;
    std::stable_sort(a.begin(), a.end(), [&](const auto& x, const auto& y) { return order[x] < order[y]; });
    std::vector<int> all = a;
    for (int i = 0; i + 1 < (int)a.size(); i++) {
        int x = a[i];
        int y = a[i + 1];
        while (x != y) {
            if (depth[x] >= depth[y]) {
                x = parent[x];
            } else {
                y = parent[y];
            }
        }
        if (!(std::find(all.begin(), all.end(), x) != all.end())) {
            all.push_back(x);
        }
    }
    if (!(std::find(all.begin(), all.end(), 0) != all.end())) {
        all.push_back(0);
    }
    std::stable_sort(all.begin(), all.end(), [&](const auto& x, const auto& y) { return order[x] < order[y]; });
    std::vector<int> up((int)all.size(), -1);
    std::vector<int> chain;
    for (int i = 0; i < (int)all.size(); i++) {
        while ((int)chain.size() > 0) {
            int x = all[i];
            int top = all[chain[(int)chain.size() - 1]];
            while (depth[x] > depth[top]) {
                x = parent[x];
            }
            if (x == top) {
                break;
            }
            chain.pop_back();
        }
        if ((int)chain.size() > 0) {
            up[i] = chain[(int)chain.size() - 1];
        }
        chain.push_back(i);
    }
    std::vector<int> out = all;
    std::sort(out.begin(), out.end());
    return out;
}
```

```rust
fn virtual_tree(parent: &[i32], ask: &[i32]) -> Vec<i32> {
    let n = parent.len() as i32;
    let mut kid: Vec<Vec<i32>> = vec![Vec::new(); n as usize];
    let mut depth = vec![0; n as usize];
    let mut order = vec![0; n as usize];
    for v in 1..n {
        kid[parent[v as usize] as usize].push(v);
        depth[v as usize] = depth[parent[v as usize] as usize] + 1;
    }
    let mut st = vec![0];
    let mut t: i32 = 0;
    while st.len() as i32 > 0 {
        let mut v = st.pop().unwrap();
        order[v as usize] = t;
        t += 1;
        for i in (0..=kid[v as usize].len() as i32 - 1).rev() {
            st.push(kid[v as usize][i as usize]);
        }
    }
    let mut a = ask.to_vec();
    a.sort_by_key(|&v| order[v as usize]);
    let mut all = a.clone();
    let mut i: i32 = 0;
    while i + 1 < a.len() as i32 {
        let mut x = a[i as usize];
        let mut y = a[(i + 1) as usize];
        while x != y {
            if depth[x as usize] >= depth[y as usize] {
                x = parent[x as usize];
            } else {
                y = parent[y as usize];
            }
        }
        if !all.contains(&x) {
            all.push(x);
        }
        i += 1;
    }
    if !all.contains(&0) {
        all.push(0);
    }
    all.sort_by_key(|&v| order[v as usize]);
    let mut up = vec![-1; (all.len() as i32) as usize];
    let mut chain: Vec<i32> = vec![];
    for i in 0..all.len() as i32 {
        while chain.len() as i32 > 0 {
            let mut x = all[i as usize];
            let top = all[chain[(chain.len() as i32 - 1) as usize] as usize];
            while depth[x as usize] > depth[top as usize] {
                x = parent[x as usize];
            }
            if x == top {
                break;
            }
            chain.pop().unwrap();
        }
        if chain.len() as i32 > 0 {
            up[i as usize] = chain[(chain.len() as i32 - 1) as usize];
        }
        chain.push(i);
    }
    let mut out = all.clone();
    out.sort();
    out
}
```

```csharp
static List<int> VirtualTree(List<int> parent, List<int> ask)
{
    int n = parent.Count;
    List<List<int>> kid = Enumerable.Range(0, n).Select(_ => new List<int>()).ToList();
    List<int> depth = Enumerable.Repeat(0, n).ToList();
    List<int> order = Enumerable.Repeat(0, n).ToList();
    for (int v = 1; v < n; v++)
    {
        kid[parent[v]].Add(v);
        depth[v] = depth[parent[v]] + 1;
    }
    var st = new List<int> { 0 };
    int t = 0;
    while (st.Count > 0)
    {
        int v = st[^1];
        st.RemoveAt(st.Count - 1);
        order[v] = t;
        t++;
        for (int i = kid[v].Count - 1; i >= 0; i--)
        {
            st.Add(kid[v][i]);
        }
    }
    var a = new List<int>(ask);
    a = a.OrderBy(v => order[v]).ToList();
    var all = new List<int>(a);
    for (int i = 0; i + 1 < a.Count; i++)
    {
        int x = a[i];
        int y = a[i + 1];
        while (x != y)
        {
            if (depth[x] >= depth[y])
            {
                x = parent[x];
            }
            else
            {
                y = parent[y];
            }
        }
        if (!all.Contains(x))
        {
            all.Add(x);
        }
    }
    if (!all.Contains(0))
    {
        all.Add(0);
    }
    all = all.OrderBy(v => order[v]).ToList();
    List<int> up = Enumerable.Repeat(-1, all.Count).ToList();
    var chain = new List<int>();
    for (int i = 0; i < all.Count; i++)
    {
        while (chain.Count > 0)
        {
            int x = all[i];
            int top = all[chain[chain.Count - 1]];
            while (depth[x] > depth[top])
            {
                x = parent[x];
            }
            if (x == top)
            {
                break;
            }
            chain.RemoveAt(chain.Count - 1);
        }
        if (chain.Count > 0)
        {
            up[i] = chain[chain.Count - 1];
        }
        chain.Add(i);
    }
    var @out = new List<int>(all);
    @out.Sort();
    return @out;
}
```
