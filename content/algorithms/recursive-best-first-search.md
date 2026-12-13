---
name: 再帰最良優先探索(RBFS)
category: 探索
subcategory: グラフ・経路探索
complexity: 時間はA*以上になりうる、メモリ O(深さ × 分岐数)
summary: A*の最良優先の順序を、深さ×分岐数程度のメモリで再現する再帰探索。引き返し時にf値を書き戻して記憶する。
---

## 概要

A*探索は最適解を保証するが、フロンティア全体を保持するためメモリを大量に消費する。再帰最良優先探索(RBFS)は、最良の子へ再帰的に進みつつ「次善の子のf値」を上限として渡すことで、メモリを深さ×分岐数程度に抑える。引き返すときには、その部分木で分かった最良のf値をノードに書き戻すため、再訪したときに探索の続きを思い出せる。

## 仕組み

各ノードはf = g + h(gは開始からのコスト、hは目標までの推定)を持つ。

1. 子の中でfが最小のものへ再帰する。その際、次善の子のfと現在の上限の小さい方を新しい上限として渡す
2. 部分木の最良fが上限を超えたら、その値を親へ書き戻して引き返す
3. 親は書き戻された値で子の順序を更新し、次に良い子へ進む
4. 目標に到達したら終了。hが許容的(過大評価しない)なら最適解が得られる

メモリは再帰の深さに、各階層で保持する兄弟ノードの分を掛けた程度だが、同じノードを何度も再展開する可能性があり、時間はA*より増えうる。

## 特性・トレードオフ

- **メモリ**: 深さ×分岐数程度。A*がメモリ不足になる問題でも動く
- **最適性**: hが許容的ならA*と同じ最適解を返す
- **弱点**: 再展開の繰り返しで時間が大きく増える場合がある。f値の書き戻しを忘れると無限ループになる
- **使いどころ**: メモリ制約の強い経路探索、ヒューリスティック探索の学習題材

## 使うときの注意

引き返し時のf値の書き戻しが本質であり、これを省略すると同じ部分木へ何度も入り直して終わらなくなる。また上限の伝播(次善のfとの比較)も正確に実装すること。

## 実装例

9ノードの探索木(gとhは実装例の配列)でRBFSを実行する例。ノード1の部分木から引き返してfを書き戻し、最終的に目標ノード5へコスト5で到達する(実装例では葉を目標とみなし、上限の初期値に99という番兵を使っている)。

```python
CHILDREN = [[1, 2], [3, 4], [5, 6], [7, 8], [], [], [], [], []]
G = [0, 2, 3, 4, 9, 5, 7, 8, 10]
H = [4, 2, 2, 3, 0, 0, 0, 0, 0]


def rbfs(node, bound, f):
    # 戻り値は(目標ノードまたは-1, 書き戻すf値)
    if not CHILDREN[node]:
        return node, f
    successors = [[max(G[c] + H[c], f), c] for c in CHILDREN[node]]
    while True:
        successors.sort()
        best_f, best = successors[0]
        if best_f > bound:
            return -1, best_f  # 上限を超えたので引き返す
        alternative = successors[1][0] if len(successors) > 1 else 99
        result, new_f = rbfs(best, min(bound, alternative), best_f)
        successors[0][0] = new_f  # 書き戻されたfで順序を更新
        if result >= 0:
            return result, new_f


def search():
    return rbfs(0, 99, G[0] + H[0])
```

```typescript
const CHILDREN: number[][] = [
  [1, 2],
  [3, 4],
  [5, 6],
  [7, 8],
  [],
  [],
  [],
  [],
  [],
];
const G = [0, 2, 3, 4, 9, 5, 7, 8, 10];
const H = [4, 2, 2, 3, 0, 0, 0, 0, 0];

function rbfs(
  node: number,
  bound: number,
  f: number,
): { goal: number; f: number } {
  if (CHILDREN[node].length === 0) return { goal: node, f };
  const successors: Array<[number, number]> = CHILDREN[node].map((c) => [
    Math.max(G[c] + H[c], f),
    c,
  ]);
  for (;;) {
    successors.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    const [bestF, best] = successors[0];
    if (bestF > bound) return { goal: -1, f: bestF }; // 上限を超えたので引き返す
    const alternative = successors.length > 1 ? successors[1][0] : 99;
    const result = rbfs(best, Math.min(bound, alternative), bestF);
    successors[0][0] = result.f; // 書き戻されたfで順序を更新
    if (result.goal >= 0) return result;
  }
}

function search(): { goal: number; f: number } {
  return rbfs(0, 99, G[0] + H[0]);
}
```

