---
name: IDA*(反復深化A*探索)
category: 探索
subcategory: グラフ・経路探索
complexity: O(b^d)
summary: A*探索のメモリ消費の大きさを、反復深化探索のように深さ制限の代わりにf値の上限を段階的に広げながらDFSを繰り返すことで解消する、メモリ効率的な最適経路探索アルゴリズム。
---

## 概要

[A*探索](/algorithms/a-star)は優れた探索アルゴリズムだが、優先度付きキューに展開済みの全ノードを保持し続けるため、探索空間が大きい問題ではメモリ使用量が実行時間以上のボトルネックになりやすい。特にパズルの状態空間探索(15パズルなど)のように、分岐数も深さも大きい問題ではA*のメモリ消費が現実的な限界を超えてしまうことがある。IDA*(Iterative Deepening A*)は、この問題を[反復深化探索(IDDFS)](/algorithms/iddfs)と同じ発想で解決する。IDDFSが「深さの上限」を0から1段ずつ広げながらDFSを繰り返すのに対し、IDA*は「`f = g + h`の上限」を段階的に広げながらDFSベースの探索を繰り返す。優先度付きキューを一切使わず、再帰呼び出しのスタックだけで探索を進めるため、メモリ使用量を探索の深さに比例する程度まで抑えられる。

## 仕組み

1. `f`の上限しきい値`flimit`をスタートノードのヒューリスティック値`h(start)`(`g=0`なので`f=h`)で初期化する
2. スタートノードから深さ優先探索(DFS)を行う。各ノードで`f = g + h`を計算し、`f > flimit`ならその先を探索せずに打ち切り、打ち切った中での最小の`f`値を記録して1つ上の呼び出し元に返す
3. `f <= flimit`のノードは展開を続け、ゴールに到達すればそこで探索終了、経路を返す
4. DFSが1周(スタートからの全探索木を打ち切りも含めて走査)完了してもゴールが見つからなければ、記録しておいた「打ち切られた中での最小`f`値」を新しい`flimit`として、再びスタートからDFSをやり直す
5. ゴールが見つかるか、これ以上探索すべきノードがない(=解なし)と判定されるまで1〜4を繰り返す

各反復は通常のDFSと同じくスタックだけで進行するため、A*のようにオープンリストに大量のノードを溜め込む必要がない。しきい値を毎回きっちり「次に超えるべき最小のf値」まで引き上げるため、無駄な反復が最小限に抑えられる点も、深さを1つずつしか増やせないIDDFSより効率が良い理由になっている。

## 特性・トレードオフ

- **計算量**: O(b^d)(b=分岐数、d=最適解の深さ)で、ヒューリスティックが効いていれば実際にはこれよりずっと少ないノード数で収まる。反復のたびに浅い部分を再訪するオーバーヘッドがあるが、[反復深化探索(IDDFS)](/algorithms/iddfs)と同様、深い階層のノード数が支配的なため全体のオーダーは大きくは変わらない
- **空間計算量はO(d)**: [A*探索](/algorithms/a-star)がオープンリストにO(b^d)個のノードを保持しうるのに対し、IDA*は「今たどっている一本の経路」の分だけを保持すればよく、メモリ効率が桁違いに良い
- **最適性の保証**: [A*探索](/algorithms/a-star)と同様、ヒューリスティックがadmissible(過大評価しない)であれば最短経路を保証する
- **重複状態の検出が難しい**: [A*探索](/algorithms/a-star)は訪問済みノード集合を保持して同じ状態への再訪を防げるが、IDA*はスタック(現在の経路)しか保持しないため、経路上にない場所での重複状態(同じ状態に別ルートで到達するケース)を効率的に検出できない。グラフに閉路が多い問題では同じ状態を何度も再計算してしまう弱点がある
- **使いどころ**: 15パズルやルービックキューブのように状態空間が非常に広く、かつ木構造に近い(重複状態が少ない)問題でのメモリ制約下での最適解探索。グラフの閉路が多くメモリに余裕があるなら[A*探索](/algorithms/a-star)の方が効率的なことが多い

## 実装例

```python
from typing import Callable, Dict, List, Optional, Tuple

INF = float("inf")


def ida_star(
    graph: Dict[str, List[Tuple[str, float]]],
    start: str,
    goal: str,
    heuristic: Callable[[str], float],
) -> Optional[List[str]]:
    f_limit = heuristic(start)

    def search(path: List[str], g: float, f_limit: float) -> Tuple[Optional[List[str]], float]:
        node = path[-1]
        f = g + heuristic(node)
        if f > f_limit:
            return None, f  # 打ち切り。今回超えたf値を次のしきい値候補として返す
        if node == goal:
            return path, f

        min_over = INF
        for neighbor, cost in graph.get(node, []):
            if neighbor in path:
                continue  # 経路上の重複だけは避ける
            path.append(neighbor)
            result, next_f = search(path, g + cost, f_limit)
            if result is not None:
                return result, next_f
            min_over = min(min_over, next_f)
            path.pop()

        return None, min_over

    while True:
        path = [start]
        result, next_limit = search(path, 0.0, f_limit)
        if result is not None:
            return result
        if next_limit == INF:
            return None  # これ以上探索すべきノードがない
        f_limit = next_limit
```

