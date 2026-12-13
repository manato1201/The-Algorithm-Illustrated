---
name: 中国人郵便配達問題
category: グラフ
subcategory: 連結性・順序
complexity: 多項式時間(奇数次数頂点の最小重み完全マッチングが支配的。実装例の部分集合DPは奇数次数頂点数mに対してO(2^m・m^2))
summary: 全ての辺を少なくとも1回通って出発点へ戻る最短閉路を求める。奇数次数頂点を複製辺で偶数化してオイラー閉路に帰着させる。
---

## 概要

郵便配達員が全ての通りを配達して戻る最短経路、除雪車や道路点検の巡回路など、「頂点ではなく辺をすべて回る」問題は実務に多い。全辺をちょうど1回ずつ通るオイラー閉路は全頂点の次数が偶数のときに限るため、一般のグラフでは一部の辺を2回通る必要がある。中国人郵便配達問題は、その重複を最小にする方法を問うもので、答えは奇数次数頂点のペアリングに帰着する。

## 仕組み

1. 次数が奇数の頂点を集める。その個数は必ず偶数になる
2. 奇数次数頂点同士を組にし、各組の最短路上の辺を複製する。複製の総重みが最小になる組分けを最小重み完全マッチングで求める
3. 複製後の多重グラフは全頂点の次数が偶数になるため、オイラー閉路が存在する
4. Hierholzer法でオイラー閉路を取り出すと、それが最短の配達路になる

## 特性・トレードオフ

- **最適性が保証される**: 複製の選び方が最小マッチングであることから、これ以上短い閉路は存在しない
- **巡回セールスマン問題との違い**: 頂点を回る問題はNP困難だが、辺を回るこの問題は多項式時間で解ける
- **使いどころ**: 配達・除雪・点検の巡回路、ネットワークの検査経路

## 使うときの注意

- 前提は、孤立頂点を除いて連結な無向グラフで辺重みが非負であること。有向グラフ版も多項式時間で解けるが解法は異なり、辺の一部だけを通ればよい農村郵便配達問題や混合グラフ版はNP困難になる
- 実装例のマッチングは部分集合DPのため、奇数次数頂点が多い場合は専用のマッチングアルゴリズムが必要になる

## 実装例(無向辺は [端点, 端点, 重み] の列で与え、(総長, 閉路の頂点列) を返す)

```python
from typing import List, Tuple


def chinese_postman(n: int, edges: List[List[int]]) -> Tuple[int, List[int]]:
    adj: List[List[Tuple[int, int]]] = [[] for _ in range(n)]
    for u, v, w in edges:
        adj[u].append((v, w))
        adj[v].append((u, w))
    odd = [i for i in range(n) if len(adj[i]) % 2 == 1]
    # 全点対最短路(Floyd-Warshall)と経路復元用の中継点
    INF = 10 ** 18
    dist = [[INF] * n for _ in range(n)]
    nxt = [[-1] * n for _ in range(n)]
    for i in range(n):
        dist[i][i] = 0
    for u, v, w in edges:
        if w < dist[u][v]:
            dist[u][v] = dist[v][u] = w
            nxt[u][v] = v
            nxt[v][u] = u
    for k in range(n):
        for i in range(n):
            for j in range(n):
                if dist[i][k] + dist[k][j] < dist[i][j]:
                    dist[i][j] = dist[i][k] + dist[k][j]
                    nxt[i][j] = nxt[i][k]
    # 奇数次数頂点の最小重み完全マッチング(部分集合DP)
    m = len(odd)
    dp = [INF] * (1 << m)
    choice: List = [None] * (1 << m)
    dp[0] = 0
    for mask in range(1 << m):
        if dp[mask] == INF:
            continue
        i = 0
        while i < m and mask & (1 << i):
            i += 1
        if i >= m:
            continue
        for j in range(i + 1, m):
            if mask & (1 << j):
                continue
            nmask = mask | (1 << i) | (1 << j)
            cand = dp[mask] + dist[odd[i]][odd[j]]
            if cand < dp[nmask]:
                dp[nmask] = cand
                choice[nmask] = (i, j)
    # 選んだ組の最短路上の辺を複製した多重グラフを作る
    all_edges = [(u, v, w) for u, v, w in edges]
    mask = (1 << m) - 1
    while mask:
        i, j = choice[mask]
        cur, goal = odd[i], odd[j]
        while cur != goal:
            w = nxt[cur][goal]
            weight = min(e[1] for e in adj[cur] if e[0] == w)  # 平行辺では最短路に使った最小の重み
            all_edges.append((cur, w, weight))
            cur = w
        mask &= ~(1 << i)
        mask &= ~(1 << j)
    # Hierholzer法でオイラー閉路を取り出す
    madj: List[List[Tuple[int, int]]] = [[] for _ in range(n)]
    for idx, (u, v, w) in enumerate(all_edges):
        madj[u].append((v, idx))
        madj[v].append((u, idx))
    used = [False] * len(all_edges)
    # 孤立頂点から始めると回路が空になるため、辺のある頂点から始める
    stack = [next((i for i in range(n) if madj[i]), 0)]
    circuit = []
    while stack:
        u = stack[-1]
        nxt_edge = None
        for v, idx in madj[u]:
            if not used[idx]:
                nxt_edge = (v, idx)
                break
        if nxt_edge is None:
            circuit.append(stack.pop())
        else:
            used[nxt_edge[1]] = True
            stack.append(nxt_edge[0])
    circuit.reverse()
    return sum(w for _, _, w in all_edges), circuit
```

