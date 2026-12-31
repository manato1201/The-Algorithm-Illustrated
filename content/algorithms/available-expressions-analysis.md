---
name: 利用可能式解析
category: コンパイラ・構文解析
subcategory: コード生成・最適化
complexity: 反復回数×(ブロック数+辺数)×集合演算のコスト(ビット集合なら要素数を語長で割った程度)
summary: 「全ての経路で計算済みで、途中で壊されていない式」を求めるデータフロー解析。共通部分式除去で再計算を省けるか判定する。
---

## 概要

同じ式 `a+b` が何度も現れるプログラムでは、2回目以降を前回の結果で置き換えられれば計算を省ける。ただし途中でaやbが書き換えられていたり、計算していない経路から合流していたりすると置き換えはできない。利用可能式解析はこの条件を保守的に判定するために生まれた(利用可能と判定されても、値が保持されているかや再利用が得かは別途の判断が要る)。到達定義解析と似ているが、合流点で和集合ではなく積集合を取る点が決定的に違う。

## 仕組み

1. 各ブロックについて、ブロック内で計算され、その後ブロック内で壊されずに出口まで残る式(GEN)と、オペランドが書き換えられて壊れる式(KILL)を決める
2. 入口集合INは前任ブロックの出口集合OUTの積集合(全経路で利用可能な式だけが残る)、出口集合OUTはGENと(INからKILLを除いたもの)の和集合とする
3. 入口ブロック以外は「全式が利用可能」な状態から始めて、方程式を繰り返し適用する。集合は減る一方なので必ず止まる
4. 変化が無くなった時点の集合が答えになる

## 特性・トレードオフ

- **積集合を取る理由**: 1つでも計算していない経路があれば、その式の結果は手元に無いため利用できない
- **初期値が逆向き**: 空集合から増やす到達定義解析と違い、全集合から削っていく
- **使いどころ**: 共通部分式除去、ループ不変式の移動の可否判定など

## 使うときの注意

- 式の同一性は構文的な一致で判定するのが普通で、代数的に等しいだけの式は別物として扱われる。入口ブロックのINは空集合とし、入口から到達できないブロックの集合は意味を持たないことがある

## 実装例(ブロックごとのGEN、KILL、前任ブロックの列を与え、各ブロックのOUT集合を返す)

```python
from typing import List, Tuple


def available_expressions(gen: List[List[int]], kill: List[List[int]],
                          preds: List[List[int]]) -> List[List[int]]:
    universe = set()
    for s in gen + kill:
        universe |= set(s)
    out = [set(universe) for _ in gen]
    changed = True
    while changed:
        changed = False
        for i in range(len(gen)):
            if preds[i]:
                inn = set(universe)
                for p in preds[i]:
                    inn &= out[p]
            else:
                inn = set()
            new_out = set(gen[i]) | (inn - set(kill[i]))
            if new_out != out[i]:
                out[i] = new_out
                changed = True
    return [sorted(s) for s in out]
```

```typescript
function availableExpressions(
  gen: number[][],
  kill: number[][],
  preds: number[][],
): number[][] {
  const universe = new Set<number>();
  for (const s of [...gen, ...kill]) for (const e of s) universe.add(e);
  const out: Set<number>[] = gen.map(() => new Set(universe));
  let changed = true;
  while (changed) {
    changed = false;
    for (let i = 0; i < gen.length; i++) {
      const inn =
        preds[i].length === 0
          ? new Set<number>()
          : new Set([...universe].filter((e) => preds[i].every((p) => out[p].has(e))));
      const newOut = new Set<number>(gen[i]);
      for (const e of inn) if (!kill[i].includes(e)) newOut.add(e);
      if (newOut.size !== out[i].size || [...newOut].some((e) => !out[i].has(e))) {
        out[i] = newOut;
        changed = true;
      }
    }
  }
  return out.map((s) => [...s].sort((a, b) => a - b));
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
#include <iterator>

std::vector<std::vector<int>> availableExpressions(
    const std::vector<std::vector<int>>& gen,
    const std::vector<std::vector<int>>& kill,
    const std::vector<std::vector<int>>& preds) {
    int n = gen.size();
    std::set<int> universe;
    for (const auto& s : gen) universe.insert(s.begin(), s.end());
    for (const auto& s : kill) universe.insert(s.begin(), s.end());
    std::vector<std::set<int>> out(n, universe);
    bool changed = true;
    while (changed) {
        changed = false;
        for (int i = 0; i < n; i++) {
            std::set<int> inn;
            if (!preds[i].empty()) {
                inn = universe;
                for (int p : preds[i]) {
                    std::set<int> next;
                    std::set_intersection(inn.begin(), inn.end(),
                                          out[p].begin(), out[p].end(),
                                          std::inserter(next, next.begin()));
                    inn = next;
                }
            }
            std::set<int> newOut(gen[i].begin(), gen[i].end());
            for (int e : inn) {
                if (std::find(kill[i].begin(), kill[i].end(), e) == kill[i].end()) {
                    newOut.insert(e);
                }
            }
            if (newOut != out[i]) {
                out[i] = newOut;
                changed = true;
            }
        }
    }
    std::vector<std::vector<int>> result;
    for (const auto& s : out) result.push_back({s.begin(), s.end()});
    return result;
}
```

```rust
use std::collections::BTreeSet;

fn available_expressions(
    gen: &[Vec<i32>],
    kill: &[Vec<i32>],
    preds: &[Vec<i32>],
) -> Vec<Vec<i32>> {
    let n = gen.len();
    let mut universe = BTreeSet::new();
    for s in gen.iter().chain(kill.iter()) {
        universe.extend(s.iter().copied());
    }
    let mut out: Vec<BTreeSet<i32>> = vec![universe.clone(); n];
    let mut changed = true;
    while changed {
        changed = false;
        for i in 0..n {
            let inn: BTreeSet<i32> = if preds[i].is_empty() {
                BTreeSet::new()
            } else {
                universe
                    .iter()
                    .copied()
                    .filter(|e| preds[i].iter().all(|&p| out[p as usize].contains(e)))
                    .collect()
            };
            let mut new_out: BTreeSet<i32> = gen[i].iter().copied().collect();
            for e in inn {
                if !kill[i].contains(&e) {
                    new_out.insert(e);
                }
            }
            if new_out != out[i] {
                out[i] = new_out;
                changed = true;
            }
        }
    }
    out.iter().map(|s| s.iter().copied().collect()).collect()
}
```

```csharp
static List<int>[] AvailableExpressions(int[][] gen, int[][] kill, int[][] preds)
{
    int n = gen.Length;
    var universe = new SortedSet<int>();
    foreach (var s in gen) universe.UnionWith(s);
    foreach (var s in kill) universe.UnionWith(s);
    var outSets = new SortedSet<int>[n];
    for (int i = 0; i < n; i++) outSets[i] = new SortedSet<int>(universe);
    bool changed = true;
    while (changed)
    {
        changed = false;
        for (int i = 0; i < n; i++)
        {
            var inn = new SortedSet<int>();
            if (preds[i].Length > 0)
            {
                inn.UnionWith(universe);
                foreach (int p in preds[i]) inn.IntersectWith(outSets[p]);
            }
            var newOut = new SortedSet<int>(gen[i]);
            foreach (int e in inn)
                if (Array.IndexOf(kill[i], e) < 0) newOut.Add(e);
            if (!newOut.SetEquals(outSets[i]))
            {
                outSets[i] = newOut;
                changed = true;
            }
        }
    }
    var result = new List<int>[n];
    for (int i = 0; i < n; i++) result[i] = new List<int>(outSets[i]);
    return result;
}
```
