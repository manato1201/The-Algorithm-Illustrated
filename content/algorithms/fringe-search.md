---
name: フリンジサーチ(Fringe Search)
category: 探索
subcategory: グラフ・経路探索
complexity: O(E)
summary: 優先度付きキューの代わりに単純な双方向連結リストの反復深化的走査でA*相当の経路を求める、メモリ効率と実装の単純さを重視した探索アルゴリズム。
---

## 概要

[A*探索](/algorithms/a-star)は優先度付きキュー(通常は二分ヒープ)を使って`f = g + h`最小のノードを取り出し続けるが、この優先度付きキューの挿入・削除操作(O(log n))自体がボトルネックになる場面がある。特にゲームのリアルタイム経路探索のように、大量のキャラクターが毎フレーム経路を再計算するような用途では、ヒープ操作のオーバーヘッドや動的メモリ確保の頻発がフレームレートを圧迫しかねない。フリンジサーチ(Fringe Search)は、優先度付きキューを一切使わず、単純な双方向連結リスト(または配列)上の反復操作だけで[A*探索](/algorithms/a-star)とほぼ同じ探索順序・同じ最適性を実現するアルゴリズムである。名前の「fringe(縁)」は、探索の最前線にあるノード群を指しており、[反復深化探索(IDDFS)](/algorithms/iddfs)がDFSの深さ制限を徐々に広げていくのと同じ発想で、今回は「許容するf値の上限」を徐々に広げながらリストを繰り返し走査する。

## 仕組み

1. `f`の上限しきい値`flimit`をスタートノードのヒューリスティック値`h(start)`で初期化する。fringeと呼ぶリスト(単純な双方向連結リスト)にスタートノードだけを入れる
2. fringeの先頭から順にノードを走査する。各ノードについて`f = g + h`を計算し、`f > flimit`ならそのノードは今回のパスではスキップしてリストの後方に残す(削除しない)。次のしきい値候補として、スキップされた中での最小`f`値を記録しておく
3. `f <= flimit`のノードはゴールかどうかを判定し、ゴールでなければ展開して隣接ノードをそのノードの直後にfringeへ挿入し、自分自身はfringeから取り除く
4. fringe全体を1周し終えたら、記録しておいた「スキップされた中での最小`f`値」を新しい`flimit`として、再びfringeの先頭から2〜3を繰り返す
5. ゴールが見つかるか、fringeが空になる(=経路が存在しない)まで1〜4を続ける

各ノードの探索順序はfringeというリスト内の位置で自然に管理され、優先度付きキューのような「挿入のたびに正しい位置を探す」処理が不要になる。しきい値`flimit`を段階的に広げていく点は反復深化探索の考え方そのものであり、フリンジサーチは「[A*探索](/algorithms/a-star)の最適性」と「反復深化のシンプルなデータ構造」を組み合わせたアルゴリズムだと捉えられる。

## 特性・トレードオフ

- **計算量**: 最終的に訪れるノード数のオーダーは[A*探索](/algorithms/a-star)と同程度でO(E)だが、しきい値を複数回にわたって広げるため、実測では同じノードを複数回スキャンするオーバーヘッドが発生する。それでも各走査自体はO(1)の単純なリスト操作の連続であるため、ヒープ操作の定数倍コストを避けられる分、実装によってはA*より高速になることが報告されている
- **優先度付きキューが不要**: fringeは単純な連結リストで十分であり、ノードの挿入・削除がO(1)で行える。組み込み環境やメモリ確保を避けたいゲームエンジンのようにヒープアロケーションのコストがシビアな場面で有利
- **最適性**: ヒューリスティックがadmissible(過大評価しない)であれば[A*探索](/algorithms/a-star)と同様に最短経路を保証する
- **実装の単純さとキャッシュ効率**: 優先度付きキューの複雑なバランス操作がなく、連結リストの走査は局所性が高いため、キャッシュに乗りやすい実装にしやすいとされる
- **使いどころ**: 大量のエージェントが毎フレーム経路探索を行うゲームのAI、ヒープ操作のコストや動的メモリ確保を避けたい組み込み・リアルタイム系のパスファインディング。グラフが小規模で探索回数が少ないなら実装が単純な[A*探索](/algorithms/a-star)で十分なことも多い

## 実装例

