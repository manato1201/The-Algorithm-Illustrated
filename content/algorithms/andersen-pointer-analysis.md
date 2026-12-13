---
name: Andersenのポインタ解析
category: コンパイラ・構文解析
subcategory: コード生成・最適化
complexity: 標準的な制約解法で最悪O(n^3)程度(nは場所の数)。実装例の素朴な全制約反復はそれより遅くなりうる
summary: ポインタの指し先集合を包含制約として表し、不動点まで伝播させる、流れに鈍感なポインタ解析の代表的手法。
---

## 概要

ポインタがどこを指すか分からなければ、コンパイラはメモリの読み書きを並べ替えたり除去したりできない。Andersenの解析は、代入文を「右辺の指し先集合は左辺の指し先集合に含まれる」という包含制約に翻訳し、制約を満たす最小の集合を求めることでこの問いに答える。実行順序を無視する(流れに鈍感)代わりに、プログラム全体を一度に扱えるのが特徴だ。

## 仕組み

1. 代入文を4種類の制約に分類する。`p=&a` はaをpts(p)へ、`p=q` はpts(q)⊆pts(p)、`p=*q` はqの指し先の指し先をpts(p)へ、`*p=q` はpの指し先すべてへpts(q)を加える
2. 全ての指し先集合を空から始め、制約を繰り返し適用して集合を育てる
3. どの集合も増えなくなった時点で不動点に到達し、それが答えになる

## 特性・トレードオフ

- **包含の方向性**: `p=q` でもpts(p)とpts(q)は等しくならず、方向を保った比較的正確な結果が得られる
- **計算量とのトレードオフ**: 最悪では3乗の時間がかかるため、大規模プログラムでは高速化や近似が研究されている
- **使いどころ**: エイリアス解析、メモリ最適化、静的解析ツールの基盤

## 使うときの注意

- 流れに鈍感なため、代入の順序によっては実際には起こらない指し先も含む保守的な結果になる
- 関数呼び出しや配列・構造体の扱いは、制約への翻訳方法で精度が大きく変わる

## 実装例(場所の数と制約 [種別, dst, src] の列を与え、各場所の指し先集合を返す。種別0はdst=&src、1はdst=src、2はdst=*src、3は*dst=src)

```python
from typing import List, Tuple


def andersen(n: int, constraints: List[List[int]]) -> List[List[int]]:
    # 制約 [種別, dst, src] 種別0:dst=&src 1:dst=src 2:dst=*src 3:*dst=src
    pts = [set() for _ in range(n)]
    changed = True
    while changed:
        changed = False
        for kind, dst, src in constraints:
            before = sum(len(s) for s in pts)
            if kind == 0:
                pts[dst].add(src)
            elif kind == 1:
                pts[dst] |= pts[src]
            elif kind == 2:
                for x in pts[src]:
                    pts[dst] |= pts[x]
            else:
                for x in list(pts[dst]):
                    pts[x] |= pts[src]
            if sum(len(s) for s in pts) != before:
                changed = True
    return [sorted(s) for s in pts]
```

