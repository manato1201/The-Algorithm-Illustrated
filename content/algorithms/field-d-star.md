---
name: Field D*(フィールド・ディースター)
category: 探索
subcategory: グラフ・経路探索
complexity: O(E log E)(再計画1回あたり、変化量に応じて増分更新)
summary: D* Liteのグリッド経路をノード間の直線移動を許す連続的な補間コストに拡張し、未知・変化する地形でも滑らかな経路をリアルタイムに再計画するロボット向け探索。
---

## 概要

D* Liteはセンサーで新たに発見した障害物や地形コストの変化に応じて経路を効率よく再計画できるが、A*と同様にグリッドの8方向移動に縛られるため、出力される経路はジグザグになりがちだった。2005年にDave FergusonとAnthony Stentzが火星探査ローバーなどの実運用を念頭に発表したField D*は、**各グリッドセルの境界上の任意の点を経由する「補間された移動コスト」を導入**し、D* Liteの持つ「未知環境への適応・効率的な再計画」という長所を保ちながら、Theta*のような滑らかで自然な経路を出力できるようにした探索アルゴリズムである。

## 仕組み

1. D* Liteと同様、ゴールから逆向きに `g` コスト(その地点からゴールまでの推定コスト)を伝播させる、インクリメンタルな探索の枠組みを使う
2. 通常のD* Liteはあるセルのコストを「隣接する1つのセルを経由する」形でしか計算しないが、Field D*は**あるセルの2つの隣接する頂点(セルの角)を結ぶ辺上の任意の点を通過する経路のコストを、線形補間によって連続的に計算する**
3. この補間計算では、2つの隣接セルの通過コストと、それぞれの頂点までの距離を使って「辺上のどの点を通れば最もコストが低いか」を解析的に求める(三角形分割された局所的な最適化問題を解く)
4. 求めた最小コストの通過点を使ってgコストを更新し、優先度付きキューで管理する点はD* Liteと同じ
5. センサーが新たな障害物やコスト変化を検知した場合も、D* Liteと同様に**影響を受けた範囲だけを局所的に再計算**し、探索全体をやり直さない
6. 最終的な経路はグリッドの辺に縛られず、セル境界上の任意の点を通る連続的な折れ線として得られる

## 特性・トレードオフ

- **計算量**: 基本構造はD* Liteのインクリメンタルな再計画(変化があった局所領域のみ更新)を踏襲するため、1回の再計画はO(変化の影響範囲)に収まる。各セルでの補間コスト計算がD* Liteより重いぶん定数倍は増える
- **経路の滑らかさ**: グリッドの格子に縛られないため、D* Liteのジグザグ経路と比べて明らかに自然で短い経路になる。Theta*が主に静的環境向けなのに対し、Field D*は動的な再計画とany-angle経路の両方を兼ね備える
- **実装の複雑さ**: 辺上の補間コスト計算には幾何学的な場合分け(隣接セルのコストが等しい場合、片方が通行不可の場合など)が多く、D* Liteそのものよりも実装が複雑になる
- **未知環境探査との相性**: 火星探査ローバー(MERミッション)で実際に採用された実績があるように、センサー範囲外の地形は未知として扱いながら進み、新たに分かった情報で経路を随時更新するロボティクスの用途に強い
- **使いどころ**: 惑星探査ローバーや屋外自律移動ロボットの経路計画、地形コストが滑らかに変化する(勾配や踏破性が連続的な)フィールドでのナビゲーション、センサーによる逐次的な地図構築(SLAM)と組み合わせた経路計画

## 実装例

