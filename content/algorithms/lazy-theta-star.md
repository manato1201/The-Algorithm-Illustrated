---
name: Lazy Theta*(レイジー・シータスター)
category: 探索
subcategory: グラフ・経路探索
complexity: O(E)(視線判定の回数がTheta*より少ない)
summary: Theta*の視線判定を「本当に必要になるまで」先延ばしにし、見通せなかった場合だけ後から補正することで、計算コストの重い視線判定の回数を大幅に減らした任意角度経路探索。
---

## 概要

Theta*は、ノードを更新するたびに親候補への視線判定(line-of-sight)を行うことで滑らかな経路を作るが、この視線判定はグリッド上の距離に比例したコストがかかり、探索全体のボトルネックになりやすい。2010年にAlex Nash、Sven Koenig、Craig Tovey が発表したLazy Theta*は、「**視線が通ると楽観的に仮定してまず探索を進め、実際に経路として確定した後で、通っていなければ修正する**」という遅延評価(lazy evaluation)の発想で、視線判定の回数を大きく削減する。名前の通り「怠惰(lazy)」に判定を先送りすることで、Theta*とほぼ同等の経路品質を、より少ない計算コストで実現する。

## 仕組み

1. 基本の骨格はTheta*と同じくA*ベースの探索
2. ノードnを展開する際、Theta*のように毎回視線判定をするのではなく、**「親の親(parent(p))から直接見えるはず」と仮定して、視線判定なしでgコストとfコストを計算し、オープンリストに追加する**
3. このノードが実際にオープンリストから取り出されて展開される段階になって初めて、親parent(p)への視線判定を1回だけ行う
4. 視線が実際に通っていれば、その仮定は正しかったのでそのまま処理を続ける
5. **視線が通っていなかった場合**、そのノードの親を「実際に視線が通っている隣接ノードの中でgコストが最小のもの」に付け替えて再計算する(修正コスト)
6. ゴールに到達するまで2〜5を繰り返す

多くのノードは最終的な経路に採用されずに捨てられるため、「後で使われるかどうかも分からないノード全てに事前の視線判定をする」Theta*の無駄を、「実際に使われることが確定したノードだけ判定する」ことで省く点が本質的な改善である。

## 特性・トレードオフ

- **計算量**: Theta*と漸近的な最悪計算量のオーダーは同じだが、**視線判定の実行回数が大幅に少なくなる**ため、実測での実行速度はTheta*より優れることが多い。特に開けた(障害物が少ない)マップほど効果が大きい
- **経路品質はTheta*とほぼ同等**: 楽観的な仮定が誤っていた場合は事後的に補正されるため、最終的に出力される経路の滑らかさ・長さはTheta*とほとんど変わらない
- **視線判定が重いほど効果的**: 視線判定のコストが安い(グリッドが小さい、障害物が単純)場合はTheta*との差は縮まるが、3D空間や複雑な障害物形状など視線判定が高コストな環境ほどLazy Theta*の優位性が際立つ
- **実装の複雑さはTheta*とほぼ同等**: 視線判定を先送りするロジックを追加するだけで、全体のアルゴリズム構造はTheta*から大きく変わらない
- **使いどころ**: 大規模な3D環境でのロボット・ドローンの経路計画、視線判定コストが高いリアルタイムゲームのナビゲーションメッシュ上での移動、計算資源が限られる組み込みナビゲーションシステム

## 実装例