```typescript
function chinesePostman(
  n: number,
  edges: number[][],
): [number, number[]] {
  const adj: [number, number][][] = Array.from({ length: n }, () => []);
  for (const [u, v, w] of edges) {
    adj[u].push([v, w]);
    adj[v].push([u, w]);
  }
  const odd = Array.from({ length: n }, (_, i) => i).filter(
    (i) => adj[i].length % 2 === 1,
  );
  // 全点対最短路(Floyd-Warshall)と経路復元用の中継点
  const dist: number[][] = Array.from({ length: n }, () =>
    new Array<number>(n).fill(Infinity),
  );
  const nxt: number[][] = Array.from({ length: n }, () =>
    new Array<number>(n).fill(-1),
  );
  for (let i = 0; i < n; i++) dist[i][i] = 0;
  for (const [u, v, w] of edges) {
    if (w < dist[u][v]) {
      dist[u][v] = w;
      dist[v][u] = w;
      nxt[u][v] = v;
      nxt[v][u] = u;
    }
  }
  for (let k = 0; k < n; k++)
    for (let i = 0; i < n; i++)
      for (let j = 0; j < n; j++) {
        if (dist[i][k] + dist[k][j] < dist[i][j]) {
          dist[i][j] = dist[i][k] + dist[k][j];
          nxt[i][j] = nxt[i][k];
        }
      }
  // 奇数次数頂点の最小重み完全マッチング(部分集合DP)
  const m = odd.length;
  const dp = new Array<number>(1 << m).fill(Infinity);
  const choice: ([number, number] | null)[] = new Array(1 << m).fill(null);
  dp[0] = 0;
  for (let mask = 0; mask < 1 << m; mask++) {
    if (dp[mask] === Infinity) continue;
    let i = 0;
    while (i < m && (mask & (1 << i)) !== 0) i++;
    if (i >= m) continue;
    for (let j = i + 1; j < m; j++) {
      if (mask & (1 << j)) continue;
      const nmask = mask | (1 << i) | (1 << j);
      const cand = dp[mask] + dist[odd[i]][odd[j]];
      if (cand < dp[nmask]) {
        dp[nmask] = cand;
        choice[nmask] = [i, j];
      }
    }
  }
  // 選んだ組の最短路上の辺を複製した多重グラフを作る
  const allEdges: number[][] = edges.map((e) => [...e]);
  let mask = (1 << m) - 1;
  while (mask !== 0) {
    const [i, j] = choice[mask]!;
    let cur = odd[i];
    const goal = odd[j];
    while (cur !== goal) {
      const w = nxt[cur][goal];
      const weight = Math.min(...adj[cur].filter((e) => e[0] === w).map((e) => e[1]));
      allEdges.push([cur, w, weight]);
      cur = w;
    }
    mask &= ~(1 << i);
    mask &= ~(1 << j);
  }
  // Hierholzer法でオイラー閉路を取り出す
  const madj: [number, number][][] = Array.from({ length: n }, () => []);
  allEdges.forEach(([u, v], idx) => {
    madj[u].push([v, idx]);
    madj[v].push([u, idx]);
  });
  const used = new Array<boolean>(allEdges.length).fill(false);
  const startV = madj.findIndex((l) => l.length > 0);
  const stack = [startV < 0 ? 0 : startV]; // 孤立頂点を避ける
  const circuit: number[] = [];
  while (stack.length > 0) {
    const u = stack[stack.length - 1];
    const next = madj[u].find((e) => !used[e[1]]);
    if (!next) {
      circuit.push(stack.pop()!);
    } else {
      used[next[1]] = true;
      stack.push(next[0]);
    }
  }
  circuit.reverse();
  return [allEdges.reduce((s, e) => s + e[2], 0), circuit];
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

std::pair<int, std::vector<int>> chinesePostman(
    int n, const std::vector<std::vector<int>>& edges) {
    std::vector<std::vector<std::pair<int, int>>> adj(n);
    for (const auto& e : edges) {
        adj[e[0]].push_back({e[1], e[2]});
        adj[e[1]].push_back({e[0], e[2]});
    }
    std::vector<int> odd;
    for (int i = 0; i < n; i++) {
        if (adj[i].size() % 2 == 1) odd.push_back(i);
    }
    // 全点対最短路(Floyd-Warshall)と経路復元用の中継点
    const int INF = 1e9;
    std::vector<std::vector<int>> dist(n, std::vector<int>(n, INF));
    std::vector<std::vector<int>> nxt(n, std::vector<int>(n, -1));
    for (int i = 0; i < n; i++) dist[i][i] = 0;
    for (const auto& e : edges) {
        if (e[2] < dist[e[0]][e[1]]) {
            dist[e[0]][e[1]] = dist[e[1]][e[0]] = e[2];
            nxt[e[0]][e[1]] = e[1];
            nxt[e[1]][e[0]] = e[0];
        }
    }
    for (int k = 0; k < n; k++)
        for (int i = 0; i < n; i++)
            for (int j = 0; j < n; j++) {
                if (dist[i][k] + dist[k][j] < dist[i][j]) {
                    dist[i][j] = dist[i][k] + dist[k][j];
                    nxt[i][j] = nxt[i][k];
                }
            }
    // 奇数次数頂点の最小重み完全マッチング(部分集合DP)
    int m = odd.size();
    std::vector<int> dp(1 << m, INF);
    std::vector<std::pair<int, int>> choice(1 << m, {-1, -1});
    dp[0] = 0;
    for (int mask = 0; mask < (1 << m); mask++) {
        if (dp[mask] == INF) continue;
        int i = 0;
        while (i < m && (mask & (1 << i))) i++;
        if (i >= m) continue;
        for (int j = i + 1; j < m; j++) {
            if (mask & (1 << j)) continue;
            int nmask = mask | (1 << i) | (1 << j);
            int cand = dp[mask] + dist[odd[i]][odd[j]];
            if (cand < dp[nmask]) {
                dp[nmask] = cand;
                choice[nmask] = {i, j};
            }
        }
    }
    // 選んだ組の最短路上の辺を複製した多重グラフを作る
    std::vector<std::vector<int>> allEdges = edges;
    int mask = (1 << m) - 1;
    while (mask != 0) {
        auto [i, j] = choice[mask];
        int cur = odd[i], goal = odd[j];
        while (cur != goal) {
            int w = nxt[cur][goal];
            int weight = 0;
            weight = std::numeric_limits<int>::max();
            for (const auto& e : adj[cur]) if (e.first == w) weight = std::min(weight, e.second);
            allEdges.push_back({cur, w, weight});
            cur = w;
        }
        mask &= ~(1 << i);
        mask &= ~(1 << j);
    }
    // Hierholzer法でオイラー閉路を取り出す
    std::vector<std::vector<std::pair<int, int>>> madj(n);
    for (int idx = 0; idx < (int)allEdges.size(); idx++) {
        madj[allEdges[idx][0]].push_back({allEdges[idx][1], idx});
        madj[allEdges[idx][1]].push_back({allEdges[idx][0], idx});
    }
    std::vector<bool> used(allEdges.size(), false);
    int startV = 0;
    while (startV < n && madj[startV].empty()) startV++;  // 孤立頂点を避ける
    if (startV == n) startV = 0;
    std::vector<int> stack = {startV}, circuit;
    while (!stack.empty()) {
        int u = stack.back();
        std::pair<int, int> next = {-1, -1};
        for (const auto& e : madj[u]) {
            if (!used[e.second]) {
                next = e;
                break;
            }
        }
        if (next.second == -1) {
            circuit.push_back(u);
            stack.pop_back();
        } else {
            used[next.second] = true;
            stack.push_back(next.first);
        }
    }
    std::reverse(circuit.begin(), circuit.end());
    int total = 0;
    for (const auto& e : allEdges) total += e[2];
    return {total, circuit};
}
```

