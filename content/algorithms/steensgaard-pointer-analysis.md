---
name: Steensgaardのポインタ解析
category: コンパイラ・構文解析
subcategory: コード生成・最適化
complexity: ほぼ線形時間(Union-Findの合併が支配的。実装例は全制約を繰り返し走査する素朴版で、この bound はそのままでは成り立たない)
summary: ポインタの指し先集合を包含でなく等式として扱い、Union-Findで合併していく高速なポインタ解析。精度と速度のトレードオフの極端な例。
---

## 概要

Andersenの解析は比較的精密だが(どちらも保守的な近似である)、大規模プログラムでは重い。Steensgaardの解析は、代入 `p=q` を「pts(p)とpts(q)は等しい」という等式に強めてしまうことで、指し先集合の伝播をUnion-Findの合併に置き換え、ほぼ線形時間で終わらせる。等式化の代償として、本来は一方向の関係が双方向に広がり、指し先が実際より多く見積もられる。速度を取るか精度を取るかという設計判断を体現した手法である。

## 仕組み

1. 代入文をAndersen法と同じ4種類の制約に分類する
2. `p=&a` はaをpts(p)に加える。`p=q` はpとqの指し先集合を合併(union)する
3. `p=*q` はqの指し先それぞれとpを合併し、`*p=q` はpの指し先それぞれとqを合併する
4. 合併や追加が起きなくなるまで制約を繰り返し適用する

## 特性・トレードオフ

- **ほぼ線形時間**: 合併の回数は場所の数で抑えられ、大規模コードでも高速に終わる
- **精度の犠牲**: 等式化により指し先が過大に見積もられ、最適化の機会を逃すことがある
- **使いどころ**: 大規模プログラムの予備解析、精度より速度が要る静的解析

## 使うときの注意

- 結果はAndersen法より粗い。エイリアスの有無を厳密に判定したい用途には向かない

## 実装例(場所の数と制約 [種別, dst, src] の列を与え、各場所の指し先集合を返す。種別の意味はAndersen法と同じ)

```python
from typing import List, Tuple


def steensgaard(n: int, constraints: List[List[int]]) -> List[List[int]]:
    # 制約の形式はAndersen法と同じ。ただし包含でなく等式として合併する
    parent = list(range(n))
    pts = [set() for _ in range(n)]

    def find(x: int) -> int:
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x

    def union(x: int, y: int) -> bool:
        rx, ry = find(x), find(y)
        if rx == ry:
            return False
        parent[ry] = rx
        pts[rx] |= pts[ry]
        return True

    changed = True
    while changed:
        changed = False
        for kind, dst, src in constraints:
            if kind == 0:
                before = len(pts[find(dst)])
                pts[find(dst)].add(src)
                changed = changed or len(pts[find(dst)]) != before
            elif kind == 1:
                changed = union(dst, src) or changed
            elif kind == 2:
                for x in list(pts[find(src)]):
                    changed = union(dst, x) or changed
            else:
                for x in list(pts[find(dst)]):
                    changed = union(x, src) or changed
    return [sorted(pts[find(i)]) for i in range(n)]
```

```typescript
function steensgaard(n: number, constraints: number[][]): number[][] {
  // 制約の形式はAndersen法と同じ。ただし包含でなく等式として合併する
  const parent = Array.from({ length: n }, (_, i) => i);
  const pts: Set<number>[] = Array.from({ length: n }, () => new Set<number>());
  const find = (x: number): number => {
    while (parent[x] !== x) {
      parent[x] = parent[parent[x]];
      x = parent[x];
    }
    return x;
  };
  const union = (x: number, y: number): boolean => {
    const rx = find(x);
    const ry = find(y);
    if (rx === ry) return false;
    parent[ry] = rx;
    for (const v of pts[ry]) pts[rx].add(v);
    return true;
  };
  let changed = true;
  while (changed) {
    changed = false;
    for (const [kind, dst, src] of constraints) {
      if (kind === 0) {
        const before = pts[find(dst)].size;
        pts[find(dst)].add(src);
        changed = changed || pts[find(dst)].size !== before;
      } else if (kind === 1) {
        changed = union(dst, src) || changed;
      } else if (kind === 2) {
        for (const x of [...pts[find(src)]]) changed = union(dst, x) || changed;
      } else {
        for (const x of [...pts[find(dst)]]) changed = union(x, src) || changed;
      }
    }
  }
  return Array.from({ length: n }, (_, i) => [...pts[find(i)]].sort((a, b) => a - b));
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

std::vector<std::vector<int>> steensgaard(
    int n, const std::vector<std::vector<int>>& constraints) {
    // 制約の形式はAndersen法と同じ。ただし包含でなく等式として合併する
    std::vector<int> parent(n);
    std::iota(parent.begin(), parent.end(), 0);
    std::vector<std::set<int>> pts(n);
    std::function<int(int)> find = [&](int x) {
        while (parent[x] != x) {
            parent[x] = parent[parent[x]];
            x = parent[x];
        }
        return x;
    };
    auto unite = [&](int x, int y) {
        int rx = find(x), ry = find(y);
        if (rx == ry) return false;
        parent[ry] = rx;
        pts[rx].insert(pts[ry].begin(), pts[ry].end());
        return true;
    };
    bool changed = true;
    while (changed) {
        changed = false;
        for (const auto& c : constraints) {
            int kind = c[0], dst = c[1], src = c[2];
            if (kind == 0) {
                size_t before = pts[find(dst)].size();
                pts[find(dst)].insert(src);
                changed = changed || pts[find(dst)].size() != before;
            } else if (kind == 1) {
                changed = unite(dst, src) || changed;
            } else if (kind == 2) {
                std::vector<int> targets(pts[find(src)].begin(), pts[find(src)].end());
                for (int x : targets) changed = unite(dst, x) || changed;
            } else {
                std::vector<int> targets(pts[find(dst)].begin(), pts[find(dst)].end());
                for (int x : targets) changed = unite(x, src) || changed;
            }
        }
    }
    std::vector<std::vector<int>> result;
    for (int i = 0; i < n; i++) {
        const auto& s = pts[find(i)];
        result.push_back({s.begin(), s.end()});
    }
    return result;
}
```