```python
import heapq
import math
from typing import Callable

Point = tuple[int, int]


def line_of_sight(a: Point, b: Point, blocked: Callable[[Point], bool]) -> bool:
    x0, y0 = a
    x1, y1 = b
    dx, dy = abs(x1 - x0), abs(y1 - y0)
    sx = 1 if x1 > x0 else -1
    sy = 1 if y1 > y0 else -1
    err = dx - dy
    x, y = x0, y0
    while (x, y) != (x1, y1):
        if blocked((x, y)):
            return False
        e2 = 2 * err
        if e2 > -dy:
            err -= dy
            x += sx
        if e2 < dx:
            err += dx
            y += sy
    return not blocked((x1, y1))


def heuristic(a: Point, b: Point) -> float:
    return math.hypot(a[0] - b[0], a[1] - b[1])


def lazy_theta_star(
    start: Point, goal: Point, neighbors_fn: Callable[[Point], list[Point]], blocked: Callable[[Point], bool]
) -> list[Point] | None:
    g_score: dict[Point, float] = {start: 0.0}
    parent: dict[Point, Point] = {start: start}
    open_heap: list[tuple[float, Point]] = [(heuristic(start, goal), start)]
    closed: set[Point] = set()

    def update_vertex(current: Point, nbr: Point) -> None:
        # 楽観的に「親の親から見えるはず」と仮定して先にコストを計算する
        p = parent[current]
        old_g = g_score[nbr]
        candidate_g = g_score[p] + heuristic(p, nbr)
        if candidate_g < old_g:
            g_score[nbr] = candidate_g
            parent[nbr] = p
            heapq.heappush(open_heap, (candidate_g + heuristic(nbr, goal), nbr))

    while open_heap:
        _, current = heapq.heappop(open_heap)
        if current in closed:
            continue

        # 展開の直前になって初めて、仮定した視線が本当に通っているか確認する
        p = parent[current]
        if p != current and not line_of_sight(p, current, blocked):
            best_g = math.inf
            best_parent = None
            for nbr in neighbors_fn(current):
                if nbr in closed and (best_parent is None or g_score.get(nbr, math.inf) + heuristic(nbr, current) < best_g):
                    best_g = g_score.get(nbr, math.inf) + heuristic(nbr, current)
                    best_parent = nbr
            if best_parent is not None:
                parent[current] = best_parent
                g_score[current] = best_g

        if current == goal:
            path = [current]
            while parent[current] != current:
                current = parent[current]
                path.append(current)
            return path[::-1]
        closed.add(current)

        for nbr in neighbors_fn(current):
            if blocked(nbr) or nbr in closed:
                continue
            if nbr not in g_score:
                g_score[nbr] = math.inf
                parent[nbr] = current
            update_vertex(current, nbr)
    return None
```

```typescript
type Point = [number, number];

function lineOfSight(
  a: Point,
  b: Point,
  blocked: (p: Point) => boolean,
): boolean {
  let [x0, y0] = a;
  const [x1, y1] = b;
  const dx = Math.abs(x1 - x0);
  const dy = Math.abs(y1 - y0);
  const sx = x1 > x0 ? 1 : -1;
  const sy = y1 > y0 ? 1 : -1;
  let err = dx - dy;

  while (x0 !== x1 || y0 !== y1) {
    if (blocked([x0, y0])) return false;
    const e2 = 2 * err;
    if (e2 > -dy) {
      err -= dy;
      x0 += sx;
    }
    if (e2 < dx) {
      err += dx;
      y0 += sy;
    }
  }
  return !blocked([x1, y1]);
}

function heuristic(a: Point, b: Point): number {
  return Math.hypot(a[0] - b[0], a[1] - b[1]);
}

function key(p: Point): string {
  return `${p[0]},${p[1]}`;
}

function lazyThetaStar(
  start: Point,
  goal: Point,
  neighborsFn: (p: Point) => Point[],
  blocked: (p: Point) => boolean,
): Point[] | null {
  const gScore = new Map<string, number>([[key(start), 0]]);
  const parent = new Map<string, Point>([[key(start), start]]);
  const closed = new Set<string>();
  const open: [number, Point][] = [[heuristic(start, goal), start]];

  const popMin = (): Point | undefined => {
    if (open.length === 0) return undefined;
    open.sort((a, b) => a[0] - b[0]);
    return open.shift()![1];
  };

  while (open.length > 0) {
    const current = popMin()!;
    const ck = key(current);
    if (closed.has(ck)) continue;

    // 展開直前に、仮定していた視線が本当に通っているか確認する
    const p = parent.get(ck)!;
    if (key(p) !== ck && !lineOfSight(p, current, blocked)) {
      let bestG = Infinity;
      let bestParent: Point | null = null;
      for (const nbr of neighborsFn(current)) {
        const nk = key(nbr);
        if (closed.has(nk)) {
          const cand = (gScore.get(nk) ?? Infinity) + heuristic(nbr, current);
          if (cand < bestG) {
            bestG = cand;
            bestParent = nbr;
          }
        }
      }
      if (bestParent) {
        parent.set(ck, bestParent);
        gScore.set(ck, bestG);
      }
    }

    if (current[0] === goal[0] && current[1] === goal[1]) {
      const path: Point[] = [current];
      let cur = current;
      while (key(parent.get(key(cur))!) !== key(cur)) {
        cur = parent.get(key(cur))!;
        path.push(cur);
      }
      return path.reverse();
    }
    closed.add(ck);

    for (const nbr of neighborsFn(current)) {
      const nk = key(nbr);
      if (blocked(nbr) || closed.has(nk)) continue;
      if (!gScore.has(nk)) {
        gScore.set(nk, Infinity);
        parent.set(nk, current);
      }
      const pp = parent.get(ck)!;
      const candidateG = gScore.get(key(pp))! + heuristic(pp, nbr);
      if (candidateG < gScore.get(nk)!) {
        gScore.set(nk, candidateG);
        parent.set(nk, pp);
        open.push([candidateG + heuristic(nbr, goal), nbr]);
      }
    }
  }
  return null;
}
```

