---
name: 生存変数解析
category: コンパイラ・構文解析
subcategory: コード生成・最適化
complexity: 反復回数×(ブロック数+辺数)×集合演算のコスト(ビット集合なら要素数を語長で割った程度)
summary: 各プログラム点で「後で使われる変数」を求める後ろ向きデータフロー解析。レジスタ割り当てや不要コード除去の基礎になる。
---

## 概要

変数の値をレジスタに保持すべきか、もう捨ててよいかは、その値が後で使われるかどうかで決まる。生存変数解析はこの「生存」を制御フロー全体について求める解析で、到達定義解析とは逆に、プログラムの出口から入口へ向かって情報を流す。ループがあると「後」の範囲が循環するため、やはり方程式の不動点として解く。

## 仕組み

1. 各ブロックについて、ブロック内で定義より先に使われる変数(USE、上方露出)と、ブロック内で定義される変数(DEF)を決める
2. 出口集合OUTは後継ブロックの入口集合INの和集合、入口集合INはUSEと(OUTからDEFを除いたもの)の和集合とする
3. 全ブロックのINが空集合から始めて、逆順に方程式を繰り返し適用する
4. 変化が無くなった時点の集合が答えになる

## 特性・トレードオフ

- **後ろ向き解析の代表例**: 情報の流れが実行方向と逆になる点が到達定義解析と対照的
- **レジスタ割り当てとの関係**: 同時に生存している変数同士は同じレジスタを共有できないため、生存区間が干渉グラフの材料になる
- **使いどころ**: 不要な代入の除去、レジスタ割り当て、生存区間の計算

## 使うときの注意

- 生存していることは「使われる可能性がある」ことであり、実際に使われるとは限らない保守的な近似である

## 実装例(ブロックごとのUSE、DEF、後継ブロックの列を与え、各ブロックのIN集合を返す)

```python
from typing import List, Tuple


def live_variables(use: List[List[int]], define: List[List[int]],
                   succ: List[List[int]]) -> List[List[int]]:
    inn = [set() for _ in use]
    changed = True
    while changed:
        changed = False
        for i in range(len(use) - 1, -1, -1):
            out = set()
            for s in succ[i]:
                out |= inn[s]
            new_in = set(use[i]) | (out - set(define[i]))
            if new_in != inn[i]:
                inn[i] = new_in
                changed = True
    return [sorted(s) for s in inn]
```

```typescript
function liveVariables(
  use: number[][],
  define: number[][],
  succ: number[][],
): number[][] {
  const inn: Set<number>[] = use.map(() => new Set<number>());
  let changed = true;
  while (changed) {
    changed = false;
    for (let i = use.length - 1; i >= 0; i--) {
      const out = new Set<number>();
      for (const s of succ[i]) for (const v of inn[s]) out.add(v);
      const newIn = new Set<number>(use[i]);
      for (const v of out) if (!define[i].includes(v)) newIn.add(v);
      if (newIn.size !== inn[i].size || [...newIn].some((v) => !inn[i].has(v))) {
        inn[i] = newIn;
        changed = true;
      }
    }
  }
  return inn.map((s) => [...s].sort((a, b) => a - b));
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

std::vector<std::vector<int>> liveVariables(
    const std::vector<std::vector<int>>& use,
    const std::vector<std::vector<int>>& define,
    const std::vector<std::vector<int>>& succ) {
    int n = use.size();
    std::vector<std::set<int>> inn(n);
    bool changed = true;
    while (changed) {
        changed = false;
        for (int i = n - 1; i >= 0; i--) {
            std::set<int> out;
            for (int s : succ[i]) out.insert(inn[s].begin(), inn[s].end());
            std::set<int> newIn(use[i].begin(), use[i].end());
            for (int v : out) {
                if (std::find(define[i].begin(), define[i].end(), v) == define[i].end()) {
                    newIn.insert(v);
                }
            }
            if (newIn != inn[i]) {
                inn[i] = newIn;
                changed = true;
            }
        }
    }
    std::vector<std::vector<int>> result;
    for (const auto& s : inn) result.push_back({s.begin(), s.end()});
    return result;
}
```

```rust
use std::collections::BTreeSet;

fn live_variables(
    use_: &[Vec<i32>],
    define: &[Vec<i32>],
    succ: &[Vec<i32>],
) -> Vec<Vec<i32>> {
    let n = use_.len();
    let mut inn: Vec<BTreeSet<i32>> = vec![BTreeSet::new(); n];
    let mut changed = true;
    while changed {
        changed = false;
        for i in (0..n).rev() {
            let mut out = BTreeSet::new();
            for &s in &succ[i] {
                out.extend(inn[s as usize].iter().copied());
            }
            let mut new_in: BTreeSet<i32> = use_[i].iter().copied().collect();
            for v in out {
                if !define[i].contains(&v) {
                    new_in.insert(v);
                }
            }
            if new_in != inn[i] {
                inn[i] = new_in;
                changed = true;
            }
        }
    }
    inn.iter().map(|s| s.iter().copied().collect()).collect()
}
```

```csharp
static List<int>[] LiveVariables(int[][] use, int[][] define, int[][] succ)
{
    int n = use.Length;
    var inSets = new SortedSet<int>[n];
    for (int i = 0; i < n; i++) inSets[i] = new SortedSet<int>();
    bool changed = true;
    while (changed)
    {
        changed = false;
        for (int i = n - 1; i >= 0; i--)
        {
            var outSet = new SortedSet<int>();
            foreach (int s in succ[i]) outSet.UnionWith(inSets[s]);
            var newIn = new SortedSet<int>(use[i]);
            foreach (int v in outSet)
                if (Array.IndexOf(define[i], v) < 0) newIn.Add(v);
            if (!newIn.SetEquals(inSets[i]))
            {
                inSets[i] = newIn;
                changed = true;
            }
        }
    }
    var result = new List<int>[n];
    for (int i = 0; i < n; i++) result[i] = new List<int>(inSets[i]);
    return result;
}
```
