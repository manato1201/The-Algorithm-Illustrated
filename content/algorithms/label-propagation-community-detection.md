---
name: ラベル伝播法によるコミュニティ検出
category: グラフ
subcategory: 連結性・順序
complexity: O(反復回数・(V+E))(同期更新は収束が保証されず、実装例は反復回数に上限100を設ける。孤立頂点は自分のラベルを保つ)
summary: 各頂点に固有のラベルを与え、隣接頂点で多数派のラベルへ更新し続けることで、密な集まりごとに同じラベルが残るコミュニティ検出法。
---

## 概要

ネットワークの中のコミュニティ(内部の結びつきが密な集まり)を見つける方法は多いが、ラベル伝播法はその中でも特に単純な部類に入る。各頂点が隣の多数派に合わせていくと、密な集まりの内部では同じラベルが強め合い、集まりの境界ではラベルが混ざりにくいため、最終的にコミュニティごとにラベルがそろう。目的関数を最適化するのではなく、局所的な多数決の連鎖に任せる点が特徴だ。

## 仕組み

1. 各頂点に自分固有のラベルを与える
2. 各頂点は隣接頂点のラベルで最も多いものに自分のラベルを更新する(同点の扱いは規則を固定する)
3. 実装例では全頂点が前回のラベルだけを見て一斉に更新する同期更新を採用し、変化が無くなるまで繰り返す
4. 同じラベルを持つ頂点の集合がコミュニティになる

## 特性・トレードオフ

- **高速で単純**: 1回の反復は辺の走査だけで済み、大規模グラフにも適用しやすい
- **結果の不安定さ**: 更新順序や同点の扱いで結果が変わりうる。非同期更新版では順序をランダム化することが多い
- **使いどころ**: ソーシャルネットワークのコミュニティ検出、グラフ分割の初期解

## 使うときの注意

- 同期更新では二部グラフのような構造でラベルが振動して収束しないことがあるため、反復回数に上限を設ける
- コミュニティの個数は事前に指定できず、結果として決まる

## 実装例(隣接リストを与え、各頂点の最終ラベルの列を返す(同期更新、同点は小さいラベル))

```python
from typing import List, Tuple


def label_propagation(adj: List[List[int]]) -> List[int]:
    # 同期更新版: 全頂点が前回のラベルだけを見て一斉に更新する
    n = len(adj)
    labels = list(range(n))
    for _ in range(100):
        nxt = []
        for v in range(n):
            counts = {}
            for u in adj[v]:
                counts[labels[u]] = counts.get(labels[u], 0) + 1
            nxt.append(min(counts, key=lambda lab: (-counts[lab], lab)) if counts else labels[v])
        if nxt == labels:
            break
        labels = nxt
    return labels
```

```typescript
function labelPropagation(adj: number[][]): number[] {
  // 同期更新版: 全頂点が前回のラベルだけを見て一斉に更新する
  const n = adj.length;
  let labels = Array.from({ length: n }, (_, i) => i);
  for (let iter = 0; iter < 100; iter++) {
    const next = adj.map((neighbors, v) => {
      const counts = new Map<number, number>();
      for (const u of neighbors) counts.set(labels[u], (counts.get(labels[u]) ?? 0) + 1);
      let best = -1;
      let bestCount = -1;
      for (const [lab, cnt] of [...counts.entries()].sort((a, b) => a[0] - b[0])) {
        if (cnt > bestCount) {
          best = lab;
          bestCount = cnt;
        }
      }
      return neighbors.length === 0 ? labels[v] : best;
    });
    if (next.every((lab, i) => lab === labels[i])) break;
    labels = next;
  }
  return labels;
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

std::vector<int> labelPropagation(const std::vector<std::vector<int>>& adj) {
    // 同期更新版: 全頂点が前回のラベルだけを見て一斉に更新する
    int n = adj.size();
    std::vector<int> labels(n);
    std::iota(labels.begin(), labels.end(), 0);
    for (int iter = 0; iter < 100; iter++) {
        std::vector<int> next(n);
        for (int v = 0; v < n; v++) {
            std::vector<int> counts(n, 0);
            for (int u : adj[v]) counts[labels[u]]++;
            int best = -1, bestCount = -1;
            for (int lab = 0; lab < n; lab++) {
                if (counts[lab] > bestCount) {
                    best = lab;
                    bestCount = counts[lab];
                }
            }
            next[v] = adj[v].empty() ? labels[v] : best;
        }
        if (next == labels) break;
        labels = next;
    }
    return labels;
}
```

```rust
fn label_propagation(adj: &[Vec<i32>]) -> Vec<i32> {
    // 同期更新版: 全頂点が前回のラベルだけを見て一斉に更新する
    let n = adj.len();
    let mut labels: Vec<i32> = (0..n as i32).collect();
    for _ in 0..100 {
        let mut next = vec![0i32; n];
        for v in 0..n {
            let mut counts = vec![0usize; n];
            for &u in &adj[v] {
                counts[labels[u as usize] as usize] += 1;
            }
            let mut best = 0usize;
            for lab in 0..n {
                if counts[lab] > counts[best] {
                    best = lab;
                }
            }
            next[v] = if adj[v].is_empty() { labels[v] } else { best as i32 };
        }
        if next == labels {
            break;
        }
        labels = next;
    }
    labels
}
```

```csharp
static int[] LabelPropagation(int[][] adj)
{
    // 同期更新版: 全頂点が前回のラベルだけを見て一斉に更新する
    int n = adj.Length;
    var labels = new int[n];
    for (int i = 0; i < n; i++) labels[i] = i;
    for (int iter = 0; iter < 100; iter++)
    {
        var next = new int[n];
        for (int v = 0; v < n; v++)
        {
            var counts = new int[n];
            foreach (int u in adj[v]) counts[labels[u]]++;
            int best = 0;
            for (int lab = 0; lab < n; lab++)
                if (counts[lab] > counts[best]) best = lab;
            next[v] = adj[v].Length == 0 ? labels[v] : best;
        }
        bool same = true;
        for (int i = 0; i < n; i++) if (next[i] != labels[i]) same = false;
        labels = next;
        if (same) break;
    }
    return labels;
}
```