```typescript
function andersen(n: number, constraints: number[][]): number[][] {
  // 制約 [種別, dst, src] 種別0:dst=&src 1:dst=src 2:dst=*src 3:*dst=src
  const pts: Set<number>[] = Array.from({ length: n }, () => new Set<number>());
  let changed = true;
  while (changed) {
    changed = false;
    for (const [kind, dst, src] of constraints) {
      const before = pts.reduce((s, set) => s + set.size, 0);
      if (kind === 0) {
        pts[dst].add(src);
      } else if (kind === 1) {
        for (const x of pts[src]) pts[dst].add(x);
      } else if (kind === 2) {
        for (const x of pts[src]) for (const y of pts[x]) pts[dst].add(y);
      } else {
        for (const x of [...pts[dst]]) for (const y of pts[src]) pts[x].add(y);
      }
      if (pts.reduce((s, set) => s + set.size, 0) !== before) changed = true;
    }
  }
  return pts.map((s) => [...s].sort((a, b) => a - b));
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

std::vector<std::vector<int>> andersen(
    int n, const std::vector<std::vector<int>>& constraints) {
    // 制約 [種別, dst, src] 種別0:dst=&src 1:dst=src 2:dst=*src 3:*dst=src
    std::vector<std::set<int>> pts(n);
    bool changed = true;
    while (changed) {
        changed = false;
        for (const auto& c : constraints) {
            int kind = c[0], dst = c[1], src = c[2];
            size_t before = 0;
            for (const auto& s : pts) before += s.size();
            if (kind == 0) {
                pts[dst].insert(src);
            } else if (kind == 1) {
                pts[dst].insert(pts[src].begin(), pts[src].end());
            } else if (kind == 2) {
                for (int x : pts[src]) {
                    pts[dst].insert(pts[x].begin(), pts[x].end());
                }
            } else {
                std::vector<int> targets(pts[dst].begin(), pts[dst].end());
                for (int x : targets) {
                    pts[x].insert(pts[src].begin(), pts[src].end());
                }
            }
            size_t after = 0;
            for (const auto& s : pts) after += s.size();
            if (after != before) changed = true;
        }
    }
    std::vector<std::vector<int>> result;
    for (const auto& s : pts) result.push_back({s.begin(), s.end()});
    return result;
}
```

```rust
use std::collections::BTreeSet;

fn andersen(n: usize, constraints: &[Vec<i32>]) -> Vec<Vec<i32>> {
    // 制約 [種別, dst, src] 種別0:dst=&src 1:dst=src 2:dst=*src 3:*dst=src
    let mut pts: Vec<BTreeSet<i32>> = vec![BTreeSet::new(); n];
    let mut changed = true;
    while changed {
        changed = false;
        for c in constraints {
            let (kind, dst, src) = (c[0], c[1] as usize, c[2] as usize);
            let before: usize = pts.iter().map(|s| s.len()).sum();
            match kind {
                0 => {
                    pts[dst].insert(src as i32);
                }
                1 => {
                    let add: Vec<i32> = pts[src].iter().copied().collect();
                    pts[dst].extend(add);
                }
                2 => {
                    let targets: Vec<i32> = pts[src].iter().copied().collect();
                    for x in targets {
                        let add: Vec<i32> = pts[x as usize].iter().copied().collect();
                        pts[dst].extend(add);
                    }
                }
                _ => {
                    let targets: Vec<i32> = pts[dst].iter().copied().collect();
                    let add: Vec<i32> = pts[src].iter().copied().collect();
                    for x in targets {
                        pts[x as usize].extend(add.iter().copied());
                    }
                }
            }
            if pts.iter().map(|s| s.len()).sum::<usize>() != before {
                changed = true;
            }
        }
    }
    pts.iter().map(|s| s.iter().copied().collect()).collect()
}
```

```csharp
static List<int>[] Andersen(int n, int[][] constraints)
{
    // 制約 [種別, dst, src] 種別0:dst=&src 1:dst=src 2:dst=*src 3:*dst=src
    var pts = new SortedSet<int>[n];
    for (int i = 0; i < n; i++) pts[i] = new SortedSet<int>();
    bool changed = true;
    while (changed)
    {
        changed = false;
        foreach (var c in constraints)
        {
            int kind = c[0], dst = c[1], src = c[2];
            int before = 0;
            foreach (var s in pts) before += s.Count;
            if (kind == 0)
            {
                pts[dst].Add(src);
            }
            else if (kind == 1)
            {
                pts[dst].UnionWith(pts[src]);
            }
            else if (kind == 2)
            {
                foreach (int x in pts[src]) pts[dst].UnionWith(pts[x]);
            }
            else
            {
                foreach (int x in new List<int>(pts[dst]))
                    pts[x].UnionWith(pts[src]);
            }
            int after = 0;
            foreach (var s in pts) after += s.Count;
            if (after != before) changed = true;
        }
    }
    var result = new List<int>[n];
    for (int i = 0; i < n; i++) result[i] = new List<int>(pts[i]);
    return result;
}
```
