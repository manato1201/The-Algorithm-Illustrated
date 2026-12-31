---
name: グラフに基づく領域分割
category: コンピュータビジョン
subcategory: セグメンテーション・追跡
complexity: O(n log n)
summary: となりの画素との違いが小さい順につなぎ、領域の中のばらつきと比べて、つなぐかやめるかを決める。
---

## 概要

1 つのしきい値で分けると、模様のある所は細かく割れ、なだらかな境目は見逃される。2004 年、フェルゼンスワルブとハッテンロッカーは「その領域の中の違い」を基準にし、模様の激しい所では寛大に、平らな所では厳しく判断するようにした。

## 仕組み

1. となりどうしの違いを枝の重みとし、小さい順に並べる
2. 両側の領域の「中でいちばん大きい違い + 余裕」と比べる
3. どちらよりも小さければ、2 つをつなぐ

## 特性・トレードオフ

- **計算量**: 並べ替えと UnionFind で、ほぼ画素数に比例
- **余裕の決め方**: 小さい領域ほど大きくして、つながりやすくする

## 実装例

`graphSegment([1,2,1,2,3,8,9,8,9,5,2,8,3,7,2],6)` の結果は `[0,0,0,0,0,5,5,5,5,9,9,9,9,9,9]`(図と同じ入力)。

```python
def graph_segment(a: list[int], k: int) -> list[int]:
    n = len(a)
    root = list(range(n))
    size = [1] * n
    inside = [0] * n
    edges = list(range(n - 1))
    edges.sort(key=lambda i: abs(a[i + 1] - a[i]))
    for e in edges:
        u = e
        v = e + 1
        while root[u] != u:
            u = root[u]
        while root[v] != v:
            v = root[v]
        gap = abs(a[e + 1] - a[e])
        room = min(inside[u] + k / size[u], inside[v] + k / size[v])
        ok = gap <= room
        if ok:
            root[v] = u
            size[u] += size[v]
            inside[u] = max(gap, max(inside[u], inside[v]))
    out: list[int] = []
    for i in range(n):
        r = i
        while root[r] != r:
            r = root[r]
        out.append(r)
    return out
```

```typescript
function graphSegment(a: number[], k: number): number[] {
  const n = a.length;
  const root = Array.from({ length: n }, (_, i) => i);
  const size = Array<number>(n).fill(1);
  const inside = Array<number>(n).fill(0);
  const edges = Array.from({ length: n - 1 }, (_, i) => i);
  edges.sort((x, y) => Math.abs(a[x + 1] - a[x]) - Math.abs(a[y + 1] - a[y]));
  for (const e of edges) {
    let u = e;
    let v = e + 1;
    while (root[u] !== u) {
      u = root[u];
    }
    while (root[v] !== v) {
      v = root[v];
    }
    const gap = Math.abs(a[e + 1] - a[e]);
    const room = Math.min(inside[u] + k / size[u], inside[v] + k / size[v]);
    const ok = gap <= room;
    if (ok) {
      root[v] = u;
      size[u] += size[v];
      inside[u] = Math.max(gap, Math.max(inside[u], inside[v]));
    }
  }
  const out: number[] = [];
  for (let i = 0; i < n; i++) {
    let r = i;
    while (root[r] !== r) {
      r = root[r];
    }
    out.push(r);
  }
  return out;
}
```

```cpp
#include <algorithm>
#include <cmath>
#include <numeric>
#include <vector>

// 0, 1, …, n-1
std::vector<int> range(int n) {
    std::vector<int> v(n);
    std::iota(v.begin(), v.end(), 0);
    return v;
}

std::vector<int> graphSegment(const std::vector<int>& a, int k) {
    int n = (int)a.size();
    std::vector<int> root = range(n);
    std::vector<int> size(n, 1);
    std::vector<int> inside(n, 0);
    std::vector<int> edges = range(n - 1);
    std::stable_sort(edges.begin(), edges.end(), [&](const auto& x, const auto& y) { return std::abs(a[x + 1] - a[x]) < std::abs(a[y + 1] - a[y]); });
    for (int e : edges) {
        int u = e;
        int v = e + 1;
        while (root[u] != u) {
            u = root[u];
        }
        while (root[v] != v) {
            v = root[v];
        }
        int gap = std::abs(a[e + 1] - a[e]);
        double room = std::min(inside[u] + (double)k / size[u], inside[v] + (double)k / size[v]);
        bool ok = gap <= room;
        if (ok) {
            root[v] = u;
            size[u] += size[v];
            inside[u] = std::max(gap, std::max(inside[u], inside[v]));
        }
    }
    std::vector<int> out;
    for (int i = 0; i < n; i++) {
        int r = i;
        while (root[r] != r) {
            r = root[r];
        }
        out.push_back(r);
    }
    return out;
}
```

```rust
fn graph_segment(a: &[i32], k: i32) -> Vec<i32> {
    let n = a.len() as i32;
    let mut root = (0..n).collect::<Vec<i32>>();
    let mut size = vec![1; n as usize];
    let mut inside = vec![0; n as usize];
    let mut edges = (0..(n - 1)).collect::<Vec<i32>>();
    edges.sort_by_key(|&i| (a[(i + 1) as usize] - a[i as usize]).abs());
    for &e in &edges {
        let mut u = e;
        let mut v = e + 1;
        while root[u as usize] != u {
            u = root[u as usize];
        }
        while root[v as usize] != v {
            v = root[v as usize];
        }
        let gap = (a[(e + 1) as usize] - a[e as usize]).abs();
        let room = (inside[u as usize] as f64 + k as f64 / size[u as usize] as f64).min(inside[v as usize] as f64 + k as f64 / size[v as usize] as f64);
        let ok = gap as f64 <= room;
        if ok {
            root[v as usize] = u;
            size[u as usize] += size[v as usize];
            inside[u as usize] = gap.max(inside[u as usize].max(inside[v as usize]));
        }
    }
    let mut out: Vec<i32> = vec![];
    for i in 0..n {
        let mut r = i;
        while root[r as usize] != r {
            r = root[r as usize];
        }
        out.push(r);
    }
    out
}
```

```csharp
static List<int> GraphSegment(List<int> a, int k)
{
    int n = a.Count;
    List<int> root = Enumerable.Range(0, n).ToList();
    List<int> size = Enumerable.Repeat(1, n).ToList();
    List<int> inside = Enumerable.Repeat(0, n).ToList();
    List<int> edges = Enumerable.Range(0, n - 1).ToList();
    edges = edges.OrderBy(i => Math.Abs(a[i + 1] - a[i])).ToList();
    foreach (int e in edges)
    {
        int u = e;
        int v = e + 1;
        while (root[u] != u)
        {
            u = root[u];
        }
        while (root[v] != v)
        {
            v = root[v];
        }
        int gap = Math.Abs(a[e + 1] - a[e]);
        double room = Math.Min(inside[u] + (double)k / size[u], inside[v] + (double)k / size[v]);
        bool ok = gap <= room;
        if (ok)
        {
            root[v] = u;
            size[u] += size[v];
            inside[u] = Math.Max(gap, Math.Max(inside[u], inside[v]));
        }
    }
    var @out = new List<int>();
    for (int i = 0; i < n; i++)
    {
        int r = i;
        while (root[r] != r)
        {
            r = root[r];
        }
        @out.Add(r);
    }
    return @out;
}
```
