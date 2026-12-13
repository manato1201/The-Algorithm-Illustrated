---
name: Königの定理による最小頂点被覆
category: グラフ
subcategory: 最大流・マッチング
complexity: O(V・E)(Kuhn法の増加路による最大マッチング。構成自体はO(V+E))
summary: 二部グラフでは最大マッチングと最小頂点被覆の大きさが等しいというKönigの定理を使い、マッチングから被覆を直接構成する。
---

## 概要

頂点被覆は一般のグラフではNP困難だが、二部グラフに限ると多項式時間で解ける。その理由がKönigの定理で、「最大マッチングの本数」と「最小頂点被覆の頂点数」が二部グラフでは一致する。マッチングの辺は互いに頂点を共有しないため、被覆は少なくともマッチングと同じだけの頂点が要る。定理は、その下限ちょうどで済む被覆が常に存在することを保証し、しかも構成方法まで与えてくれる。

## 仕組み

1. 増加路を繰り返し探して最大マッチングを求める
2. 未マッチの左頂点から、非マッチ辺とマッチ辺を交互にたどる交互路で到達できる頂点集合Zを求める
3. 被覆を (左側のうちZに入らない頂点) と (右側のうちZに入る頂点) の和集合とする
4. この被覆の大きさはマッチングの本数と一致し、したがって最小である

## 特性・トレードオフ

- **下限と構成が一致する**: マッチングが下限の証明になり、構成がそれを達成するので最適性が自明に分かる
- **一般グラフとの対比**: 二部でないグラフではこの等式は成り立たず、頂点被覆は近似で妥協することになる
- **使いどころ**: 二部グラフの全辺に触れる最小の頂点集合が要る場面(例: 希望辺のどちらか一方の担当で対応できる体制の最小人数)

## 使うときの注意

- 左右の分割が与えられた二部グラフであることが前提で、奇数閉路があるグラフには適用できない

## 実装例(左頂点数、右頂点数、辺 [左番号, 右番号] の列を与え、[左側の被覆, 右側の被覆] を返す)

```python
from typing import List, Tuple


def konig_cover(left: int, right: int,
                edges: List[List[int]]) -> List[List[int]]:
    adj: List[List[int]] = [[] for _ in range(left)]
    for u, v in edges:
        adj[u].append(v)
    match_l = [-1] * left
    match_r = [-1] * right

    def augment(u: int, seen: List[bool]) -> bool:
        for v in adj[u]:
            if seen[v]:
                continue
            seen[v] = True
            if match_r[v] == -1 or augment(match_r[v], seen):
                match_l[u] = v
                match_r[v] = u
                return True
        return False

    for u in range(left):
        augment(u, [False] * right)
    # Z: 未マッチ左頂点から交互路で到達できる集合
    in_zl = [match_l[u] == -1 for u in range(left)]
    in_zr = [False] * right
    queue = [u for u in range(left) if in_zl[u]]
    while queue:
        u = queue.pop()
        for v in adj[u]:
            if match_l[u] == v or in_zr[v]:
                continue
            in_zr[v] = True
            w = match_r[v]
            if w >= 0 and not in_zl[w]:
                in_zl[w] = True
                queue.append(w)
    cover_l = [u for u in range(left) if not in_zl[u]]
    cover_r = [v for v in range(right) if in_zr[v]]
    return [cover_l, cover_r]
```

```typescript
function konigCover(
  left: number,
  right: number,
  edges: number[][],
): number[][] {
  const adj: number[][] = Array.from({ length: left }, () => []);
  for (const [u, v] of edges) adj[u].push(v);
  const matchL = new Array<number>(left).fill(-1);
  const matchR = new Array<number>(right).fill(-1);
  const augment = (u: number, seen: boolean[]): boolean => {
    for (const v of adj[u]) {
      if (seen[v]) continue;
      seen[v] = true;
      if (matchR[v] === -1 || augment(matchR[v], seen)) {
        matchL[u] = v;
        matchR[v] = u;
        return true;
      }
    }
    return false;
  };
  for (let u = 0; u < left; u++) augment(u, new Array<boolean>(right).fill(false));
  // Z: 未マッチ左頂点から交互路で到達できる集合
  const inZL = matchL.map((m) => m === -1);
  const inZR = new Array<boolean>(right).fill(false);
  const queue = inZL.map((z, u) => (z ? u : -1)).filter((u) => u >= 0);
  while (queue.length > 0) {
    const u = queue.pop()!;
    for (const v of adj[u]) {
      if (matchL[u] === v || inZR[v]) continue;
      inZR[v] = true;
      const w = matchR[v];
      if (w >= 0 && !inZL[w]) {
        inZL[w] = true;
        queue.push(w);
      }
    }
  }
  const coverL = inZL.map((z, u) => (z ? -1 : u)).filter((u) => u >= 0);
  const coverR = inZR.map((z, v) => (z ? v : -1)).filter((v) => v >= 0);
  return [coverL, coverR];
}
```