```rust
fn chinese_postman(n: usize, edges: &[Vec<i32>]) -> (i32, Vec<i32>) {
    let mut adj: Vec<Vec<(usize, i32)>> = vec![Vec::new(); n];
    for e in edges {
        adj[e[0] as usize].push((e[1] as usize, e[2]));
        adj[e[1] as usize].push((e[0] as usize, e[2]));
    }
    let odd: Vec<usize> = (0..n).filter(|&i| adj[i].len() % 2 == 1).collect();
    // 全点対最短路(Floyd-Warshall)と経路復元用の中継点
    let mut dist = vec![vec![i32::MAX / 2; n]; n];
    let mut nxt = vec![vec![usize::MAX; n]; n];
    for i in 0..n {
        dist[i][i] = 0;
    }
    for e in edges {
        let (u, v, w) = (e[0] as usize, e[1] as usize, e[2]);
        if w < dist[u][v] {
            dist[u][v] = w;
            dist[v][u] = w;
            nxt[u][v] = v;
            nxt[v][u] = u;
        }
    }
    for k in 0..n {
        for i in 0..n {
            for j in 0..n {
                if dist[i][k] + dist[k][j] < dist[i][j] {
                    dist[i][j] = dist[i][k] + dist[k][j];
                    nxt[i][j] = nxt[i][k];
                }
            }
        }
    }
    // 奇数次数頂点の最小重み完全マッチング(部分集合DP)
    let m = odd.len();
    let mut dp = vec![i32::MAX / 2; 1 << m];
    let mut choice = vec![(usize::MAX, usize::MAX); 1 << m];
    dp[0] = 0;
    for mask in 0..(1 << m) {
        if dp[mask] == i32::MAX / 2 {
            continue;
        }
        let mut i = 0;
        while i < m && (mask & (1 << i)) != 0 {
            i += 1;
        }
        if i >= m {
            continue;
        }
        for j in (i + 1)..m {
            if (mask & (1 << j)) != 0 {
                continue;
            }
            let nmask = mask | (1 << i) | (1 << j);
            let cand = dp[mask] + dist[odd[i]][odd[j]];
            if cand < dp[nmask] {
                dp[nmask] = cand;
                choice[nmask] = (i, j);
            }
        }
    }
    // 選んだ組の最短路上の辺を複製した多重グラフを作る
    let mut all_edges: Vec<Vec<i32>> = edges.to_vec();
    let mut mask = (1 << m) - 1;
    while mask != 0 {
        let (i, j) = choice[mask];
        let (mut cur, goal) = (odd[i], odd[j]);
        while cur != goal {
            let w = nxt[cur][goal];
            let weight = adj[cur].iter().filter(|e| e.0 == w).map(|e| e.1).min().unwrap();
            all_edges.push(vec![cur as i32, w as i32, weight]);
            cur = w;
        }
        mask &= !(1 << i);
        mask &= !(1 << j);
    }
    // Hierholzer法でオイラー閉路を取り出す
    let mut madj: Vec<Vec<(usize, usize)>> = vec![Vec::new(); n];
    for (idx, e) in all_edges.iter().enumerate() {
        madj[e[0] as usize].push((e[1] as usize, idx));
        madj[e[1] as usize].push((e[0] as usize, idx));
    }
    let mut used = vec![false; all_edges.len()];
    let start_v = (0..n).find(|&i| !madj[i].is_empty()).unwrap_or(0); // 孤立頂点を避ける
    let mut stack = vec![start_v];
    let mut circuit: Vec<i32> = Vec::new();
    while let Some(&u) = stack.last() {
        match madj[u].iter().find(|e| !used[e.1]) {
            None => {
                circuit.push(u as i32);
                stack.pop();
            }
            Some(&(v, idx)) => {
                used[idx] = true;
                stack.push(v);
            }
        }
    }
    circuit.reverse();
    (all_edges.iter().map(|e| e[2]).sum(), circuit)
}
```