```python
import heapq
import math
from typing import Callable

Point = tuple[int, int]


def interpolated_cost(g_s1: float, g_s2: float, cost1: float, cost2: float) -> float:
    """
    隣接する2セル(コストcost1, cost2)の間の辺を、g値g_s1, g_s2を持つ2頂点との
    組み合わせで通過するときの、単純化した補間コストを返す(Field D*のコア計算の簡略版)
    """
    if min(cost1, cost2) == math.inf:
        return min(g_s1 + max(cost1, cost2), g_s2 + max(cost1, cost2))
    if abs(g_s1 - g_s2) >= max(cost1, cost2):
        return min(g_s1, g_s2) + min(cost1, cost2)
    f = g_s1 - g_s2
    y = min(max(f / max(cost1, cost2), 0.0), 1.0)
    return y * cost2 + (1 - y) * cost1 + math.hypot(y, 1 - y) * min(cost1, cost2)


def field_d_star(
    start: Point,
    goal: Point,
    cell_cost: Callable[[Point], float],
    neighbors_fn: Callable[[Point], list[Point]],
    heuristic: Callable[[Point, Point], float],
) -> dict[Point, float]:
    """ゴールから逆伝播させた g コストマップを返す(再計画は簡略化して省略)"""
    g: dict[Point, float] = {goal: 0.0}
    open_heap: list[tuple[float, Point]] = [(heuristic(goal, start), goal)]
    visited: set[Point] = set()

    while open_heap:
        _, node = heapq.heappop(open_heap)
        if node in visited:
            continue
        visited.add(node)

        for nbr in neighbors_fn(node):
            cost = cell_cost(nbr)
            candidates = [g[node] + cost]
            for other in neighbors_fn(node):
                if other != nbr and other in g:
                    candidates.append(interpolated_cost(g[node], g[other], cost, cell_cost(other)))
            new_g = min(candidates)
            if new_g < g.get(nbr, math.inf):
                g[nbr] = new_g
                heapq.heappush(open_heap, (new_g + heuristic(nbr, start), nbr))
    return g
```

```typescript
type Point = [number, number];

function interpolatedCost(
  gS1: number,
  gS2: number,
  cost1: number,
  cost2: number,
): number {
  const maxCost = Math.max(cost1, cost2);
  if (Math.min(cost1, cost2) === Infinity) {
    return Math.min(gS1 + maxCost, gS2 + maxCost);
  }
  if (Math.abs(gS1 - gS2) >= maxCost) {
    return Math.min(gS1, gS2) + Math.min(cost1, cost2);
  }
  const f = gS1 - gS2;
  const y = Math.min(Math.max(f / maxCost, 0), 1);
  return (
    y * cost2 + (1 - y) * cost1 + Math.hypot(y, 1 - y) * Math.min(cost1, cost2)
  );
}

function key(p: Point): string {
  return `${p[0]},${p[1]}`;
}

function fieldDStar(
  start: Point,
  goal: Point,
  cellCost: (p: Point) => number,
  neighborsFn: (p: Point) => Point[],
  heuristic: (a: Point, b: Point) => number,
): Map<string, number> {
  const g = new Map<string, number>([[key(goal), 0]]);
  const visited = new Set<string>();
  const open: [number, Point][] = [[heuristic(goal, start), goal]];

  while (open.length > 0) {
    open.sort((a, b) => a[0] - b[0]);
    const [, node] = open.shift()!;
    const nodeKey = key(node);
    if (visited.has(nodeKey)) continue;
    visited.add(nodeKey);

    for (const nbr of neighborsFn(node)) {
      const cost = cellCost(nbr);
      const candidates = [g.get(nodeKey)! + cost];
      for (const other of neighborsFn(node)) {
        const otherKey = key(other);
        if (key(other) !== key(nbr) && g.has(otherKey)) {
          candidates.push(
            interpolatedCost(
              g.get(nodeKey)!,
              g.get(otherKey)!,
              cost,
              cellCost(other),
            ),
          );
        }
      }
      const newG = Math.min(...candidates);
      const nbrKey = key(nbr);
      if (newG < (g.get(nbrKey) ?? Infinity)) {
        g.set(nbrKey, newG);
        open.push([newG + heuristic(nbr, start), nbr]);
      }
    }
  }
  return g;
}
```

