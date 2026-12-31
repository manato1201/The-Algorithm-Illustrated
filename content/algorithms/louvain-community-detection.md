---
name: ルーヴァン法(まとまりを見つける)
category: グラフ
subcategory: 連結性・順序
complexity: ほぼ O(辺)
summary: 点を 1 つずつ、「となりのまとまりに移ると、まとまりの良さがどれだけ上がるか」で動かし、つながりの濃い集まりを見つける。
---

## 概要

大きな網から、集まりを自動で見つけたい。ニューマンらが 2004 年に考えた「まとまりの良さ」は、でたらめにつないだ場合よりどれだけ中のつながりが多いかを測る。2008 年、ルーヴァン大学のブロンデルたちは、点を 1 つずつ欲張りに動かすだけで、何億点の網でも良い答えに着くと示した。

## 仕組み

1. 初めは、全部の点が自分だけのまとまり
2. 点ごとに、となりのまとまりへ移ったときの良さの増え方を計算する
3. いちばん増える所へ移る。増えなければ動かない
4. 動かなくなったら、まとまりを 1 点に縮めて、もう 1 度行う

## 特性・トレードオフ

- **弱点**: 小さなまとまりが、大きな方に飲まれることがある
- **改良**: まとまりの中がつながっていることを保証するライデン法

## 実装例

`louvain(9,[[0,1],[0,2],[1,2],[2,3],[3,4],[3,5],[4,5],[5,6],[6,7],[6,8],[7,8],[1,0]])` の結果は `[1,1,1,4,4,4,8,8,8]`(図と同じ入力)。

```python
def louvain(n: int, edges: list[list[int]]) -> list[int]:
    w = [[0] * n for _ in range(n)]
    deg = [0] * n
    total = [0] * n
    group = list(range(n))
    m2 = 0
    for a, b in edges:
        if w[a][b] > 0:
            continue
        w[a][b] = 1
        w[b][a] = 1
        deg[a] += 1
        deg[b] += 1
        m2 += 2
    for v in range(n):
        total[v] = deg[v]
    moved = True
    while moved:
        moved = False
        for v in range(n):
            old = group[v]
            total[old] -= deg[v]
            best = old
            top = -1.0e9
            for k in range(n):
                g = old if k == 0 else group[k]
                inside = 0
                for x in range(n):
                    if x != v and group[x] == g:
                        inside += w[v][x]
                gain = inside - deg[v] * total[g] / m2
                if gain > top + 1e-9:
                    top = gain
                    best = g
            total[best] += deg[v]
            group[v] = best
            if best != old:
                moved = True
    return group
```

```typescript
function louvain(n: number, edges: number[][]): number[] {
  const w = Array.from({ length: n }, () => Array<number>(n).fill(0));
  const deg = Array<number>(n).fill(0);
  const total = Array<number>(n).fill(0);
  const group = Array.from({ length: n }, (_, i) => i);
  let m2 = 0;
  for (const [a, b] of edges) {
    if (w[a][b] > 0) {
      continue;
    }
    w[a][b] = 1;
    w[b][a] = 1;
    deg[a]++;
    deg[b]++;
    m2 += 2;
  }
  for (let v = 0; v < n; v++) {
    total[v] = deg[v];
  }
  let moved = true;
  while (moved) {
    moved = false;
    for (let v = 0; v < n; v++) {
      const old = group[v];
      total[old] -= deg[v];
      let best = old;
      let top = -1.0e9;
      for (let k = 0; k < n; k++) {
        const g = k === 0 ? old : group[k];
        let inside = 0;
        for (let x = 0; x < n; x++) {
          if (x !== v && group[x] === g) {
            inside += w[v][x];
          }
        }
        const gain = inside - deg[v] * total[g] / m2;
        if (gain > top + 1e-9) {
          top = gain;
          best = g;
        }
      }
      total[best] += deg[v];
      group[v] = best;
      if (best !== old) {
        moved = true;
      }
    }
  }
  return group;
}
```