```cpp
#include <algorithm>
#include <array>
#include <utility>
#include <vector>

constexpr std::array<std::array<int, 2>, 4> CHILDREN = {{
    {{1, 2}}, {{3, 4}}, {{5, 6}}, {{7, 8}}}};
constexpr std::array<int, 9> G = {0, 2, 3, 4, 9, 5, 7, 8, 10};
constexpr std::array<int, 9> H = {4, 2, 2, 3, 0, 0, 0, 0, 0};

// 戻り値は(目標ノードまたは-1, 書き戻すf値)
std::pair<int, int> rbfs(int node, int bound, int f) {
    if (node >= 4) return {node, f};
    std::vector<std::pair<int, int>> successors;
    for (int c : CHILDREN[node])
        successors.emplace_back(std::max(G[c] + H[c], f), c);
    while (true) {
        std::sort(successors.begin(), successors.end());
        auto [bestF, best] = successors[0];
        if (bestF > bound) return {-1, bestF};  // 上限を超えたので引き返す
        int alternative =
            successors.size() > 1 ? successors[1].first : 99;
        auto [result, newF] =
            rbfs(best, std::min(bound, alternative), bestF);
        successors[0].first = newF;  // 書き戻されたfで順序を更新
        if (result >= 0) return {result, newF};
    }
}

std::pair<int, int> search() { return rbfs(0, 99, G[0] + H[0]); }
```

```rust
const CHILDREN: [&[usize]; 9] = [
    &[1, 2],
    &[3, 4],
    &[5, 6],
    &[7, 8],
    &[],
    &[],
    &[],
    &[],
    &[],
];
const G: [i32; 9] = [0, 2, 3, 4, 9, 5, 7, 8, 10];
const H: [i32; 9] = [4, 2, 2, 3, 0, 0, 0, 0, 0];

// 戻り値は(目標ノードまたは-1, 書き戻すf値)
fn rbfs(node: usize, bound: i32, f: i32) -> (i32, i32) {
    if CHILDREN[node].is_empty() {
        return (node as i32, f);
    }
    let mut successors: Vec<(i32, usize)> = CHILDREN[node]
        .iter()
        .map(|&c| ((G[c] + H[c]).max(f), c))
        .collect();
    loop {
        successors.sort();
        let (best_f, best) = successors[0];
        if best_f > bound {
            return (-1, best_f); // 上限を超えたので引き返す
        }
        let alternative = if successors.len() > 1 {
            successors[1].0
        } else {
            99
        };
        let (result, new_f) = rbfs(best, bound.min(alternative), best_f);
        successors[0].0 = new_f; // 書き戻されたfで順序を更新
        if result >= 0 {
            return (result, new_f);
        }
    }
}

fn search() -> (i32, i32) {
    rbfs(0, 99, G[0] + H[0])
}
```

```csharp
using System;
using System.Collections.Generic;


static class RecursiveBestFirstSearch
{
    private static readonly int[][] Children =
    {
        new[] { 1, 2 }, new[] { 3, 4 }, new[] { 5, 6 }, new[] { 7, 8 },
        new int[0], new int[0], new int[0], new int[0], new int[0],
    };
    private static readonly int[] G = { 0, 2, 3, 4, 9, 5, 7, 8, 10 };
    private static readonly int[] H = { 4, 2, 2, 3, 0, 0, 0, 0, 0 };

    // 戻り値は(目標ノードまたは-1, 書き戻すf値)
    private static void Rbfs(int node, int bound, int f,
                             out int goal, out int backedF)
    {
        if (Children[node].Length == 0)
        {
            goal = node;
            backedF = f;
            return;
        }
        var successors = new List<int[]>();
        foreach (int c in Children[node])
            successors.Add(new[] { Math.Max(G[c] + H[c], f), c });
        while (true)
        {
            successors.Sort((a, b) =>
                a[0] != b[0] ? a[0] - b[0] : a[1] - b[1]);
            int bestF = successors[0][0];
            int best = successors[0][1];
            if (bestF > bound)
            {
                goal = -1;
                backedF = bestF; // 上限を超えたので引き返す
                return;
            }
            int alternative = successors.Count > 1 ? successors[1][0] : 99;
            Rbfs(best, Math.Min(bound, alternative), bestF,
                 out int result, out int newF);
            successors[0][0] = newF; // 書き戻されたfで順序を更新
            if (result >= 0)
            {
                goal = result;
                backedF = newF;
                return;
            }
        }
    }

    public static void Search(out int goal, out int cost)
    {
        Rbfs(0, 99, G[0] + H[0], out goal, out cost);
    }
}
```