```cpp
#include <algorithm>
#include <cmath>
#include <functional>
#include <limits>
#include <map>
#include <queue>
#include <set>
#include <utility>
#include <vector>

using Point = std::pair<int, int>;

// 隣接する2セル(コストcost1, cost2)の間の辺を、g値gS1, gS2を持つ2頂点との
// 組み合わせで通過するときの、単純化した補間コストを返す(Field D*のコア計算の簡略版)
double interpolatedCost(double gS1, double gS2, double cost1, double cost2) {
    const double inf = std::numeric_limits<double>::infinity();
    if (std::min(cost1, cost2) == inf)
        return std::min(gS1 + std::max(cost1, cost2), gS2 + std::max(cost1, cost2));
    if (std::abs(gS1 - gS2) >= std::max(cost1, cost2))
        return std::min(gS1, gS2) + std::min(cost1, cost2);
    double f = gS1 - gS2;
    double y = std::min(std::max(f / std::max(cost1, cost2), 0.0), 1.0);
    return y * cost2 + (1 - y) * cost1 + std::hypot(y, 1 - y) * std::min(cost1, cost2);
}

// ゴールから逆伝播させた g コストマップを返す(再計画は簡略化して省略)
std::map<Point, double> fieldDStar(
    Point start, Point goal,
    const std::function<double(Point)>& cellCost,
    const std::function<std::vector<Point>(Point)>& neighborsFn,
    const std::function<double(Point, Point)>& heuristic) {
    std::map<Point, double> g{{goal, 0.0}};
    using Item = std::pair<double, Point>;
    std::priority_queue<Item, std::vector<Item>, std::greater<Item>> open;
    open.push({heuristic(goal, start), goal});
    std::set<Point> visited;
    while (!open.empty()) {
        Point node = open.top().second;
        open.pop();
        if (visited.count(node)) continue;
        visited.insert(node);
        for (Point nbr : neighborsFn(node)) {
            double cost = cellCost(nbr);
            std::vector<double> candidates{g[node] + cost};
            for (Point other : neighborsFn(node)) {
                auto it = g.find(other);
                if (other != nbr && it != g.end())
                    candidates.push_back(
                        interpolatedCost(g[node], it->second, cost, cellCost(other)));
            }
            double newG = candidates[0];
            for (double c : candidates) if (c < newG) newG = c;
            auto found = g.find(nbr);
            if (found == g.end() || newG < found->second) {
                g[nbr] = newG;
                open.push({newG + heuristic(nbr, start), nbr});
            }
        }
    }
    return g;
}
```

```rust
use std::cmp::Ordering;
use std::collections::{BinaryHeap, HashMap, HashSet};

type Point = (i32, i32);

// 隣接する2セル(コストcost1, cost2)の間の辺を、g値g_s1, g_s2を持つ2頂点との
// 組み合わせで通過するときの、単純化した補間コストを返す(Field D*のコア計算の簡略版)
fn interpolated_cost(g_s1: f64, g_s2: f64, cost1: f64, cost2: f64) -> f64 {
    if cost1.min(cost2) == f64::INFINITY {
        return (g_s1 + cost1.max(cost2)).min(g_s2 + cost1.max(cost2));
    }
    if (g_s1 - g_s2).abs() >= cost1.max(cost2) {
        return g_s1.min(g_s2) + cost1.min(cost2);
    }
    let f = g_s1 - g_s2;
    let y = (f / cost1.max(cost2)).clamp(0.0, 1.0);
    y * cost2 + (1.0 - y) * cost1 + y.hypot(1.0 - y) * cost1.min(cost2)
}

#[derive(PartialEq)]
struct State { f: f64, point: Point }
impl Eq for State {}
impl Ord for State {
    fn cmp(&self, other: &Self) -> Ordering {
        // 最小ヒープにするため大小関係を反転させる(同点は座標の辞書式順序)
        other
            .f
            .partial_cmp(&self.f)
            .unwrap_or(Ordering::Equal)
            .then_with(|| other.point.cmp(&self.point))
    }
}
impl PartialOrd for State {
    fn partial_cmp(&self, other: &Self) -> Option<Ordering> {
        Some(self.cmp(other))
    }
}

// ゴールから逆伝播させた g コストマップを返す(再計画は簡略化して省略)
fn field_d_star(
    start: Point,
    goal: Point,
    cell_cost: &dyn Fn(Point) -> f64,
    neighbors_fn: &dyn Fn(Point) -> Vec<Point>,
    heuristic: &dyn Fn(Point, Point) -> f64,
) -> HashMap<Point, f64> {
    let mut g: HashMap<Point, f64> = HashMap::from([(goal, 0.0)]);
    let mut open = BinaryHeap::from([State { f: heuristic(goal, start), point: goal }]);
    let mut visited: HashSet<Point> = HashSet::new();
    while let Some(State { point: node, .. }) = open.pop() {
        if !visited.insert(node) {
            continue;
        }
        for nbr in neighbors_fn(node) {
            let cost = cell_cost(nbr);
            let mut candidates = vec![g[&node] + cost];
            for other in neighbors_fn(node) {
                if other != nbr {
                    if let Some(&g_other) = g.get(&other) {
                        candidates.push(interpolated_cost(g[&node], g_other, cost, cell_cost(other)));
                    }
                }
            }
            // Pythonのminと同じく、NaNが混ざると先頭寄りの値が残る形に合わせる
            let new_g = candidates[1..].iter().fold(candidates[0], |a, &b| if b < a { b } else { a });
            if new_g < *g.get(&nbr).unwrap_or(&f64::INFINITY) {
                g.insert(nbr, new_g);
                open.push(State { f: new_g + heuristic(nbr, start), point: nbr });
            }
        }
    }
    g
}
```