```python
from typing import Callable, Dict, List, Optional, Tuple


def fringe_search(
    graph: Dict[str, List[Tuple[str, float]]],
    start: str,
    goal: str,
    heuristic: Callable[[str], float],
) -> Optional[List[str]]:
    g: Dict[str, float] = {start: 0.0}
    came_from: Dict[str, str] = {}
    fringe: List[str] = [start]  # 単純なリストで代用(本来は双方向連結リスト)
    in_fringe = {start}
    f_limit = heuristic(start)

    while fringe:
        next_limit = float("inf")
        i = 0
        while i < len(fringe):
            node = fringe[i]
            f = g[node] + heuristic(node)

            if f > f_limit:
                # しきい値を超えたので今回はスキップし、次回のしきい値候補を更新
                next_limit = min(next_limit, f)
                i += 1
                continue

            if node == goal:
                path = [node]
                while node in came_from:
                    node = came_from[node]
                    path.append(node)
                return path[::-1]

            # このノードを展開し、fringeから取り除いて隣接ノードに置き換える
            fringe.pop(i)
            in_fringe.discard(node)
            inserted = 0
            for neighbor, cost in graph.get(node, []):
                tentative_g = g[node] + cost
                if tentative_g < g.get(neighbor, float("inf")):
                    g[neighbor] = tentative_g
                    came_from[neighbor] = node
                    if neighbor not in in_fringe:
                        fringe.insert(i + inserted, neighbor)
                        in_fringe.add(neighbor)
                        inserted += 1
            i += inserted

        if next_limit == float("inf"):
            return None  # fringeが尽きても解なし
        f_limit = next_limit

    return None
```

```typescript
function fringeSearch(
  graph: Map<string, [string, number][]>,
  start: string,
  goal: string,
  heuristic: (node: string) => number,
): string[] | null {
  const g = new Map<string, number>([[start, 0]]);
  const cameFrom = new Map<string, string>();
  let fringe: string[] = [start]; // 単純な配列で代用(本来は双方向連結リスト)
  const inFringe = new Set([start]);
  let fLimit = heuristic(start);

  while (fringe.length > 0) {
    let nextLimit = Infinity;
    let i = 0;

    while (i < fringe.length) {
      const node = fringe[i];
      const f = (g.get(node) ?? Infinity) + heuristic(node);

      if (f > fLimit) {
        // しきい値を超えたので今回はスキップし、次回のしきい値候補を更新
        nextLimit = Math.min(nextLimit, f);
        i++;
        continue;
      }

      if (node === goal) {
        const path = [node];
        let cur = node;
        while (cameFrom.has(cur)) {
          cur = cameFrom.get(cur)!;
          path.push(cur);
        }
        return path.reverse();
      }

      // このノードを展開し、fringeから取り除いて隣接ノードに置き換える
      fringe.splice(i, 1);
      inFringe.delete(node);
      let inserted = 0;
      for (const [neighbor, cost] of graph.get(node) ?? []) {
        const tentativeG = (g.get(node) ?? Infinity) + cost;
        if (tentativeG < (g.get(neighbor) ?? Infinity)) {
          g.set(neighbor, tentativeG);
          cameFrom.set(neighbor, node);
          if (!inFringe.has(neighbor)) {
            fringe.splice(i + inserted, 0, neighbor);
            inFringe.add(neighbor);
            inserted++;
          }
        }
      }
      i += inserted;
    }

    if (nextLimit === Infinity) return null; // fringeが尽きても解なし
    fLimit = nextLimit;
  }

  return null;
}
```

```cpp
#include <algorithm>
#include <functional>
#include <limits>
#include <optional>
#include <string>
#include <unordered_map>
#include <unordered_set>
#include <utility>
#include <vector>

std::optional<std::vector<std::string>> fringe_search(
    const std::unordered_map<std::string, std::vector<std::pair<std::string, double>>>& graph,
    const std::string& start, const std::string& goal,
    const std::function<double(const std::string&)>& heuristic) {
    const double INF = std::numeric_limits<double>::infinity();
    std::unordered_map<std::string, double> g{{start, 0.0}};
    std::unordered_map<std::string, std::string> came_from;
    std::vector<std::string> fringe{start}; // 単純なリストで代用(本来は双方向連結リスト)
    std::unordered_set<std::string> in_fringe{start};
    double f_limit = heuristic(start);
    while (!fringe.empty()) {
        double next_limit = INF;
        size_t i = 0;
        while (i < fringe.size()) {
            std::string node = fringe[i];
            double f = g[node] + heuristic(node);
            if (f > f_limit) {
                // しきい値を超えたので今回はスキップし、次回のしきい値候補を更新
                next_limit = std::min(next_limit, f);
                i++;
                continue;
            }
            if (node == goal) {
                std::vector<std::string> path{node};
                while (came_from.count(node)) { node = came_from[node]; path.push_back(node); }
                std::reverse(path.begin(), path.end());
                return path;
            }
            // このノードを展開し、fringeから取り除いて隣接ノードに置き換える
            fringe.erase(fringe.begin() + i);
            in_fringe.erase(node);
            size_t inserted = 0;
            auto it = graph.find(node);
            if (it != graph.end()) {
                for (const auto& [neighbor, cost] : it->second) {
                    double tentative_g = g[node] + cost;
                    auto found = g.find(neighbor);
                    if (found == g.end() || tentative_g < found->second) {
                        g[neighbor] = tentative_g;
                        came_from[neighbor] = node;
                        if (!in_fringe.count(neighbor)) {
                            fringe.insert(fringe.begin() + i + inserted, neighbor);
                            in_fringe.insert(neighbor);
                            inserted++;
                        }
                    }
                }
            }
            i += inserted;
        }
        if (next_limit == INF) return std::nullopt; // fringeが尽きても解なし
        f_limit = next_limit;
    }
    return std::nullopt;
}
```

