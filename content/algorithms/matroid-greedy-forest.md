---
name: マトロイドの貪欲法
category: 貪欲法
subcategory: 基本貪欲法
complexity: O(n log n + 確かめの手間)
summary: 「取り替えの決まり」を満たす集まりなら、重い順に入るだけ入れる単純な方法が、必ず最良になる。
---

## 概要

貪欲法がうまくいく問題と、いかない問題がある。その境目を見きわめるのが、1935 年にホイットニーが作ったマトロイドという考え。1971 年にエドモンズは、この決まりを満たすことと、どんな重みでも貪欲法が最良になることが、ちょうど同じだと示した。ここでは「輪を作らない辺の集まり」で確かめる。

## 仕組み

1. 重い順に並べる
2. 加えても決まりを破らないなら、入れる(ここでは、輪ができないこと)
3. 破るなら、捨てる
4. 残った集まりが、最も重い

## 特性・トレードオフ

- **決まり**: 小さい集まりには、大きい集まりの中の何かを必ず加えられる
- **ほかの例**: 締め切りつきの仕事、一次独立な列の選び方

## 実装例

`matroid(6,[[0,1,7],[0,2,9],[1,2,8],[1,3,5],[2,4,4],[3,4,6],[3,5,3],[4,5,2]])` の結果は `[1,2,5,3,6]`(図と同じ入力)。

```python
def matroid(n: int, edges: list[list[int]]) -> list[int]:
    order = list(range(len(edges)))
    group = list(range(n))
    out: list[int] = []
    order.sort(key=lambda e: -edges[e][2])
    all = 0
    for e in order:
        u, v, w = edges[e]
        a = group[u]
        b = group[v]
        ok = a != b
        if ok:
            out.append(e)
            all += w
            for i in range(n):
                if group[i] == a:
                    group[i] = b
    return out
```

```typescript
function matroid(n: number, edges: number[][]): number[] {
  const order = Array.from({ length: edges.length }, (_, i) => i);
  const group = Array.from({ length: n }, (_, i) => i);
  const out: number[] = [];
  order.sort((x, y) => -edges[x][2] - -edges[y][2]);
  let all = 0;
  for (const e of order) {
    const [u, v, w] = edges[e];
    const a = group[u];
    const b = group[v];
    const ok = a !== b;
    if (ok) {
      out.push(e);
      all += w;
      for (let i = 0; i < n; i++) {
        if (group[i] === a) {
          group[i] = b;
        }
      }
    }
  }
  return out;
}
```

```cpp
#include <algorithm>
#include <numeric>
#include <vector>

// 0, 1, …, n-1
std::vector<int> range(int n) {
    std::vector<int> v(n);
    std::iota(v.begin(), v.end(), 0);
    return v;
}

std::vector<int> matroid(int n, const std::vector<std::vector<int>>& edges) {
    std::vector<int> order = range((int)edges.size());
    std::vector<int> group = range(n);
    std::vector<int> out;
    std::stable_sort(order.begin(), order.end(), [&](const auto& x, const auto& y) { return -edges[x][2] < -edges[y][2]; });
    int all = 0;
    for (int e : order) {
        std::vector<int> item = edges[e];
        int u = item[0], v = item[1], w = item[2];
        int a = group[u];
        int b = group[v];
        bool ok = a != b;
        if (ok) {
            out.push_back(e);
            all += w;
            for (int i = 0; i < n; i++) {
                if (group[i] == a) {
                    group[i] = b;
                }
            }
        }
    }
    return out;
}
```

```rust
fn matroid(n: i32, edges: &[Vec<i32>]) -> Vec<i32> {
    let mut order = (0..edges.len() as i32).collect::<Vec<i32>>();
    let mut group = (0..n).collect::<Vec<i32>>();
    let mut out: Vec<i32> = vec![];
    order.sort_by_key(|&e| -edges[e as usize][2]);
    let mut all: i32 = 0;
    for &e in &order {
        let (u, v, w) = (edges[e as usize][0], edges[e as usize][1], edges[e as usize][2]);
        let a = group[u as usize];
        let b = group[v as usize];
        let ok = a != b;
        if ok {
            out.push(e);
            all += w;
            for i in 0..n {
                if group[i as usize] == a {
                    group[i as usize] = b;
                }
            }
        }
    }
    out
}
```

```csharp
static List<int> Matroid(int n, List<List<int>> edges)
{
    List<int> order = Enumerable.Range(0, edges.Count).ToList();
    List<int> group = Enumerable.Range(0, n).ToList();
    var @out = new List<int>();
    order = order.OrderBy(e => -edges[e][2]).ToList();
    int all = 0;
    foreach (int e in order)
    {
        var item = edges[e];
        int u = item[0], v = item[1], w = item[2];
        int a = group[u];
        int b = group[v];
        bool ok = a != b;
        if (ok)
        {
            @out.Add(e);
            all += w;
            for (int i = 0; i < n; i++)
            {
                if (group[i] == a)
                {
                    group[i] = b;
                }
            }
        }
    }
    return @out;
}
```