```csharp
using System;
using System.Collections.Generic;

// 隣接する2セル(コストcost1, cost2)の間の辺を、g値gS1, gS2を持つ2頂点との
// 組み合わせで通過するときの、単純化した補間コストを返す(Field D*のコア計算の簡略版)
static double InterpolatedCost(double gS1, double gS2, double cost1, double cost2)
{
    if (Math.Min(cost1, cost2) == double.PositiveInfinity)
        return Math.Min(gS1 + Math.Max(cost1, cost2), gS2 + Math.Max(cost1, cost2));
    if (Math.Abs(gS1 - gS2) >= Math.Max(cost1, cost2))
        return Math.Min(gS1, gS2) + Math.Min(cost1, cost2);
    double f = gS1 - gS2;
    double y = Math.Min(Math.Max(f / Math.Max(cost1, cost2), 0.0), 1.0);
    return y * cost2 + (1 - y) * cost1 + Math.Sqrt(y * y + (1 - y) * (1 - y)) * Math.Min(cost1, cost2);
}

// ゴールから逆伝播させた g コストマップを返す(再計画は簡略化して省略)
static Dictionary<(int, int), double> FieldDStar(
    (int, int) start, (int, int) goal,
    Func<(int, int), double> cellCost,
    Func<(int, int), List<(int, int)>> neighborsFn,
    Func<(int, int), (int, int), double> heuristic)
{
    var g = new Dictionary<(int, int), double> { [goal] = 0 };
    var open = new PriorityQueue<(int, int), (double, (int, int))>();
    open.Enqueue(goal, (heuristic(goal, start), goal));
    var visited = new HashSet<(int, int)>();
    while (open.Count > 0)
    {
        var node = open.Dequeue();
        if (visited.Contains(node)) continue;
        visited.Add(node);
        foreach (var nbr in neighborsFn(node))
        {
            double cost = cellCost(nbr);
            var candidates = new List<double> { g[node] + cost };
            foreach (var other in neighborsFn(node))
            {
                if (other != nbr && g.TryGetValue(other, out var gOther))
                    candidates.Add(InterpolatedCost(g[node], gOther, cost, cellCost(other)));
            }
            double newG = candidates[0];
            foreach (double c in candidates) if (c < newG) newG = c;
            if (!g.TryGetValue(nbr, out var cur) || newG < cur)
            {
                g[nbr] = newG;
                open.Enqueue(nbr, (newG + heuristic(nbr, start), nbr));
            }
        }
    }
    return g;
}
```