```typescript
const INF = Infinity;

function idaStar(
  graph: Map<string, [string, number][]>,
  start: string,
  goal: string,
  heuristic: (node: string) => number,
): string[] | null {
  let fLimit = heuristic(start);

  function search(
    path: string[],
    g: number,
    limit: number,
  ): [string[] | null, number] {
    const node = path[path.length - 1];
    const f = g + heuristic(node);
    if (f > limit) return [null, f]; // 打ち切り。今回超えたf値を次のしきい値候補として返す
    if (node === goal) return [path.slice(), f];

    let minOver = INF;
    for (const [neighbor, cost] of graph.get(node) ?? []) {
      if (path.includes(neighbor)) continue; // 経路上の重複だけは避ける
      path.push(neighbor);
      const [result, nextF] = search(path, g + cost, limit);
      if (result !== null) return [result, nextF];
      minOver = Math.min(minOver, nextF);
      path.pop();
    }

    return [null, minOver];
  }

  for (;;) {
    const [result, nextLimit] = search([start], 0, fLimit);
    if (result !== null) return result;
    if (nextLimit === INF) return null; // これ以上探索すべきノードがない
    fLimit = nextLimit;
  }
}
```

```cpp
#include <algorithm>
#include <cmath>
#include <functional>
#include <limits>
#include <optional>
#include <string>
#include <unordered_map>
#include <utility>
#include <vector>

std::optional<std::vector<std::string>> idaStar(
    const std::unordered_map<std::string, std::vector<std::pair<std::string, double>>>& graph,
    const std::string& start, const std::string& goal,
    const std::function<double(const std::string&)>& heuristic) {
    const double inf = std::numeric_limits<double>::infinity();
    double fLimit = heuristic(start);

    // 戻り値は「経路(無ければnullopt)」と「次回しきい値候補」の組
    std::function<std::pair<std::optional<std::vector<std::string>>, double>(
        std::vector<std::string>&, double, double)>
        search = [&](std::vector<std::string>& path, double g, double limit)
        -> std::pair<std::optional<std::vector<std::string>>, double> {
        const std::string node = path.back();
        double f = g + heuristic(node);
        if (f > limit) return {std::nullopt, f};  // 打ち切り。超えたf値を返す
        if (node == goal) return {path, f};

        double minOver = inf;
        auto it = graph.find(node);
        if (it != graph.end()) {
            for (const auto& [neighbor, cost] : it->second) {
                if (std::find(path.begin(), path.end(), neighbor) != path.end())
                    continue;  // 経路上の重複だけは避ける
                path.push_back(neighbor);
                auto [result, nextF] = search(path, g + cost, limit);
                if (result) return {result, nextF};
                minOver = std::min(minOver, nextF);
                path.pop_back();
            }
        }
        return {std::nullopt, minOver};
    };

    while (true) {
        std::vector<std::string> path = {start};
        auto [result, nextLimit] = search(path, 0.0, fLimit);
        if (result) return result;
        if (nextLimit == inf) return std::nullopt;  // これ以上探索すべきノードがない
        fLimit = nextLimit;
    }
}
```

```rust
use std::collections::HashMap;

fn ida_star(
    graph: &HashMap<String, Vec<(String, f64)>>,
    start: &str,
    goal: &str,
    heuristic: &dyn Fn(&str) -> f64,
) -> Option<Vec<String>> {
    // 戻り値は「経路」と「次回しきい値候補」の組
    fn search(
        graph: &HashMap<String, Vec<(String, f64)>>,
        path: &mut Vec<String>,
        g: f64,
        limit: f64,
        goal: &str,
        heuristic: &dyn Fn(&str) -> f64,
    ) -> (Option<Vec<String>>, f64) {
        let node = path.last().unwrap().clone();
        let f = g + heuristic(&node);
        if f > limit {
            return (None, f); // 打ち切り。超えたf値を次のしきい値候補として返す
        }
        if node == goal {
            return (Some(path.clone()), f);
        }
        let mut min_over = f64::INFINITY;
        if let Some(neighbors) = graph.get(&node) {
            for (neighbor, cost) in neighbors {
                if path.contains(neighbor) {
                    continue; // 経路上の重複だけは避ける
                }
                path.push(neighbor.clone());
                let (result, next_f) = search(graph, path, g + cost, limit, goal, heuristic);
                if result.is_some() {
                    return (result, next_f);
                }
                min_over = min_over.min(next_f);
                path.pop();
            }
        }
        (None, min_over)
    }

    let mut f_limit = heuristic(start);
    loop {
        let mut path = vec![start.to_string()];
        let (result, next_limit) = search(graph, &mut path, 0.0, f_limit, goal, heuristic);
        if result.is_some() {
            return result;
        }
        if next_limit == f64::INFINITY {
            return None; // これ以上探索すべきノードがない
        }
        f_limit = next_limit;
    }
}
```

```csharp
using System;
using System.Collections.Generic;

static List<string>? IdaStar(
    Dictionary<string, List<(string to, double cost)>> graph,
    string start, string goal, Func<string, double> heuristic)
{
    double fLimit = heuristic(start);

    // 戻り値は「経路」と「次回しきい値候補」の組
    (List<string>?, double) Search(List<string> path, double g, double limit)
    {
        string node = path[^1];
        double f = g + heuristic(node);
        if (f > limit) return (null, f); // 打ち切り。超えたf値を返す
        if (node == goal) return (new List<string>(path), f);

        double minOver = double.PositiveInfinity;
        if (graph.TryGetValue(node, out var neighbors))
        {
            foreach (var (neighbor, cost) in neighbors)
            {
                if (path.Contains(neighbor)) continue; // 経路上の重複だけは避ける
                path.Add(neighbor);
                var (result, nextF) = Search(path, g + cost, limit);
                if (result != null) return (result, nextF);
                minOver = Math.Min(minOver, nextF);
                path.RemoveAt(path.Count - 1);
            }
        }
        return (null, minOver);
    }

    while (true)
    {
        var (result, nextLimit) = Search(new List<string> { start }, 0.0, fLimit);
        if (result != null) return result;
        if (nextLimit == double.PositiveInfinity) return null; // 探索すべきノードがない
        fLimit = nextLimit;
    }
}
```