```cpp
#include <cmath>
#include <functional>
#include <limits>
#include <map>
#include <optional>
#include <queue>
#include <set>
#include <utility>
#include <vector>

using Point = std::pair<int, int>;

bool lineOfSight(Point a, Point b, const std::function<bool(Point)>& blocked) {
    auto [x0, y0] = a;
    auto [x1, y1] = b;
    int dx = std::abs(x1 - x0), dy = std::abs(y1 - y0);
    int sx = x1 > x0 ? 1 : -1, sy = y1 > y0 ? 1 : -1;
    int err = dx - dy, x = x0, y = y0;
    while (x != x1 || y != y1) {
        if (blocked({x, y})) return false;
        int e2 = 2 * err;
        if (e2 > -dy) { err -= dy; x += sx; }
        if (e2 < dx) { err += dx; y += sy; }
    }
    return !blocked({x1, y1});
}

double heuristic(Point a, Point b) {
    return std::hypot(a.first - b.first, a.second - b.second);
}

std::optional<std::vector<Point>> lazyThetaStar(
    Point start, Point goal,
    const std::function<std::vector<Point>(Point)>& neighborsFn,
    const std::function<bool(Point)>& blocked) {
    const double inf = std::numeric_limits<double>::infinity();
    std::map<Point, double> gScore{{start, 0.0}};
    std::map<Point, Point> parent{{start, start}};
    using Entry = std::pair<double, Point>;  // 同点は座標順(Python版と同じ)
    std::priority_queue<Entry, std::vector<Entry>, std::greater<Entry>> open;
    open.push({heuristic(start, goal), start});
    std::set<Point> closed;

    while (!open.empty()) {
        Point current = open.top().second;
        open.pop();
        if (closed.count(current)) continue;

        // 展開の直前になって初めて、仮定した視線が本当に通っているか確認する
        Point p = parent[current];
        if (p != current && !lineOfSight(p, current, blocked)) {
            double bestG = inf;
            std::optional<Point> bestParent;
            for (Point nbr : neighborsFn(current)) {
                if (!closed.count(nbr)) continue;
                double cand = (gScore.count(nbr) ? gScore[nbr] : inf) + heuristic(nbr, current);
                if (bestParent == std::nullopt || cand < bestG) {
                    bestG = cand;
                    bestParent = nbr;
                }
            }
            if (bestParent) {
                parent[current] = *bestParent;
                gScore[current] = bestG;
            }
        }

        if (current == goal) {
            std::vector<Point> path{current};
            while (parent[current] != current) {
                current = parent[current];
                path.push_back(current);
            }
            return std::vector<Point>(path.rbegin(), path.rend());
        }
        closed.insert(current);

        for (Point nbr : neighborsFn(current)) {
            if (blocked(nbr) || closed.count(nbr)) continue;
            if (!gScore.count(nbr)) {
                gScore[nbr] = inf;
                parent[nbr] = current;
            }
            // 楽観的に「親の親から見えるはず」と仮定して先にコストを計算する
            Point pp = parent[current];
            double candidateG = gScore[pp] + heuristic(pp, nbr);
            if (candidateG < gScore[nbr]) {
                gScore[nbr] = candidateG;
                parent[nbr] = pp;
                open.push({candidateG + heuristic(nbr, goal), nbr});
            }
        }
    }
    return std::nullopt;
}
```

