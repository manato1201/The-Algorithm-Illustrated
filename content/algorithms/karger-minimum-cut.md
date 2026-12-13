---
name: Karger法
category: グラフ
subcategory: 連結性・順序
complexity: 1回の試行はO(V・E)(実装例)。失敗確率をδ以下にするにはO(V^2 log(1/δ))回程度の試行が目安
summary: 辺をランダムに選んで端点を縮約していく試行を繰り返し、残った2つの超頂点の間の辺数を最小カットの候補とする乱択アルゴリズム。
---

## 概要

最小カットは決定的にも解けるが、乱択にすると驚くほど単純な手順で済む。Karger法は「最小カットの辺さえ選ばなければ、縮約しても答えは壊れない」という観察から生まれた。カット辺は全体の辺の中で少数派であることが多いため、ランダムな縮約は高い確率でカット辺を避けて進む。1回の成功確率は高くないが、独立に何度も試行すれば失敗確率は指数的に下がる。

## 仕組み

1. 全辺の中から一様ランダムに1本選び、その両端点を1つの超頂点に縮約する(自己ループは捨てる)
2. 超頂点が2つになるまで縮約を続ける
3. 2つの超頂点の間に残った辺の本数が、その試行でのカット値になる
4. 試行を繰り返し、最も小さいカット値とその分割を残す

## 特性・トレードオフ

- **成功確率の解析**: 1回の試行で最小カットが得られる確率は少なくとも2/(V(V-1))程度あることが示せる。試行回数を増やすほど失敗確率は下がる
- **実装の単純さ**: Union-Findと乱数だけで書け、並列化もしやすい
- **使いどころ**: 大規模グラフでの近似的な弱点探し、乱択アルゴリズムの教材として

## 使うときの注意

- 答えは確率的で、試行回数が足りないと真の最小カットより大きい値を返すことがある
- 辺を一様に選ぶことが前提で、頂点を選ぶなどの変形では確率の解析が崩れる。実装例は無向・無重み(平行辺は本数で数える)で、非連結グラフではカット0を返す。重み付きでは重みに比例した確率で辺を選ぶ必要がある

## 実装例(無向辺の列、乱数の種、試行回数を与え、(最小カット候補, 一方の側の頂点列) を返す。乱数は全言語で同じ列になるよう線形合同法で生成する)

```python
from typing import List, Tuple


def karger(n: int, edges: List[List[int]], seed: int,
           trials: int) -> Tuple[int, List[int]]:
    state = seed

    def rnd() -> int:
        nonlocal state
        state = (1103515245 * state + 12345) % (2 ** 31)
        return state

    best_cut = 10 ** 18
    best_side: List[int] = []
    for _ in range(trials):
        parent = list(range(n))

        def find(x: int) -> int:
            while parent[x] != x:
                parent[x] = parent[parent[x]]
                x = parent[x]
            return x

        comps = n
        while comps > 2:
            cand = [(u, v) for u, v in edges if find(u) != find(v)]
            if not cand:
                break  # 非連結ならカット0が既に確定している
            u, v = cand[rnd() % len(cand)]
            parent[find(u)] = find(v)
            comps -= 1
        cut = sum(1 for u, v in edges if find(u) != find(v))
        if cut < best_cut:
            best_cut = cut
            best_side = [i for i in range(n) if find(i) == find(0)]
    return best_cut, best_side
```