```cpp
#include <numeric>
#include <vector>

// 0, 1, …, n-1
std::vector<int> range(int n) {
    std::vector<int> v(n);
    std::iota(v.begin(), v.end(), 0);
    return v;
}

std::vector<int> louvain(int n, const std::vector<std::vector<int>>& edges) {
    std::vector<std::vector<int>> w(n, std::vector<int>(n, 0));
    std::vector<int> deg(n, 0);
    std::vector<int> total(n, 0);
    std::vector<int> group = range(n);
    int m2 = 0;
    for (const auto& item : edges) {
        int a = item[0], b = item[1];
        if (w[a][b] > 0) {
            continue;
        }
        w[a][b] = 1;
        w[b][a] = 1;
        deg[a]++;
        deg[b]++;
        m2 += 2;
    }
    for (int v = 0; v < n; v++) {
        total[v] = deg[v];
    }
    bool moved = true;
    while (moved) {
        moved = false;
        for (int v = 0; v < n; v++) {
            int old = group[v];
            total[old] -= deg[v];
            int best = old;
            double top = -1.0e9;
            for (int k = 0; k < n; k++) {
                int g = k == 0 ? old : group[k];
                int inside = 0;
                for (int x = 0; x < n; x++) {
                    if (x != v && group[x] == g) {
                        inside += w[v][x];
                    }
                }
                double gain = inside - (double)(deg[v] * total[g]) / m2;
                if (gain > top + 1e-9) {
                    top = gain;
                    best = g;
                }
            }
            total[best] += deg[v];
            group[v] = best;
            if (best != old) {
                moved = true;
            }
        }
    }
    return group;
}
```

```rust
fn louvain(n: i32, edges: &[Vec<i32>]) -> Vec<i32> {
    let mut w = vec![vec![0; n as usize]; n as usize];
    let mut deg = vec![0; n as usize];
    let mut total = vec![0; n as usize];
    let mut group = (0..n).collect::<Vec<i32>>();
    let mut m2: i32 = 0;
    for item in edges {
        let (a, b) = (item[0], item[1]);
        if w[a as usize][b as usize] > 0 {
            continue;
        }
        w[a as usize][b as usize] = 1;
        w[b as usize][a as usize] = 1;
        deg[a as usize] += 1;
        deg[b as usize] += 1;
        m2 += 2;
    }
    for v in 0..n {
        total[v as usize] = deg[v as usize];
    }
    let mut moved = true;
    while moved {
        moved = false;
        for v in 0..n {
            let old = group[v as usize];
            total[old as usize] -= deg[v as usize];
            let mut best = old;
            let mut top: f64 = -1.0e9;
            for k in 0..n {
                let g = if k == 0 { old } else { group[k as usize] };
                let mut inside: i32 = 0;
                for x in 0..n {
                    if x != v && group[x as usize] == g {
                        inside += w[v as usize][x as usize];
                    }
                }
                let gain = inside as f64 - (deg[v as usize] * total[g as usize]) as f64 / m2 as f64;
                if gain > top + 1e-9 {
                    top = gain;
                    best = g;
                }
            }
            total[best as usize] += deg[v as usize];
            group[v as usize] = best;
            if best != old {
                moved = true;
            }
        }
    }
    group
}
```

```csharp
static List<int> Louvain(int n, List<List<int>> edges)
{
    List<List<int>> w = Enumerable.Range(0, n).Select(_ => Enumerable.Repeat(0, n).ToList()).ToList();
    List<int> deg = Enumerable.Repeat(0, n).ToList();
    List<int> total = Enumerable.Repeat(0, n).ToList();
    List<int> group = Enumerable.Range(0, n).ToList();
    int m2 = 0;
    foreach (var item in edges)
    {
        int a = item[0], b = item[1];
        if (w[a][b] > 0)
        {
            continue;
        }
        w[a][b] = 1;
        w[b][a] = 1;
        deg[a]++;
        deg[b]++;
        m2 += 2;
    }
    for (int v = 0; v < n; v++)
    {
        total[v] = deg[v];
    }
    bool moved = true;
    while (moved)
    {
        moved = false;
        for (int v = 0; v < n; v++)
        {
            int old = group[v];
            total[old] -= deg[v];
            int best = old;
            double top = -1.0e9;
            for (int k = 0; k < n; k++)
            {
                int g = k == 0 ? old : group[k];
                int inside = 0;
                for (int x = 0; x < n; x++)
                {
                    if (x != v && group[x] == g)
                    {
                        inside += w[v][x];
                    }
                }
                double gain = inside - (double)(deg[v] * total[g]) / m2;
                if (gain > top + 1e-9)
                {
                    top = gain;
                    best = g;
                }
            }
            total[best] += deg[v];
            group[v] = best;
            if (best != old)
            {
                moved = true;
            }
        }
    }
    return group;
}
```