```rust
use std::collections::{HashMap, HashSet};

fn fringe_search(
    graph: &HashMap<String, Vec<(String, f64)>>,
    start: &str,
    goal: &str,
    heuristic: &dyn Fn(&str) -> f64,
) -> Option<Vec<String>> {
    let mut g: HashMap<String, f64> = HashMap::from([(start.to_string(), 0.0)]);
    let mut came_from: HashMap<String, String> = HashMap::new();
    let mut fringe: Vec<String> = vec![start.to_string()]; // 単純なリストで代用(本来は双方向連結リスト)
    let mut in_fringe: HashSet<String> = HashSet::from([start.to_string()]);
    let mut f_limit = heuristic(start);
    while !fringe.is_empty() {
        let mut next_limit = f64::INFINITY;
        let mut i = 0;
        while i < fringe.len() {
            let node = fringe[i].clone();
            let f = g[&node] + heuristic(&node);
            if f > f_limit {
                // しきい値を超えたので今回はスキップし、次回のしきい値候補を更新
                next_limit = next_limit.min(f);
                i += 1;
                continue;
            }
            if node == goal {
                let mut path = vec![node.clone()];
                let mut cur = node;
                while let Some(prev) = came_from.get(&cur) {
                    cur = prev.clone();
                    path.push(cur.clone());
                }
                path.reverse();
                return Some(path);
            }
            // このノードを展開し、fringeから取り除いて隣接ノードに置き換える
            fringe.remove(i);
            in_fringe.remove(&node);
            let mut inserted = 0;
            if let Some(neighbors) = graph.get(&node) {
                for (neighbor, cost) in neighbors {
                    let tentative_g = g[&node] + cost;
                    if tentative_g < *g.get(neighbor).unwrap_or(&f64::INFINITY) {
                        g.insert(neighbor.clone(), tentative_g);
                        came_from.insert(neighbor.clone(), node.clone());
                        if !in_fringe.contains(neighbor) {
                            fringe.insert(i + inserted, neighbor.clone());
                            in_fringe.insert(neighbor.clone());
                            inserted += 1;
                        }
                    }
                }
            }
            i += inserted;
        }
        if next_limit == f64::INFINITY { return None; } // fringeが尽きても解なし
        f_limit = next_limit;
    }
    None
}
```

```csharp
using System;
using System.Collections.Generic;

static List<string>? FringeSearch(
    Dictionary<string, List<(string, double)>> graph,
    string start, string goal, Func<string, double> heuristic)
{
    var g = new Dictionary<string, double> { [start] = 0.0 };
    var cameFrom = new Dictionary<string, string>();
    var fringe = new List<string> { start }; // 単純なリストで代用(本来は双方向連結リスト)
    var inFringe = new HashSet<string> { start };
    double fLimit = heuristic(start);
    while (fringe.Count > 0)
    {
        double nextLimit = double.PositiveInfinity;
        int i = 0;
        while (i < fringe.Count)
        {
            string node = fringe[i];
            double f = g[node] + heuristic(node);
            if (f > fLimit)
            {
                // しきい値を超えたので今回はスキップし、次回のしきい値候補を更新
                nextLimit = Math.Min(nextLimit, f);
                i++;
                continue;
            }
            if (node == goal)
            {
                var path = new List<string> { node };
                while (cameFrom.TryGetValue(node, out var prev)) { node = prev; path.Add(node); }
                path.Reverse();
                return path;
            }
            // このノードを展開し、fringeから取り除いて隣接ノードに置き換える
            fringe.RemoveAt(i);
            inFringe.Remove(node);
            int inserted = 0;
            if (graph.TryGetValue(node, out var neighbors))
            {
                foreach (var (neighbor, cost) in neighbors)
                {
                    double tentativeG = g[node] + cost;
                    if (!g.TryGetValue(neighbor, out var cur) || tentativeG < cur)
                    {
                        g[neighbor] = tentativeG;
                        cameFrom[neighbor] = node;
                        if (!inFringe.Contains(neighbor))
                        {
                            fringe.Insert(i + inserted, neighbor);
                            inFringe.Add(neighbor);
                            inserted++;
                        }
                    }
                }
            }
            i += inserted;
        }
        if (nextLimit == double.PositiveInfinity) return null; // fringeが尽きても解なし
        fLimit = nextLimit;
    }
    return null;
}
```
