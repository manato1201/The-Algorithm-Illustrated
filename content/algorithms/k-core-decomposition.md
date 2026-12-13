---
name: k-core分解
category: グラフ
subcategory: 連結性・順序
complexity: O(V+E)(バケットを使う場合。実装例の素朴版はO(V^2+E))
summary: 次数の小さい頂点から剥がしていくことで、各頂点が属する最も密な部分グラフの度合い(core数)を求め、ネットワークの中心部と周辺部を分ける。
---

## 概要

ソーシャルネットワークや引用ネットワークでは、密に結びついた中心部と、ぶら下がっているだけの周辺部を区別したい場面が多い。k-coreは「全頂点の次数がk以上」という条件を満たす最大の部分グラフで、kを上げるほど中心部だけが残る。k-core分解は全頂点について「どのkまで残れるか」を一度の剥離手順で求める方法で、単純な次数よりも構造を反映した中心性の指標になる。

## 仕組み

1. 現在のグラフで次数が最小の頂点を選び、その次数(ただし単調に増えるよう調整した値)をcore数として記録し、頂点を除去する
2. 除去により隣接頂点の次数が減るため、次に剥がれる頂点が変わっていく
3. 全頂点が除去されるまで繰り返すと、各頂点のcore数が得られる
4. core数がk以上の頂点の集合がk-coreになる

## 特性・トレードオフ

- **一度の剥離で全kが分かる**: kごとに計算し直す必要がなく、core数の分布そのものが構造の要約になる
- **次数との違い**: 次数が大きくても、相手が周辺部ばかりならcore数は小さくなる
- **使いどころ**: ネットワークの中心部抽出、影響力の大きい頂点の候補探し、グラフの前処理

## 使うときの注意

- core数は密さの指標であり、橋渡し役のような媒介中心性とは別の側面を測る。対象は無向単純グラフで、有向グラフや自己ループ・平行辺がある場合は次数の定義を別途定める必要がある

## 実装例(隣接リストを与え、各頂点のcore数の列を返す)

```python
from typing import List, Tuple


def k_core(adj: List[List[int]]) -> List[int]:
    n = len(adj)
    degree = [len(adj[i]) for i in range(n)]
    removed = [False] * n
    coreness = [0] * n
    current = 0
    for _ in range(n):
        pick = min((i for i in range(n) if not removed[i]),
                   key=lambda i: degree[i])
        current = max(current, degree[pick])
        coreness[pick] = current
        removed[pick] = True
        for v in adj[pick]:
            if not removed[v]:
                degree[v] -= 1
    return coreness
```

```typescript
function kCore(adj: number[][]): number[] {
  const n = adj.length;
  const degree = adj.map((a) => a.length);
  const removed = new Array<boolean>(n).fill(false);
  const coreness = new Array<number>(n).fill(0);
  let current = 0;
  for (let step = 0; step < n; step++) {
    let pick = -1;
    for (let i = 0; i < n; i++) {
      if (!removed[i] && (pick === -1 || degree[i] < degree[pick])) pick = i;
    }
    current = Math.max(current, degree[pick]);
    coreness[pick] = current;
    removed[pick] = true;
    for (const v of adj[pick]) if (!removed[v]) degree[v]--;
  }
  return coreness;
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

std::vector<int> kCore(const std::vector<std::vector<int>>& adj) {
    int n = adj.size();
    std::vector<int> degree(n), coreness(n, 0);
    for (int i = 0; i < n; i++) degree[i] = adj[i].size();
    std::vector<bool> removed(n, false);
    int current = 0;
    for (int step = 0; step < n; step++) {
        int pick = -1;
        for (int i = 0; i < n; i++) {
            if (!removed[i] && (pick == -1 || degree[i] < degree[pick])) {
                pick = i;
            }
        }
        current = std::max(current, degree[pick]);
        coreness[pick] = current;
        removed[pick] = true;
        for (int v : adj[pick]) if (!removed[v]) degree[v]--;
    }
    return coreness;
}
```

```rust
fn k_core(adj: &[Vec<i32>]) -> Vec<i32> {
    let n = adj.len();
    let mut degree: Vec<i32> = adj.iter().map(|a| a.len() as i32).collect();
    let mut removed = vec![false; n];
    let mut coreness = vec![0i32; n];
    let mut current = 0;
    for _ in 0..n {
        let pick = (0..n)
            .filter(|&i| !removed[i])
            .min_by_key(|&i| degree[i])
            .unwrap();
        current = current.max(degree[pick]);
        coreness[pick] = current;
        removed[pick] = true;
        for &v in &adj[pick] {
            if !removed[v as usize] {
                degree[v as usize] -= 1;
            }
        }
    }
    coreness
}
```

```csharp
static int[] KCore(int[][] adj)
{
    int n = adj.Length;
    var degree = new int[n];
    var coreness = new int[n];
    var removed = new bool[n];
    for (int i = 0; i < n; i++) degree[i] = adj[i].Length;
    int current = 0;
    for (int step = 0; step < n; step++)
    {
        int pick = -1;
        for (int i = 0; i < n; i++)
            if (!removed[i] && (pick == -1 || degree[i] < degree[pick]))
                pick = i;
        current = Math.Max(current, degree[pick]);
        coreness[pick] = current;
        removed[pick] = true;
        foreach (int v in adj[pick]) if (!removed[v]) degree[v]--;
    }
    return coreness;
}
```
