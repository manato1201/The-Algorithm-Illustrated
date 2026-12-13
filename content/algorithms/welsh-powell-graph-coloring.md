---
name: Welsh-Powell法
category: 貪欲法
subcategory: 基本貪欲法
complexity: O(V log V+色数・(V+E))(実装例の色ごとの走査。色数は最大でV)
summary: 頂点を次数の降順に並べ、色ごとに「その色の頂点と隣接しない頂点」へ同じ色を配っていくグラフ彩色の貪欲法。
---

## 概要

グラフ彩色では、次数の大きい頂点ほど隣接制約が強く、後回しにすると新しい色が必要になりやすい。Welsh-Powell法はこの直感をそのまま手順にしたもので、次数の降順に並べたうえで色ごとに配れる頂点をまとめて塗っていく。DSATUR法のような動的な順序決定はしない代わり、手順が単純で見通しがよい。

## 仕組み

1. 頂点を次数の降順に並べる(同点は番号順)
2. 色0について、並び順に走査し、色0の頂点と隣接しない未彩色頂点に色0を配る
3. 色1、色2と、未彩色頂点が無くなるまで同じ走査を繰り返す

## 特性・トレードオフ

- **静的な順序**: 最初に決めた順序だけで進むため実装が単純で、結果の再現性も高い
- **最適性の保証はない**: 次数順でも最適色数を超えることがある。色数を減らしたい場合はDSATUR法や局所探索と組み合わせる
- **使いどころ**: 時間割や周波数割り当ての初期解、彩色問題の入門として

## 使うときの注意

- 次数が同じ頂点が多いグラフでは順序の決め方が結果を左右する

## 実装例(隣接リストを与え、各頂点の色番号の列を返す)

```python
from typing import List, Tuple


def welsh_powell(adj: List[List[int]]) -> List[int]:
    n = len(adj)
    order = sorted(range(n), key=lambda v: (-len(adj[v]), v))
    color = [-1] * n
    c = 0
    for start in order:
        if color[start] >= 0:
            continue
        for v in order:
            if color[v] < 0 and all(color[u] != c for u in adj[v]):
                color[v] = c
        c += 1
    return color
```

```typescript
function welshPowell(adj: number[][]): number[] {
  const n = adj.length;
  const order = Array.from({ length: n }, (_, i) => i).sort(
    (a, b) => adj[b].length - adj[a].length || a - b,
  );
  const color = new Array<number>(n).fill(-1);
  let c = 0;
  for (const start of order) {
    if (color[start] >= 0) continue;
    for (const v of order) {
      if (color[v] < 0 && adj[v].every((u) => color[u] !== c)) color[v] = c;
    }
    c++;
  }
  return color;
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

std::vector<int> welshPowell(const std::vector<std::vector<int>>& adj) {
    int n = adj.size();
    std::vector<int> order(n), color(n, -1);
    std::iota(order.begin(), order.end(), 0);
    std::sort(order.begin(), order.end(), [&](int a, int b) {
        if (adj[a].size() != adj[b].size()) return adj[a].size() > adj[b].size();
        return a < b;
    });
    int c = 0;
    for (int start : order) {
        if (color[start] >= 0) continue;
        for (int v : order) {
            if (color[v] >= 0) continue;
            bool ok = true;
            for (int u : adj[v]) if (color[u] == c) ok = false;
            if (ok) color[v] = c;
        }
        c++;
    }
    return color;
}
```

```rust
fn welsh_powell(adj: &[Vec<i32>]) -> Vec<i32> {
    let n = adj.len();
    let mut order: Vec<usize> = (0..n).collect();
    order.sort_by_key(|&v| (std::cmp::Reverse(adj[v].len()), v));
    let mut color = vec![-1i32; n];
    let mut c = 0;
    for &start in &order {
        if color[start] >= 0 {
            continue;
        }
        for &v in &order {
            if color[v] < 0 && adj[v].iter().all(|&u| color[u as usize] != c) {
                color[v] = c;
            }
        }
        c += 1;
    }
    color
}
```

```csharp
static int[] WelshPowell(int[][] adj)
{
    int n = adj.Length;
    var order = new List<int>();
    for (int i = 0; i < n; i++) order.Add(i);
    order.Sort((a, b) =>
        adj[a].Length != adj[b].Length
            ? adj[b].Length.CompareTo(adj[a].Length)
            : a.CompareTo(b));
    var color = new int[n];
    for (int i = 0; i < n; i++) color[i] = -1;
    int c = 0;
    foreach (int start in order)
    {
        if (color[start] >= 0) continue;
        foreach (int v in order)
        {
            if (color[v] >= 0) continue;
            bool ok = true;
            foreach (int u in adj[v]) if (color[u] == c) ok = false;
            if (ok) color[v] = c;
        }
        c++;
    }
    return color;
}
```
