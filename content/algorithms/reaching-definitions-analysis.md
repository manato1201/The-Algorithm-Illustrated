---
name: 到達定義解析
category: コンパイラ・構文解析
subcategory: コード生成・最適化
complexity: 反復回数×(ブロック数+辺数)×集合演算のコスト(ビット集合なら要素数を語長で割った程度)
summary: 各プログラム点に「どの代入文の値が届きうるか」を求めるデータフロー解析。定数畳み込みやコピー伝播の可否判定に使われる。
---

## 概要

コンパイラが `x` の使用箇所を見たとき、「ここでのxはどの代入で決まった値か」が分からなければ、定数への置き換えのような最適化はできない。到達定義解析はこの問いに答えるために生まれた古典的なデータフロー解析で、制御フローグラフの各ブロックについて、入口に届く定義の集合と出口から出ていく集合を、方程式の不動点として求める。

## 仕組み

1. プログラムを基本ブロックに分け、各ブロックで最後まで生き残る定義(GEN。同じ変数を複数回定義したら最後のもの)と、ブロック内の定義で上書きされて消える他所の定義(KILL)を決める
2. 入口集合INは前任ブロックの出口集合OUTの和集合、出口集合OUTはGENと(INからKILLを除いたもの)の和集合とする
3. 全ブロックのOUTが空集合から始めて、方程式を繰り返し適用する。集合は増える一方なので必ず止まる
4. 変化が無くなった時点の集合が答えになる

## 特性・トレードオフ

- **和集合を取る理由**: 実行時にどの経路を通るか分からないため、届きうる定義はすべて集める(保守的な近似)
- **単調性と終了性**: 集合が単調に増え、上限が定義の総数で抑えられるため不動点に到達する
- **使いどころ**: 定数畳み込み、コピー伝播、未初期化変数の警告など

## 使うときの注意

- 「届きうる」ことしか分からず、実際にその経路が実行されるかは保証しない
- ポインタ経由の書き込みがあると、どの定義が消えるか保守的に見積もる必要がある

## 実装例(ブロックごとのGEN、KILL、前任ブロックの列を与え、各ブロックのOUT集合を返す)

```python
from typing import List, Tuple


def reaching_definitions(gen: List[List[int]], kill: List[List[int]],
                         preds: List[List[int]]) -> List[List[int]]:
    out = [set() for _ in gen]
    changed = True
    while changed:
        changed = False
        for i in range(len(gen)):
            inn = set()
            for p in preds[i]:
                inn |= out[p]
            new_out = set(gen[i]) | (inn - set(kill[i]))
            if new_out != out[i]:
                out[i] = new_out
                changed = True
    return [sorted(s) for s in out]
```

```typescript
function reachingDefinitions(
  gen: number[][],
  kill: number[][],
  preds: number[][],
): number[][] {
  const out: Set<number>[] = gen.map(() => new Set<number>());
  let changed = true;
  while (changed) {
    changed = false;
    for (let i = 0; i < gen.length; i++) {
      const inn = new Set<number>();
      for (const p of preds[i]) for (const d of out[p]) inn.add(d);
      const newOut = new Set<number>(gen[i]);
      for (const d of inn) if (!kill[i].includes(d)) newOut.add(d);
      if (newOut.size !== out[i].size || [...newOut].some((d) => !out[i].has(d))) {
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

std::vector<std::vector<int>> reachingDefinitions(
    const std::vector<std::vector<int>>& gen,
    const std::vector<std::vector<int>>& kill,
    const std::vector<std::vector<int>>& preds) {
    int n = gen.size();
    std::vector<std::set<int>> out(n);
    bool changed = true;
    while (changed) {
        changed = false;
        for (int i = 0; i < n; i++) {
            std::set<int> inn;
            for (int p : preds[i]) inn.insert(out[p].begin(), out[p].end());
            std::set<int> newOut(gen[i].begin(), gen[i].end());
            for (int d : inn) {
                if (std::find(kill[i].begin(), kill[i].end(), d) == kill[i].end()) {
                    newOut.insert(d);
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

fn reaching_definitions(
    gen: &[Vec<i32>],
    kill: &[Vec<i32>],
    preds: &[Vec<i32>],
) -> Vec<Vec<i32>> {
    let n = gen.len();
    let mut out: Vec<BTreeSet<i32>> = vec![BTreeSet::new(); n];
    let mut changed = true;
    while changed {
        changed = false;
        for i in 0..n {
            let mut inn = BTreeSet::new();
            for &p in &preds[i] {
                inn.extend(out[p as usize].iter().copied());
            }
            let mut new_out: BTreeSet<i32> = gen[i].iter().copied().collect();
            for d in inn {
                if !kill[i].contains(&d) {
                    new_out.insert(d);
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
static List<int>[] ReachingDefinitions(int[][] gen, int[][] kill, int[][] preds)
{
    int n = gen.Length;
    var outSets = new SortedSet<int>[n];
    for (int i = 0; i < n; i++) outSets[i] = new SortedSet<int>();
    bool changed = true;
    while (changed)
    {
        changed = false;
        for (int i = 0; i < n; i++)
        {
            var inn = new SortedSet<int>();
            foreach (int p in preds[i]) inn.UnionWith(outSets[p]);
            var newOut = new SortedSet<int>(gen[i]);
            foreach (int d in inn)
                if (Array.IndexOf(kill[i], d) < 0) newOut.Add(d);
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