```cpp
#include <algorithm>
#include <cmath>
#include <functional>
#include <limits>
#include <numeric>
#include <set>
#include <utility>
#include <vector>

std::vector<std::vector<int>> konigCover(
    int left, int right, const std::vector<std::vector<int>>& edges) {
    std::vector<std::vector<int>> adj(left);
    for (const auto& e : edges) adj[e[0]].push_back(e[1]);
    std::vector<int> matchL(left, -1), matchR(right, -1);
    std::function<bool(int, std::vector<bool>&)> augment =
        [&](int u, std::vector<bool>& seen) -> bool {
        for (int v : adj[u]) {
            if (seen[v]) continue;
            seen[v] = true;
            if (matchR[v] == -1 || augment(matchR[v], seen)) {
                matchL[u] = v;
                matchR[v] = u;
                return true;
            }
        }
        return false;
    };
    for (int u = 0; u < left; u++) {
        std::vector<bool> seen(right, false);
        augment(u, seen);
    }
    // Z: 未マッチ左頂点から交互路で到達できる集合
    std::vector<bool> inZL(left), inZR(right, false);
    std::vector<int> queue;
    for (int u = 0; u < left; u++) {
        inZL[u] = matchL[u] == -1;
        if (inZL[u]) queue.push_back(u);
    }
    while (!queue.empty()) {
        int u = queue.back();
        queue.pop_back();
        for (int v : adj[u]) {
            if (matchL[u] == v || inZR[v]) continue;
            inZR[v] = true;
            int w = matchR[v];
            if (w >= 0 && !inZL[w]) {
                inZL[w] = true;
                queue.push_back(w);
            }
        }
    }
    std::vector<int> coverL, coverR;
    for (int u = 0; u < left; u++) if (!inZL[u]) coverL.push_back(u);
    for (int v = 0; v < right; v++) if (inZR[v]) coverR.push_back(v);
    return {coverL, coverR};
}
```

```rust
fn konig_cover(left: usize, right: usize, edges: &[Vec<i32>]) -> Vec<Vec<i32>> {
    fn augment(
        u: usize,
        adj: &[Vec<usize>],
        match_l: &mut [i32],
        match_r: &mut [i32],
        seen: &mut [bool],
    ) -> bool {
        for &v in &adj[u] {
            if seen[v] {
                continue;
            }
            seen[v] = true;
            if match_r[v] == -1
                || augment(match_r[v] as usize, adj, match_l, match_r, seen)
            {
                match_l[u] = v as i32;
                match_r[v] = u as i32;
                return true;
            }
        }
        false
    }
    let mut adj: Vec<Vec<usize>> = vec![Vec::new(); left];
    for e in edges {
        adj[e[0] as usize].push(e[1] as usize);
    }
    let mut match_l = vec![-1i32; left];
    let mut match_r = vec![-1i32; right];
    for u in 0..left {
        let mut seen = vec![false; right];
        augment(u, &adj, &mut match_l, &mut match_r, &mut seen);
    }
    // Z: 未マッチ左頂点から交互路で到達できる集合
    let mut in_zl: Vec<bool> = match_l.iter().map(|&m| m == -1).collect();
    let mut in_zr = vec![false; right];
    let mut queue: Vec<usize> = (0..left).filter(|&u| in_zl[u]).collect();
    while let Some(u) = queue.pop() {
        for &v in &adj[u] {
            if match_l[u] == v as i32 || in_zr[v] {
                continue;
            }
            in_zr[v] = true;
            let w = match_r[v];
            if w >= 0 && !in_zl[w as usize] {
                in_zl[w as usize] = true;
                queue.push(w as usize);
            }
        }
    }
    let cover_l = (0..left)
        .filter(|&u| !in_zl[u])
        .map(|u| u as i32)
        .collect();
    let cover_r = (0..right)
        .filter(|&v| in_zr[v])
        .map(|v| v as i32)
        .collect();
    vec![cover_l, cover_r]
}
```

```csharp
static List<int>[] KonigCover(int left, int right, int[][] edges)
{
    var adj = new List<int>[left];
    for (int i = 0; i < left; i++) adj[i] = new List<int>();
    foreach (var e in edges) adj[e[0]].Add(e[1]);
    var matchL = new int[left];
    var matchR = new int[right];
    for (int i = 0; i < left; i++) matchL[i] = -1;
    for (int i = 0; i < right; i++) matchR[i] = -1;
    bool Augment(int u, bool[] seen)
    {
        foreach (int v in adj[u])
        {
            if (seen[v]) continue;
            seen[v] = true;
            if (matchR[v] == -1 || Augment(matchR[v], seen))
            {
                matchL[u] = v;
                matchR[v] = u;
                return true;
            }
        }
        return false;
    }
    for (int u = 0; u < left; u++) Augment(u, new bool[right]);
    // Z: 未マッチ左頂点から交互路で到達できる集合
    var inZL = new bool[left];
    var inZR = new bool[right];
    var queue = new List<int>();
    for (int u = 0; u < left; u++)
    {
        inZL[u] = matchL[u] == -1;
        if (inZL[u]) queue.Add(u);
    }
    while (queue.Count > 0)
    {
        int u = queue[queue.Count - 1];
        queue.RemoveAt(queue.Count - 1);
        foreach (int v in adj[u])
        {
            if (matchL[u] == v || inZR[v]) continue;
            inZR[v] = true;
            int w = matchR[v];
            if (w >= 0 && !inZL[w])
            {
                inZL[w] = true;
                queue.Add(w);
            }
        }
    }
    var coverL = new List<int>();
    var coverR = new List<int>();
    for (int u = 0; u < left; u++) if (!inZL[u]) coverL.Add(u);
    for (int v = 0; v < right; v++) if (inZR[v]) coverR.Add(v);
    return new[] { coverL, coverR };
}
```
