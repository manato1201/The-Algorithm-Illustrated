---
name: 支配木
category: グラフ
subcategory: 連結性・順序
complexity: O(V²)(工夫でほぼ直線)
summary: 入口からその点へ行くとき、必ず通る点(支配する点)を木にまとめる。
---

## 概要

プログラムの流れ図で「この変数は必ず先に代入されているか」を知るには、どの道でも必ず通る点が分かればよい。コンパイラが SSA 形式を作るときや、メモリを誰が持ち続けているかを調べるときに使う。

## 仕組み

1. 入口のほかの点は、はじめ「全員に支配されている」とする
2. 点ごとに、前の点たちの支配する点の共通部分を取り、自分を足す
3. 変わらなくなるまで繰り返す
4. 自分を除いて最も近い支配する点を、親にする

## 特性・トレードオフ

- **計算量**: 素直な繰り返しで O(V²) ほど。Lengauer-Tarjan 法はほぼ直線
- **意味**: 親を取り除くと、入口からその点へ行けなくなる
- **使いどころ**: SSA 形式、ループの発見、メモリの分析

## 実装例

`dominators(7,[[0,1],[1,2],[1,3],[2,4],[3,4],[4,5],[5,1],[5,6]])` の結果は `[-1,0,1,1,1,4,5]`(図と同じ入力)。

```python
def dominators(n: int, edges: list[list[int]]) -> list[int]:
    # dom[v] は、v を支配する点の印(ビットの並び)
    all = (1 << n) - 1
    dom = [all] * n
    dom[0] = 1
    changed = True
    while changed:
        changed = False
        for v in range(1, n):
            meet = all
            for a, b in edges:
                if b == v:
                    meet &= dom[a]
            next_ = meet | 1 << v
            if next_ != dom[v]:
                dom[v] = next_
                changed = True
    parent = [-1] * n
    for v in range(1, n):
        for d in range(n):
            # 支配する点のうち、数が 1 つだけ少ないものが最も近い
            if d != v and dom[v] >> d & 1 == 1 and bin(dom[d]).count("1") == bin(dom[v]).count("1") - 1:
                parent[v] = d
    return parent
```

```typescript
/** 1 のビットの数 */
function popcount(x: number): number {
  let n = 0;
  for (let v = x; v > 0; v = Math.floor(v / 2)) n += v % 2;
  return n;
}

function dominators(n: number, edges: number[][]): number[] {
  // dom[v] は、v を支配する点の印(ビットの並び)
  const all = (1 << n) - 1;
  const dom = Array<number>(n).fill(all);
  dom[0] = 1;
  let changed = true;
  while (changed) {
    changed = false;
    for (let v = 1; v < n; v++) {
      let meet = all;
      for (const [a, b] of edges) {
        if (b === v) {
          meet &= dom[a];
        }
      }
      const next = meet | 1 << v;
      if (next !== dom[v]) {
        dom[v] = next;
        changed = true;
      }
    }
  }
  const parent = Array<number>(n).fill(-1);
  for (let v = 1; v < n; v++) {
    for (let d = 0; d < n; d++) {
      // 支配する点のうち、数が 1 つだけ少ないものが最も近い
      if (d !== v && (dom[v] >> d & 1) === 1 && popcount(dom[d]) === popcount(dom[v]) - 1) {
        parent[v] = d;
      }
    }
  }
  return parent;
}
```

```cpp
#include <bit>
#include <vector>

std::vector<int> dominators(int n, const std::vector<std::vector<int>>& edges) {
    // dom[v] は、v を支配する点の印(ビットの並び)
    int all = (1 << n) - 1;
    std::vector<int> dom(n, all);
    dom[0] = 1;
    bool changed = true;
    while (changed) {
        changed = false;
        for (int v = 1; v < n; v++) {
            int meet = all;
            for (const auto& item : edges) {
                int a = item[0], b = item[1];
                if (b == v) {
                    meet &= dom[a];
                }
            }
            int next = meet | 1 << v;
            if (next != dom[v]) {
                dom[v] = next;
                changed = true;
            }
        }
    }
    std::vector<int> parent(n, -1);
    for (int v = 1; v < n; v++) {
        for (int d = 0; d < n; d++) {
            // 支配する点のうち、数が 1 つだけ少ないものが最も近い
            if (d != v && (dom[v] >> d & 1) == 1 && std::popcount((unsigned long long)dom[d]) == std::popcount((unsigned long long)dom[v]) - 1) {
                parent[v] = d;
            }
        }
    }
    return parent;
}
```

```rust
fn dominators(n: i32, edges: &[Vec<i32>]) -> Vec<i32> {
    // dom[v] は、v を支配する点の印(ビットの並び)
    let all = (1 << n) - 1;
    let mut dom = vec![all; n as usize];
    dom[0] = 1;
    let mut changed = true;
    while changed {
        changed = false;
        for v in 1..n {
            let mut meet = all;
            for item in edges {
                let (a, b) = (item[0], item[1]);
                if b == v {
                    meet &= dom[a as usize];
                }
            }
            let next = meet | 1 << v;
            if next != dom[v as usize] {
                dom[v as usize] = next;
                changed = true;
            }
        }
    }
    let mut parent = vec![-1; n as usize];
    for v in 1..n {
        for d in 0..n {
            // 支配する点のうち、数が 1 つだけ少ないものが最も近い
            if d != v && dom[v as usize] >> d & 1 == 1 && (dom[d as usize] as u32).count_ones() as i32 == (dom[v as usize] as u32).count_ones() as i32 - 1 {
                parent[v as usize] = d;
            }
        }
    }
    parent
}
```

```csharp
static List<int> Dominators(int n, List<List<int>> edges)
{
    // dom[v] は、v を支配する点の印(ビットの並び)
    int all = (1 << n) - 1;
    List<int> dom = Enumerable.Repeat(all, n).ToList();
    dom[0] = 1;
    bool changed = true;
    while (changed)
    {
        changed = false;
        for (int v = 1; v < n; v++)
        {
            int meet = all;
            foreach (var item in edges)
            {
                int a = item[0], b = item[1];
                if (b == v)
                {
                    meet &= dom[a];
                }
            }
            int next = meet | 1 << v;
            if (next != dom[v])
            {
                dom[v] = next;
                changed = true;
            }
        }
    }
    List<int> parent = Enumerable.Repeat(-1, n).ToList();
    for (int v = 1; v < n; v++)
    {
        for (int d = 0; d < n; d++)
        {
            // 支配する点のうち、数が 1 つだけ少ないものが最も近い
            if (d != v && (dom[v] >> d & 1) == 1 && System.Numerics.BitOperations.PopCount((ulong)dom[d]) == System.Numerics.BitOperations.PopCount((ulong)dom[v]) - 1)
            {
                parent[v] = d;
            }
        }
    }
    return parent;
}
```