```rust
use std::cmp::Ordering;
use std::collections::{BinaryHeap, HashMap, HashSet};

type Point = (i32, i32);

fn line_of_sight(a: Point, b: Point, blocked: &dyn Fn(Point) -> bool) -> bool {
    let (x0, y0) = a;
    let (x1, y1) = b;
    let dx = (x1 - x0).abs();
    let dy = (y1 - y0).abs();
    let sx = if x1 > x0 { 1 } else { -1 };
    let sy = if y1 > y0 { 1 } else { -1 };
    let mut err = dx - dy;
    let (mut x, mut y) = (x0, y0);
    while (x, y) != (x1, y1) {
        if blocked((x, y)) {
            return false;
        }
        let e2 = 2 * err;
        if e2 > -dy {
            err -= dy;
            x += sx;
        }
        if e2 < dx {
            err += dx;
            y += sy;
        }
    }
    !blocked((x1, y1))
}

fn heuristic(a: Point, b: Point) -> f64 {
    ((a.0 - b.0) as f64).hypot((a.1 - b.1) as f64)
}

// 最小ヒープにするため大小関係を反転させる(同点は座標順、Python版と同じ)
#[derive(PartialEq)]
struct Entry {
    f: f64,
    point: Point,
}
impl Eq for Entry {}
impl Ord for Entry {
    fn cmp(&self, other: &Self) -> Ordering {
        other.f.partial_cmp(&self.f).unwrap_or(Ordering::Equal)
            .then_with(|| other.point.cmp(&self.point))
    }
}
impl PartialOrd for Entry {
    fn partial_cmp(&self, other: &Self) -> Option<Ordering> {
        Some(self.cmp(other))
    }
}

fn lazy_theta_star(
    start: Point,
    goal: Point,
    neighbors_fn: &dyn Fn(Point) -> Vec<Point>,
    blocked: &dyn Fn(Point) -> bool,
) -> Option<Vec<Point>> {
    let mut g_score: HashMap<Point, f64> = HashMap::from([(start, 0.0)]);
    let mut parent: HashMap<Point, Point> = HashMap::from([(start, start)]);
    let mut open = BinaryHeap::from([Entry { f: heuristic(start, goal), point: start }]);
    let mut closed: HashSet<Point> = HashSet::new();

    while let Some(Entry { point: current, .. }) = open.pop() {
        if closed.contains(&current) {
            continue;
        }
        // 展開の直前になって初めて、仮定した視線が本当に通っているか確認する
        let p = parent[&current];
        if p != current && !line_of_sight(p, current, blocked) {
            let mut best_g = f64::INFINITY;
            let mut best_parent: Option<Point> = None;
            for nbr in neighbors_fn(current) {
                if !closed.contains(&nbr) {
                    continue;
                }
                let cand = g_score.get(&nbr).copied().unwrap_or(f64::INFINITY) + heuristic(nbr, current);
                if best_parent.is_none() || cand < best_g {
                    best_g = cand;
                    best_parent = Some(nbr);
                }
            }
            if let Some(bp) = best_parent {
                parent.insert(current, bp);
                g_score.insert(current, best_g);
            }
        }
        if current == goal {
            let mut path = vec![current];
            let mut cur = current;
            while parent[&cur] != cur {
                cur = parent[&cur];
                path.push(cur);
            }
            path.reverse();
            return Some(path);
        }
        closed.insert(current);

        for nbr in neighbors_fn(current) {
            if blocked(nbr) || closed.contains(&nbr) {
                continue;
            }
            g_score.entry(nbr).or_insert(f64::INFINITY);
            parent.entry(nbr).or_insert(current);
            // 楽観的に「親の親から見えるはず」と仮定して先にコストを計算する
            let pp = parent[&current];
            let candidate_g = g_score[&pp] + heuristic(pp, nbr);
            if candidate_g < g_score[&nbr] {
                g_score.insert(nbr, candidate_g);
                parent.insert(nbr, pp);
                open.push(Entry { f: candidate_g + heuristic(nbr, goal), point: nbr });
            }
        }
    }
    None
}
```