```rust
use std::collections::BTreeSet;

fn steensgaard(n: usize, constraints: &[Vec<i32>]) -> Vec<Vec<i32>> {
    // 制約の形式はAndersen法と同じ。ただし包含でなく等式として合併する
    fn find(parent: &mut [usize], mut x: usize) -> usize {
        while parent[x] != x {
            parent[x] = parent[parent[x]];
            x = parent[x];
        }
        x
    }
    fn unite(
        parent: &mut [usize],
        pts: &mut [BTreeSet<i32>],
        x: usize,
        y: usize,
    ) -> bool {
        let rx = find(parent, x);
        let ry = find(parent, y);
        if rx == ry {
            return false;
        }
        parent[ry] = rx;
        let add: Vec<i32> = pts[ry].iter().copied().collect();
        pts[rx].extend(add);
        true
    }
    let mut parent: Vec<usize> = (0..n).collect();
    let mut pts: Vec<BTreeSet<i32>> = vec![BTreeSet::new(); n];
    let mut changed = true;
    while changed {
        changed = false;
        for c in constraints {
            let (kind, dst, src) = (c[0], c[1] as usize, c[2] as usize);
            match kind {
                0 => {
                    let root = find(&mut parent, dst);
                    let before = pts[root].len();
                    pts[root].insert(src as i32);
                    changed = changed || pts[root].len() != before;
                }
                1 => {
                    changed = unite(&mut parent, &mut pts, dst, src) || changed;
                }
                2 => {
                    let root = find(&mut parent, src);
                    let targets: Vec<i32> = pts[root].iter().copied().collect();
                    for x in targets {
                        changed =
                            unite(&mut parent, &mut pts, dst, x as usize) || changed;
                    }
                }
                _ => {
                    let root = find(&mut parent, dst);
                    let targets: Vec<i32> = pts[root].iter().copied().collect();
                    for x in targets {
                        changed =
                            unite(&mut parent, &mut pts, x as usize, src) || changed;
                    }
                }
            }
        }
    }
    (0..n)
        .map(|i| {
            let root = find(&mut parent, i);
            pts[root].iter().copied().collect()
        })
        .collect()
}
```

```csharp
static List<int>[] Steensgaard(int n, int[][] constraints)
{
    // 制約の形式はAndersen法と同じ。ただし包含でなく等式として合併する
    var parent = new int[n];
    var pts = new SortedSet<int>[n];
    for (int i = 0; i < n; i++)
    {
        parent[i] = i;
        pts[i] = new SortedSet<int>();
    }
    int Find(int x)
    {
        while (parent[x] != x)
        {
            parent[x] = parent[parent[x]];
            x = parent[x];
        }
        return x;
    }
    bool Unite(int x, int y)
    {
        int rx = Find(x), ry = Find(y);
        if (rx == ry) return false;
        parent[ry] = rx;
        pts[rx].UnionWith(pts[ry]);
        return true;
    }
    bool changed = true;
    while (changed)
    {
        changed = false;
        foreach (var c in constraints)
        {
            int kind = c[0], dst = c[1], src = c[2];
            if (kind == 0)
            {
                int before = pts[Find(dst)].Count;
                pts[Find(dst)].Add(src);
                changed = changed || pts[Find(dst)].Count != before;
            }
            else if (kind == 1)
            {
                changed = Unite(dst, src) || changed;
            }
            else if (kind == 2)
            {
                foreach (int x in new List<int>(pts[Find(src)]))
                    changed = Unite(dst, x) || changed;
            }
            else
            {
                foreach (int x in new List<int>(pts[Find(dst)]))
                    changed = Unite(x, src) || changed;
            }
        }
    }
    var result = new List<int>[n];
    for (int i = 0; i < n; i++) result[i] = new List<int>(pts[Find(i)]);
    return result;
}
```
