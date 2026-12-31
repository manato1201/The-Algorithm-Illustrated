---
name: k シェル分解による順位
category: 情報検索・ランキング
subcategory: グラフベースランキング
complexity: O(n + m)
summary: つながりの少ない点から順にはがしていき、最後まで残った層ほど中心と考える。
---

## 概要

知り合いが多くても、その相手がみな端の人なら、うわさは広がらない。外側から皮をむくようにはがすと、「互いによくつながった人たち」が最後に残る。2010 年の研究で、広がりの出発点を見つけるにはこちらがよいと示された。

## 仕組み

1. つながりが k 本以下の点をはがす
2. はがしたことで k 本以下になった点も、続けてはがす
3. なくなったら k を 1 増やす。はがれたときの k が層の番号

## 特性・トレードオフ

- **計算量**: O(n + m)
- **使いどころ**: 影響の大きい人探し、ネットワークの骨組み

## 実装例

`kShell(8,[[0,1],[0,2],[0,3],[1,2],[1,3],[2,3],[3,4],[4,5],[2,5],[5,6],[6,7]])` の結果は `[3,3,3,3,2,2,1,1]`(図と同じ入力)。

```python
def k_shell(n: int, edges: list[list[int]]) -> list[int]:
    next_ = [[] for _ in range(n)]
    deg = [0] * n
    shell = [0] * n
    for u, v in edges:
        next_[u].append(v)
        next_[v].append(u)
        deg[u] += 1
        deg[v] += 1
    left = n
    k = 1
    while left > 0:
        peel: list[int] = []
        for v in range(n):
            if shell[v] == 0 and deg[v] <= k:
                peel.append(v)
        if len(peel) == 0:
            k += 1
            continue
        for v in peel:
            shell[v] = k
        left -= len(peel)
        for v in peel:
            for u in next_[v]:
                deg[u] -= 1
    return shell
```

```typescript
function kShell(n: number, edges: number[][]): number[] {
  const next: number[][] = Array.from({ length: n }, () => []);
  const deg = Array<number>(n).fill(0);
  const shell = Array<number>(n).fill(0);
  for (const [u, v] of edges) {
    next[u].push(v);
    next[v].push(u);
    deg[u]++;
    deg[v]++;
  }
  let left = n;
  let k = 1;
  while (left > 0) {
    const peel: number[] = [];
    for (let v = 0; v < n; v++) {
      if (shell[v] === 0 && deg[v] <= k) {
        peel.push(v);
      }
    }
    if (peel.length === 0) {
      k++;
      continue;
    }
    for (const v of peel) {
      shell[v] = k;
    }
    left -= peel.length;
    for (const v of peel) {
      for (const u of next[v]) {
        deg[u]--;
      }
    }
  }
  return shell;
}
```

```cpp
#include <vector>

std::vector<int> kShell(int n, const std::vector<std::vector<int>>& edges) {
    std::vector<std::vector<int>> next(n);
    std::vector<int> deg(n, 0);
    std::vector<int> shell(n, 0);
    for (const auto& item : edges) {
        int u = item[0], v = item[1];
        next[u].push_back(v);
        next[v].push_back(u);
        deg[u]++;
        deg[v]++;
    }
    int left = n;
    int k = 1;
    while (left > 0) {
        std::vector<int> peel;
        for (int v = 0; v < n; v++) {
            if (shell[v] == 0 && deg[v] <= k) {
                peel.push_back(v);
            }
        }
        if ((int)peel.size() == 0) {
            k++;
            continue;
        }
        for (int v : peel) {
            shell[v] = k;
        }
        left -= (int)peel.size();
        for (int v : peel) {
            for (int u : next[v]) {
                deg[u]--;
            }
        }
    }
    return shell;
}
```

```rust
fn k_shell(n: i32, edges: &[Vec<i32>]) -> Vec<i32> {
    let mut next: Vec<Vec<i32>> = vec![Vec::new(); n as usize];
    let mut deg = vec![0; n as usize];
    let mut shell = vec![0; n as usize];
    for item in edges {
        let (u, v) = (item[0], item[1]);
        next[u as usize].push(v);
        next[v as usize].push(u);
        deg[u as usize] += 1;
        deg[v as usize] += 1;
    }
    let mut left = n;
    let mut k: i32 = 1;
    while left > 0 {
        let mut peel: Vec<i32> = vec![];
        for v in 0..n {
            if shell[v as usize] == 0 && deg[v as usize] <= k {
                peel.push(v);
            }
        }
        if peel.len() as i32 == 0 {
            k += 1;
            continue;
        }
        for &v in &peel {
            shell[v as usize] = k;
        }
        left -= peel.len() as i32;
        for &v in &peel {
            for &u in &next[v as usize] {
                deg[u as usize] -= 1;
            }
        }
    }
    shell
}
```

```csharp
static List<int> KShell(int n, List<List<int>> edges)
{
    List<List<int>> next = Enumerable.Range(0, n).Select(_ => new List<int>()).ToList();
    List<int> deg = Enumerable.Repeat(0, n).ToList();
    List<int> shell = Enumerable.Repeat(0, n).ToList();
    foreach (var item in edges)
    {
        int u = item[0], v = item[1];
        next[u].Add(v);
        next[v].Add(u);
        deg[u]++;
        deg[v]++;
    }
    int left = n;
    int k = 1;
    while (left > 0)
    {
        var peel = new List<int>();
        for (int v = 0; v < n; v++)
        {
            if (shell[v] == 0 && deg[v] <= k)
            {
                peel.Add(v);
            }
        }
        if (peel.Count == 0)
        {
            k++;
            continue;
        }
        foreach (int v in peel)
        {
            shell[v] = k;
        }
        left -= peel.Count;
        foreach (int v in peel)
        {
            foreach (int u in next[v])
            {
                deg[u]--;
            }
        }
    }
    return shell;
}
```
