---
name: ドレイファス・ワグナー法(シュタイナー木)
category: 動的計画法
subcategory: ナップサック・組合せ最適化
complexity: O(3^町 × 点)
summary: いくつかの町を全部つなぐ最も安い道を、途中の点も自由に使いながら、つなぐ町の組ごとの表で正確に求める。
---

## 概要

全部の点をつなぐなら最小全域木で済むが、「この 4 つだけつなげばよい」となると急に難しくなる。どの交差点を使うかで、組み合わせが増えるからだ。1971 年、ドレイファスとワグナーは、つなぐ町の組ごとに「この点に集まる最も安い木」を覚えれば、町が少ないときは正確に解けることを示した。

## 仕組み

1. 表[町の組][点] = その組をつなぎ、点まで届く木の最も安い費用
2. 同じ点で、2 つの組の木をくっつける
3. 最短路の要領で、となりの点へのばす
4. 全部の町の組で、いちばん安い点が答え

## 特性・トレードオフ

- **時間**: 町の数には弱いが、点の数には強い
- **近似なら**: 最小全域木を使えば、2 倍以内の答えがすぐ出る

## 実装例

`steiner(8,[[0,4,2],[1,4,3],[4,5,2],[2,5,3],[5,6,2],[3,6,2],[6,7,1],[1,7,6],[0,1,6],[2,3,6]],[0,1,2,3])` の結果は `14`(図と同じ入力)。

```python
def steiner(n: int, edges: list[list[int]], town: list[int]) -> int:
    k = len(town)
    full = (1 << k) - 1
    cost = [[10**9] * n for _ in range(1 << k)]
    for i in range(k):
        cost[1 << i][town[i]] = 0
    for s in range(1, full + 1):
        part = s - 1 & s
        while part > 0:
            for v in range(n):
                cost[s][v] = min(cost[s][v], cost[part][v] + cost[s ^ part][v])
            part = part - 1 & s
        moved = True
        while moved:
            moved = False
            for a, b, w in edges:
                if cost[s][a] + w < cost[s][b]:
                    cost[s][b] = cost[s][a] + w
                    moved = True
                if cost[s][b] + w < cost[s][a]:
                    cost[s][a] = cost[s][b] + w
                    moved = True
    return min(cost[full])
```

```typescript
function steiner(n: number, edges: number[][], town: number[]): number {
  const k = town.length;
  const full = (1 << k) - 1;
  const cost = Array.from({ length: 1 << k }, () => Array<number>(n).fill(1e9));
  for (let i = 0; i < k; i++) {
    cost[1 << i][town[i]] = 0;
  }
  for (let s = 1; s <= full; s++) {
    let part = s - 1 & s;
    while (part > 0) {
      for (let v = 0; v < n; v++) {
        cost[s][v] = Math.min(cost[s][v], cost[part][v] + cost[s ^ part][v]);
      }
      part = part - 1 & s;
    }
    let moved = true;
    while (moved) {
      moved = false;
      for (const [a, b, w] of edges) {
        if (cost[s][a] + w < cost[s][b]) {
          cost[s][b] = cost[s][a] + w;
          moved = true;
        }
        if (cost[s][b] + w < cost[s][a]) {
          cost[s][a] = cost[s][b] + w;
          moved = true;
        }
      }
    }
  }
  return Math.min(...cost[full]);
}
```

```cpp
#include <algorithm>
#include <vector>

int steiner(int n, const std::vector<std::vector<int>>& edges, const std::vector<int>& town) {
    int k = (int)town.size();
    int full = (1 << k) - 1;
    std::vector<std::vector<int>> cost(1 << k, std::vector<int>(n, 1000000000));
    for (int i = 0; i < k; i++) {
        cost[1 << i][town[i]] = 0;
    }
    for (int s = 1; s <= full; s++) {
        int part = s - 1 & s;
        while (part > 0) {
            for (int v = 0; v < n; v++) {
                cost[s][v] = std::min(cost[s][v], cost[part][v] + cost[s ^ part][v]);
            }
            part = part - 1 & s;
        }
        bool moved = true;
        while (moved) {
            moved = false;
            for (const auto& item : edges) {
                int a = item[0], b = item[1], w = item[2];
                if (cost[s][a] + w < cost[s][b]) {
                    cost[s][b] = cost[s][a] + w;
                    moved = true;
                }
                if (cost[s][b] + w < cost[s][a]) {
                    cost[s][a] = cost[s][b] + w;
                    moved = true;
                }
            }
        }
    }
    return *std::min_element(cost[full].begin(), cost[full].end());
}
```

```rust
fn steiner(n: i32, edges: &[Vec<i32>], town: &[i32]) -> i32 {
    let k = town.len() as i32;
    let full = (1 << k) - 1;
    let mut cost = vec![vec![1_000_000_000; n as usize]; (1 << k) as usize];
    for i in 0..k {
        cost[(1 << i) as usize][town[i as usize] as usize] = 0;
    }
    for s in 1..=full {
        let mut part = s - 1 & s;
        while part > 0 {
            for v in 0..n {
                cost[s as usize][v as usize] = cost[s as usize][v as usize].min(cost[part as usize][v as usize] + cost[(s ^ part) as usize][v as usize]);
            }
            part = part - 1 & s;
        }
        let mut moved = true;
        while moved {
            moved = false;
            for item in edges {
                let (a, b, w) = (item[0], item[1], item[2]);
                if cost[s as usize][a as usize] + w < cost[s as usize][b as usize] {
                    cost[s as usize][b as usize] = cost[s as usize][a as usize] + w;
                    moved = true;
                }
                if cost[s as usize][b as usize] + w < cost[s as usize][a as usize] {
                    cost[s as usize][a as usize] = cost[s as usize][b as usize] + w;
                    moved = true;
                }
            }
        }
    }
    *cost[full as usize].iter().min().unwrap()
}
```

```csharp
static int Steiner(int n, List<List<int>> edges, List<int> town)
{
    int k = town.Count;
    int full = (1 << k) - 1;
    List<List<int>> cost = Enumerable.Range(0, 1 << k).Select(_ => Enumerable.Repeat(1_000_000_000, n).ToList()).ToList();
    for (int i = 0; i < k; i++)
    {
        cost[1 << i][town[i]] = 0;
    }
    for (int s = 1; s <= full; s++)
    {
        int part = s - 1 & s;
        while (part > 0)
        {
            for (int v = 0; v < n; v++)
            {
                cost[s][v] = Math.Min(cost[s][v], cost[part][v] + cost[s ^ part][v]);
            }
            part = part - 1 & s;
        }
        bool moved = true;
        while (moved)
        {
            moved = false;
            foreach (var item in edges)
            {
                int a = item[0], b = item[1], w = item[2];
                if (cost[s][a] + w < cost[s][b])
                {
                    cost[s][b] = cost[s][a] + w;
                    moved = true;
                }
                if (cost[s][b] + w < cost[s][a])
                {
                    cost[s][a] = cost[s][b] + w;
                    moved = true;
                }
            }
        }
    }
    return cost[full].Min();
}
```