```csharp
using System;
using System.Collections.Generic;
using Point = (int x, int y);

static bool LineOfSight(Point a, Point b, Func<Point, bool> blocked)
{
    int dx = Math.Abs(b.x - a.x), dy = Math.Abs(b.y - a.y);
    int sx = b.x > a.x ? 1 : -1, sy = b.y > a.y ? 1 : -1;
    int err = dx - dy, x = a.x, y = a.y;
    while (x != b.x || y != b.y)
    {
        if (blocked((x, y))) return false;
        int e2 = 2 * err;
        if (e2 > -dy) { err -= dy; x += sx; }
        if (e2 < dx) { err += dx; y += sy; }
    }
    return !blocked(b);
}

static double Heuristic(Point a, Point b)
    => Math.Sqrt(Math.Pow(a.x - b.x, 2) + Math.Pow(a.y - b.y, 2));

static List<Point>? LazyThetaStar(
    Point start, Point goal,
    Func<Point, List<Point>> neighborsFn, Func<Point, bool> blocked)
{
    var gScore = new Dictionary<Point, double> { [start] = 0.0 };
    var parent = new Dictionary<Point, Point> { [start] = start };
    var closed = new HashSet<Point>();
    // 優先度に座標も含め、同点は座標順にする(Python版と同じ)
    var open = new PriorityQueue<Point, (double f, int x, int y)>();
    open.Enqueue(start, (Heuristic(start, goal), start.x, start.y));

    while (open.Count > 0)
    {
        Point current = open.Dequeue();
        if (closed.Contains(current)) continue;

        // 展開の直前になって初めて、仮定した視線が本当に通っているか確認する
        Point p = parent[current];
        if (p != current && !LineOfSight(p, current, blocked))
        {
            double bestG = double.PositiveInfinity;
            Point? bestParent = null;
            foreach (Point nbr in neighborsFn(current))
            {
                if (!closed.Contains(nbr)) continue;
                double cand = (gScore.TryGetValue(nbr, out var gv) ? gv : double.PositiveInfinity)
                              + Heuristic(nbr, current);
                if (bestParent == null || cand < bestG)
                {
                    bestG = cand;
                    bestParent = nbr;
                }
            }
            if (bestParent != null)
            {
                parent[current] = bestParent.Value;
                gScore[current] = bestG;
            }
        }

        if (current == goal)
        {
            var path = new List<Point> { current };
            while (parent[current] != current)
            {
                current = parent[current];
                path.Add(current);
            }
            path.Reverse();
            return path;
        }
        closed.Add(current);

        foreach (Point nbr in neighborsFn(current))
        {
            if (blocked(nbr) || closed.Contains(nbr)) continue;
            if (!gScore.ContainsKey(nbr))
            {
                gScore[nbr] = double.PositiveInfinity;
                parent[nbr] = current;
            }
            // 楽観的に「親の親から見えるはず」と仮定して先にコストを計算する
            Point pp = parent[current];
            double candidateG = gScore[pp] + Heuristic(pp, nbr);
            if (candidateG < gScore[nbr])
            {
                gScore[nbr] = candidateG;
                parent[nbr] = pp;
                open.Enqueue(nbr, (candidateG + Heuristic(nbr, goal), nbr.x, nbr.y));
            }
        }
    }
    return null;
}
```
