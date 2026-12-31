---
name: ε近傍グラフ
category: 計算幾何
subcategory: 三角形分割・分割図
complexity: O(n²)
summary: 決めた距離より近い点どうしを全部結び、点の集まりのかたまりを見つける。
---

## 概要

点の集まりから形やつながりを取り出す、最も単純な方法。半径を少しずつ大きくすると、ばらばらの点がだんだんつながり、いつかたまりが 1 つになるかで、点の広がり方が分かる。この「半径を変えながら見る」考えは、位相的データ解析の入口になっている。

## 仕組み

1. 半径 ε を決める
2. 距離が ε 以下の 2 点を結ぶ
3. 半径を大きくして、つながりの数の変化を見る

## 特性・トレードオフ

- **計算量**: O(n²)。マス目に分けておけば近所だけ調べれば済む
- **弱点**: 混み具合がばらばらだと、ちょうどよい ε がない

## 実装例

`epsilonGraph([[1,2],[2,4],[3,1],[7,2],[9,3],[8,5],[4,8],[6,9]],[2,3,4,5,6])` の結果は `[8,3,3,1,1]`(図と同じ入力)。

```python
def epsilon_graph(p: list[list[int]], rs: list[int]) -> list[int]:
    n = len(p)
    group = list(range(n))
    out: list[int] = []
    count = n
    for r in rs:
        for a in range(n):
            for b in range(a + 1, n):
                d = (p[a][0] - p[b][0]) * (p[a][0] - p[b][0]) + (p[a][1] - p[b][1]) * (p[a][1] - p[b][1])
                if d > r * r:
                    continue
                if group[a] == group[b]:
                    continue
                from_ = group[b]
                to = group[a]
                for k in range(n):
                    if group[k] == from_:
                        group[k] = to
                count -= 1
        out.append(count)
    return out
```

```typescript
function epsilonGraph(p: number[][], rs: number[]): number[] {
  const n = p.length;
  const group = Array.from({ length: n }, (_, i) => i);
  const out: number[] = [];
  let count = n;
  for (const r of rs) {
    for (let a = 0; a < n; a++) {
      for (let b = a + 1; b < n; b++) {
        const d = (p[a][0] - p[b][0]) * (p[a][0] - p[b][0]) + (p[a][1] - p[b][1]) * (p[a][1] - p[b][1]);
        if (d > r * r) {
          continue;
        }
        if (group[a] === group[b]) {
          continue;
        }
        const from = group[b];
        const to = group[a];
        for (let k = 0; k < n; k++) {
          if (group[k] === from) {
            group[k] = to;
          }
        }
        count--;
      }
    }
    out.push(count);
  }
  return out;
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

std::vector<int> epsilonGraph(const std::vector<std::vector<int>>& p, const std::vector<int>& rs) {
    int n = (int)p.size();
    std::vector<int> group = range(n);
    std::vector<int> out;
    int count = n;
    for (int r : rs) {
        for (int a = 0; a < n; a++) {
            for (int b = a + 1; b < n; b++) {
                int d = (p[a][0] - p[b][0]) * (p[a][0] - p[b][0]) + (p[a][1] - p[b][1]) * (p[a][1] - p[b][1]);
                if (d > r * r) {
                    continue;
                }
                if (group[a] == group[b]) {
                    continue;
                }
                int from = group[b];
                int to = group[a];
                for (int k = 0; k < n; k++) {
                    if (group[k] == from) {
                        group[k] = to;
                    }
                }
                count--;
            }
        }
        out.push_back(count);
    }
    return out;
}
```

```rust
fn epsilon_graph(p: &[Vec<i32>], rs: &[i32]) -> Vec<i32> {
    let n = p.len() as i32;
    let mut group = (0..n).collect::<Vec<i32>>();
    let mut out: Vec<i32> = vec![];
    let mut count = n;
    for &r in rs {
        for a in 0..n {
            for b in a + 1..n {
                let d = (p[a as usize][0] - p[b as usize][0]) * (p[a as usize][0] - p[b as usize][0]) + (p[a as usize][1] - p[b as usize][1]) * (p[a as usize][1] - p[b as usize][1]);
                if d > r * r {
                    continue;
                }
                if group[a as usize] == group[b as usize] {
                    continue;
                }
                let from = group[b as usize];
                let to = group[a as usize];
                for k in 0..n {
                    if group[k as usize] == from {
                        group[k as usize] = to;
                    }
                }
                count -= 1;
            }
        }
        out.push(count);
    }
    out
}
```

```csharp
static List<int> EpsilonGraph(List<List<int>> p, List<int> rs)
{
    int n = p.Count;
    List<int> group = Enumerable.Range(0, n).ToList();
    var @out = new List<int>();
    int count = n;
    foreach (int r in rs)
    {
        for (int a = 0; a < n; a++)
        {
            for (int b = a + 1; b < n; b++)
            {
                int d = (p[a][0] - p[b][0]) * (p[a][0] - p[b][0]) + (p[a][1] - p[b][1]) * (p[a][1] - p[b][1]);
                if (d > r * r)
                {
                    continue;
                }
                if (group[a] == group[b])
                {
                    continue;
                }
                int from = group[b];
                int to = group[a];
                for (int k = 0; k < n; k++)
                {
                    if (group[k] == from)
                    {
                        group[k] = to;
                    }
                }
                count--;
            }
        }
        @out.Add(count);
    }
    return @out;
}
```