```typescript
function karger(
  n: number,
  edges: number[][],
  seed: number,
  trials: number,
): [number, number[]] {
  let state = seed;
  const rnd = (): number => {
    state = ((Math.imul(1103515245, state) + 12345) >>> 0) % 2147483648;
    return state;
  };
  let bestCut = Infinity;
  let bestSide: number[] = [];
  for (let t = 0; t < trials; t++) {
    const parent = Array.from({ length: n }, (_, i) => i);
    const find = (x: number): number => {
      while (parent[x] !== x) {
        parent[x] = parent[parent[x]];
        x = parent[x];
      }
      return x;
    };
    let comps = n;
    while (comps > 2) {
      const cand = edges.filter(([u, v]) => find(u) !== find(v));
      if (cand.length === 0) break; // 非連結ならカット0が既に確定している
      const [u, v] = cand[rnd() % cand.length];
      parent[find(u)] = find(v);
      comps--;
    }
    const cut = edges.filter(([u, v]) => find(u) !== find(v)).length;
    if (cut < bestCut) {
      bestCut = cut;
      bestSide = Array.from({ length: n }, (_, i) => i).filter(
        (i) => find(i) === find(0),
      );
    }
  }
  return [bestCut, bestSide];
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

std::pair<int, std::vector<int>> karger(
    int n, const std::vector<std::vector<int>>& edges, long long seed,
    int trials) {
    long long state = seed;
    auto rnd = [&]() {
        state = (1103515245LL * state + 12345) % (1LL << 31);
        return state;
    };
    int bestCut = std::numeric_limits<int>::max();
    std::vector<int> bestSide;
    for (int t = 0; t < trials; t++) {
        std::vector<int> parent(n);
        std::iota(parent.begin(), parent.end(), 0);
        std::function<int(int)> find = [&](int x) {
            while (parent[x] != x) {
                parent[x] = parent[parent[x]];
                x = parent[x];
            }
            return x;
        };
        int comps = n;
        while (comps > 2) {
            std::vector<std::vector<int>> cand;
            for (const auto& e : edges) {
                if (find(e[0]) != find(e[1])) cand.push_back(e);
            }
            if (cand.empty()) break;  // 非連結ならカット0が既に確定している
            const auto& e = cand[rnd() % (long long)cand.size()];
            parent[find(e[0])] = find(e[1]);
            comps--;
        }
        int cut = 0;
        for (const auto& e : edges) if (find(e[0]) != find(e[1])) cut++;
        if (cut < bestCut) {
            bestCut = cut;
            bestSide.clear();
            for (int i = 0; i < n; i++) {
                if (find(i) == find(0)) bestSide.push_back(i);
            }
        }
    }
    return {bestCut, bestSide};
}
```

```rust
fn karger(n: usize, edges: &[Vec<i32>], seed: i64, trials: usize) -> (i32, Vec<i32>) {
    fn find(parent: &mut [usize], mut x: usize) -> usize {
        while parent[x] != x {
            parent[x] = parent[parent[x]];
            x = parent[x];
        }
        x
    }
    let mut state = seed;
    let mut best_cut = i32::MAX;
    let mut best_side: Vec<i32> = Vec::new();
    for _ in 0..trials {
        let mut parent: Vec<usize> = (0..n).collect();
        let mut comps = n;
        while comps > 2 {
            let cand: Vec<&Vec<i32>> = edges
                .iter()
                .filter(|e| find(&mut parent, e[0] as usize) != find(&mut parent, e[1] as usize))
                .collect();
            if cand.is_empty() { break; } // 非連結ならカット0が既に確定している
            state = (1103515245i64 * state + 12345) % (1i64 << 31);
            let e = cand[(state as usize) % cand.len()];
            let (ru, rv) = (
                find(&mut parent, e[0] as usize),
                find(&mut parent, e[1] as usize),
            );
            parent[ru] = rv;
            comps -= 1;
        }
        let cut = edges
            .iter()
            .filter(|e| find(&mut parent, e[0] as usize) != find(&mut parent, e[1] as usize))
            .count() as i32;
        if cut < best_cut {
            best_cut = cut;
            let root0 = find(&mut parent, 0);
            best_side = (0..n)
                .filter(|&i| find(&mut parent, i) == root0)
                .map(|i| i as i32)
                .collect();
        }
    }
    (best_cut, best_side)
}
```

```csharp
static (int, List<int>) Karger(int n, int[][] edges, long seed, int trials)
{
    long state = seed;
    int bestCut = int.MaxValue;
    var bestSide = new List<int>();
    for (int t = 0; t < trials; t++)
    {
        var parent = new int[n];
        for (int i = 0; i < n; i++) parent[i] = i;
        int Find(int x)
        {
            while (parent[x] != x)
            {
                parent[x] = parent[parent[x]];
                x = parent[x];
            }
            return x;
        }
        int comps = n;
        while (comps > 2)
        {
            var cand = new List<int[]>();
            foreach (var e in edges)
                if (Find(e[0]) != Find(e[1])) cand.Add(e);
            if (cand.Count == 0) break; // 非連結ならカット0が既に確定している
            state = (1103515245L * state + 12345) % (1L << 31);
            var picked = cand[(int)(state % cand.Count)];
            parent[Find(picked[0])] = Find(picked[1]);
            comps--;
        }
        int cut = 0;
        foreach (var e in edges) if (Find(e[0]) != Find(e[1])) cut++;
        if (cut < bestCut)
        {
            bestCut = cut;
            bestSide = new List<int>();
            for (int i = 0; i < n; i++)
                if (Find(i) == Find(0)) bestSide.Add(i);
        }
    }
    return (bestCut, bestSide);
}
```