```csharp
static (int, List<int>) ChinesePostman(int n, int[][] edges)
{
    var adj = new List<(int, int)>[n];
    for (int i = 0; i < n; i++) adj[i] = new List<(int, int)>();
    foreach (var e in edges)
    {
        adj[e[0]].Add((e[1], e[2]));
        adj[e[1]].Add((e[0], e[2]));
    }
    var odd = new List<int>();
    for (int i = 0; i < n; i++) if (adj[i].Count % 2 == 1) odd.Add(i);
    // 全点対最短路(Floyd-Warshall)と経路復元用の中継点
    const int INF = 1000000000;
    var dist = new int[n, n];
    var nxt = new int[n, n];
    for (int i = 0; i < n; i++)
        for (int j = 0; j < n; j++) { dist[i, j] = INF; nxt[i, j] = -1; }
    for (int i = 0; i < n; i++) dist[i, i] = 0;
    foreach (var e in edges)
    {
        if (e[2] < dist[e[0], e[1]])
        {
            dist[e[0], e[1]] = dist[e[1], e[0]] = e[2];
            nxt[e[0], e[1]] = e[1];
            nxt[e[1], e[0]] = e[0];
        }
    }
    for (int k = 0; k < n; k++)
        for (int i = 0; i < n; i++)
            for (int j = 0; j < n; j++)
            {
                if (dist[i, k] + dist[k, j] < dist[i, j])
                {
                    dist[i, j] = dist[i, k] + dist[k, j];
                    nxt[i, j] = nxt[i, k];
                }
            }
    // 奇数次数頂点の最小重み完全マッチング(部分集合DP)
    int m = odd.Count;
    var dp = new int[1 << m];
    var choice = new (int, int)[1 << m];
    for (int i = 0; i < dp.Length; i++) { dp[i] = INF; choice[i] = (-1, -1); }
    dp[0] = 0;
    for (int mask = 0; mask < (1 << m); mask++)
    {
        if (dp[mask] == INF) continue;
        int i = 0;
        while (i < m && (mask & (1 << i)) != 0) i++;
        if (i >= m) continue;
        for (int j = i + 1; j < m; j++)
        {
            if ((mask & (1 << j)) != 0) continue;
            int nmask = mask | (1 << i) | (1 << j);
            int cand = dp[mask] + dist[odd[i], odd[j]];
            if (cand < dp[nmask])
            {
                dp[nmask] = cand;
                choice[nmask] = (i, j);
            }
        }
    }
    // 選んだ組の最短路上の辺を複製した多重グラフを作る
    var allEdges = new List<int[]>(edges);
    int rest = (1 << m) - 1;
    while (rest != 0)
    {
        var (i, j) = choice[rest];
        int cur = odd[i], goal = odd[j];
        while (cur != goal)
        {
            int w = nxt[cur, goal];
            int weight = 0;
            weight = int.MaxValue;
            foreach (var e in adj[cur]) if (e.Item1 == w) weight = Math.Min(weight, e.Item2);
            allEdges.Add(new[] { cur, w, weight });
            cur = w;
        }
        rest &= ~(1 << i);
        rest &= ~(1 << j);
    }
    // Hierholzer法でオイラー閉路を取り出す
    var madj = new List<(int, int)>[n];
    for (int i = 0; i < n; i++) madj[i] = new List<(int, int)>();
    for (int idx = 0; idx < allEdges.Count; idx++)
    {
        madj[allEdges[idx][0]].Add((allEdges[idx][1], idx));
        madj[allEdges[idx][1]].Add((allEdges[idx][0], idx));
    }
    var used = new bool[allEdges.Count];
    int startV = 0;
    while (startV < n && madj[startV].Count == 0) startV++;  // 孤立頂点を避ける
    if (startV == n) startV = 0;
    var stack = new List<int> { startV };
    var circuit = new List<int>();
    while (stack.Count > 0)
    {
        int u = stack[stack.Count - 1];
        (int, int) next = (-1, -1);
        foreach (var e in madj[u])
            if (!used[e.Item2]) { next = e; break; }
        if (next.Item2 == -1)
        {
            circuit.Add(u);
            stack.RemoveAt(stack.Count - 1);
        }
        else
        {
            used[next.Item2] = true;
            stack.Add(next.Item1);
        }
    }
    circuit.Reverse();
    int total = 0;
    foreach (var e in allEdges) total += e[2];
    return (total, circuit);
}
```
