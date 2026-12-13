---
name: 反復局所探索(ILS)
category: 最適化・確率的手法
subcategory: 局所探索
complexity: 1反復あたり 摂動 + 局所探索のコスト(反復回数は任意)
summary: 局所最適に達したら解を少しだけ崩し(摂動)、再び局所探索をかけて、改善していれば乗り換える。局所最適から抜け出すための、最も単純な枠組みのひとつ。
---

## 概要

[山登り法](/algorithms/hill-climbing)や、2-opt のような局所探索は、近傍に改善がなくなると止まる。そこが局所最適で、全体の最適とは限らない。ランダムな初期解から何度もやり直せば(多点スタート)いくらか良くなるが、毎回ゼロから探索するので、良い解の構造を何も引き継がない。

反復局所探索(Iterated Local Search、ILS)は、**局所最適の解を出発点に、解を少しだけ崩してからもう一度局所探索する**という発想である。良い局所最適の近くには、別の良い局所最適がある、という経験則(巨大な谷の構造)を利用する。崩し方(摂動)は、局所探索の近傍では戻せない程度に大きく、それでも元の解の骨格が残る程度に小さくする。1990年代から2000年前後にかけて、この考え方が「ILS」として整理され(Lourenço、Martin、Stützle ら)、巡回セールスマン問題やスケジューリングで強い結果を示した。

## 仕組み

1. 初期解 `s` を作り、局所探索をかけて局所最適 `s*` を得る
2. 次を終了条件まで繰り返す
   - **摂動**: `s*` に、局所探索の近傍では簡単に元に戻せない変更を加えて `s'` を作る
   - **局所探索**: `s'` に局所探索をかけて局所最適 `s*'` を得る
   - **受理判定**: `s*'` が `s*` より良ければ乗り換える(より緩い基準として、同等以上なら受理する、確率的に悪化も受理する、などがある)
3. 見つかった最良の解を返す

巡回セールスマン問題での定番の組み合わせは、局所探索が 2-opt や Or-opt、摂動が**ダブルブリッジ**(経路を4つの区間に切り、2つ目と3つ目を入れ替える。2-opt の1手では元に戻せない)。

## 特性・トレードオフ

- **構成が単純**: 既存の局所探索に「摂動」と「受理判定」を付けるだけで作れる。メタヒューリスティクスの入門として扱いやすい
- **摂動の強さが勝負**: 弱すぎると同じ局所最適に戻る。強すぎるとランダム再スタートに近づき、構造を引き継げない。問題と近傍に合わせた調整が要る
- **受理判定の選択**: 「改善のみ受理」は集中的(局所最適の近くに留まる)。「毎回受理」は多様性が高いがランダムウォークに近い。両者の間を取る(わずかな悪化も許す、一定回数改善がなければ再スタート)ことが多い
- **他手法との関係**: 焼きなまし法や[タブーサーチ](/algorithms/tabu-search)は「探索中に悪い方向へも動く」、ILSは「局所最適に達してから崩す」という違いがある。[変数近傍探索](/algorithms/variable-neighborhood-search)は、摂動を段階的に強める同系統の手法
- **使いどころ**: 巡回セールスマン問題、二次割当問題、ジョブショップ・スケジューリング、パッキング問題など、強力な局所探索が用意できる組合せ最適化

## 実装例

```python
import math
import random


def tour_length(tour, pts):
    return sum(math.dist(pts[tour[i]], pts[tour[(i + 1) % len(tour)]]) for i in range(len(tour)))


def two_opt(tour, pts):
    improved = True
    while improved:
        improved = False
        n = len(tour)
        for i in range(n - 1):
            for j in range(i + 2, n):
                if i == 0 and j == n - 1:
                    continue
                a, b = pts[tour[i]], pts[tour[i + 1]]
                c, d = pts[tour[j]], pts[tour[(j + 1) % n]]
                if math.dist(a, c) + math.dist(b, d) < math.dist(a, b) + math.dist(c, d) - 1e-12:
                    tour[i + 1:j + 1] = reversed(tour[i + 1:j + 1])
                    improved = True
    return tour


def double_bridge(tour, rng):
    n = len(tour)
    i, j, k = sorted(rng.sample(range(1, n), 3))
    return tour[:i] + tour[j:k] + tour[i:j] + tour[k:]


def iterated_local_search(pts, iterations=200, seed=0):
    rng = random.Random(seed)
    best = two_opt(list(range(len(pts))), pts)
    best_len = tour_length(best, pts)
    for _ in range(iterations):
        candidate = two_opt(double_bridge(best, rng), pts)
        length = tour_length(candidate, pts)
        if length < best_len:  # 改善のみ受理
            best, best_len = candidate, length
    return best, best_len


rng = random.Random(1)
points = [(rng.random() * 100, rng.random() * 100) for _ in range(30)]
start = two_opt(list(range(30)), points)
tour, length = iterated_local_search(points)
print(round(tour_length(start, points), 1), "->", round(length, 1))  # 2-opt だけ → ILS
```

```typescript
type P = [number, number];
const dist = (a: P, b: P): number => Math.hypot(a[0] - b[0], a[1] - b[1]);

function makeRng(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(1664525, s) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

const tourLength = (tour: number[], pts: P[]): number =>
  tour.reduce(
    (sum, v, i) => sum + dist(pts[v], pts[tour[(i + 1) % tour.length]]),
    0,
  );

function twoOpt(tour: number[], pts: P[]): number[] {
  const t = [...tour];
  const n = t.length;
  let improved = true;
  while (improved) {
    improved = false;
    for (let i = 0; i < n - 1; i++) {
      for (let j = i + 2; j < n; j++) {
        if (i === 0 && j === n - 1) continue;
        const a = pts[t[i]],
          b = pts[t[i + 1]],
          c = pts[t[j]],
          d = pts[t[(j + 1) % n]];
        if (dist(a, c) + dist(b, d) < dist(a, b) + dist(c, d) - 1e-12) {
          const reversed = t.slice(i + 1, j + 1).reverse();
          t.splice(i + 1, j - i, ...reversed);
          improved = true;
        }
      }
    }
  }
  return t;
}

function doubleBridge(tour: number[], rng: () => number): number[] {
  const n = tour.length;
  const cuts = new Set<number>();
  while (cuts.size < 3) cuts.add(1 + Math.floor(rng() * (n - 1)));
  const [i, j, k] = [...cuts].sort((a, b) => a - b);
  return [
    ...tour.slice(0, i),
    ...tour.slice(j, k),
    ...tour.slice(i, j),
    ...tour.slice(k),
  ];
}

function iteratedLocalSearch(
  pts: P[],
  iterations = 200,
  seed = 0,
): { tour: number[]; length: number } {
  const rng = makeRng(seed);
  let best = twoOpt(
    pts.map((_, i) => i),
    pts,
  );
  let bestLen = tourLength(best, pts);
  for (let it = 0; it < iterations; it++) {
    const candidate = twoOpt(doubleBridge(best, rng), pts);
    const len = tourLength(candidate, pts);
    if (len < bestLen) {
      best = candidate;
      bestLen = len;
    }
  }
  return { tour: best, length: bestLen };
}

const rng = makeRng(1);
const points: P[] = Array.from({ length: 30 }, () => [
  rng() * 100,
  rng() * 100,
]);
const start = twoOpt(
  points.map((_, i) => i),
  points,
);
const result = iteratedLocalSearch(points);
console.log(
  tourLength(start, points).toFixed(1),
  "->",
  result.length.toFixed(1),
);
```

```cpp
#include <algorithm>
#include <cmath>
#include <cstdint>
#include <set>
#include <utility>
#include <vector>

using Point = std::pair<double, double>;

// 固定シードの小さな乱数(線形合同法)で再現できるようにする
struct Rng {
    uint32_t state;
    explicit Rng(uint32_t seed) : state(seed) {}
    uint32_t nextU32() { return state = state * 1664525u + 1013904223u; }
    int randrange(int n) { return static_cast<int>(nextU32() % static_cast<uint32_t>(n)); }
};

static double dist(const Point& a, const Point& b) {
    return std::hypot(a.first - b.first, a.second - b.second);
}

double tour_length(const std::vector<int>& tour, const std::vector<Point>& pts) {
    double total = 0.0;
    int n = static_cast<int>(tour.size());
    for (int i = 0; i < n; i++) total += dist(pts[tour[i]], pts[tour[(i + 1) % n]]);
    return total;
}

std::vector<int> two_opt(std::vector<int> tour, const std::vector<Point>& pts) {
    int n = static_cast<int>(tour.size());
    bool improved = true;
    while (improved) {
        improved = false;
        for (int i = 0; i < n - 1; i++) {
            for (int j = i + 2; j < n; j++) {
                if (i == 0 && j == n - 1) continue;
                const Point& a = pts[tour[i]];
                const Point& b = pts[tour[i + 1]];
                const Point& c = pts[tour[j]];
                const Point& d = pts[tour[(j + 1) % n]];
                if (dist(a, c) + dist(b, d) < dist(a, b) + dist(c, d) - 1e-12) {
                    std::reverse(tour.begin() + i + 1, tour.begin() + j + 1);
                    improved = true;
                }
            }
        }
    }
    return tour;
}

// 摂動: 4つの区間に切り、真ん中の2区間を入れ替える(double bridge)
std::vector<int> double_bridge(const std::vector<int>& tour, Rng& rng) {
    int n = static_cast<int>(tour.size());
    std::set<int> cuts;
    while (cuts.size() < 3) cuts.insert(1 + rng.randrange(n - 1));
    auto it = cuts.begin();
    int i = *it++, j = *it++, k = *it;
    std::vector<int> result;
    result.insert(result.end(), tour.begin(), tour.begin() + i);
    result.insert(result.end(), tour.begin() + j, tour.begin() + k);
    result.insert(result.end(), tour.begin() + i, tour.begin() + j);
    result.insert(result.end(), tour.begin() + k, tour.end());
    return result;
}

std::pair<std::vector<int>, double> iterated_local_search(
    const std::vector<Point>& pts, int iterations = 200, uint32_t seed = 0) {
    Rng rng(seed);
    std::vector<int> best(pts.size());
    for (size_t i = 0; i < pts.size(); i++) best[i] = static_cast<int>(i);
    best = two_opt(best, pts);
    double best_len = tour_length(best, pts);
    for (int it = 0; it < iterations; it++) {
        auto candidate = two_opt(double_bridge(best, rng), pts);
        double length = tour_length(candidate, pts);
        if (length < best_len) {  // 改善のみ受理
            best = candidate;
            best_len = length;
        }
    }
    return {best, best_len};
}
```

```rust
use std::collections::BTreeSet;

type Point = (f64, f64);

// 固定シードの小さな乱数(線形合同法)で再現できるようにする
struct Rng {
    state: u32,
}

impl Rng {
    fn new(seed: u32) -> Self {
        Rng { state: seed }
    }
    fn next_u32(&mut self) -> u32 {
        self.state = self.state.wrapping_mul(1664525).wrapping_add(1013904223);
        self.state
    }
    fn randrange(&mut self, n: usize) -> usize {
        (self.next_u32() % n as u32) as usize
    }
}

fn dist(a: Point, b: Point) -> f64 {
    (a.0 - b.0).hypot(a.1 - b.1)
}

fn tour_length(tour: &[usize], pts: &[Point]) -> f64 {
    let n = tour.len();
    (0..n).map(|i| dist(pts[tour[i]], pts[tour[(i + 1) % n]])).sum()
}

fn two_opt(mut tour: Vec<usize>, pts: &[Point]) -> Vec<usize> {
    let n = tour.len();
    let mut improved = true;
    while improved {
        improved = false;
        for i in 0..n - 1 {
            for j in i + 2..n {
                if i == 0 && j == n - 1 {
                    continue;
                }
                let (a, b) = (pts[tour[i]], pts[tour[i + 1]]);
                let (c, d) = (pts[tour[j]], pts[tour[(j + 1) % n]]);
                if dist(a, c) + dist(b, d) < dist(a, b) + dist(c, d) - 1e-12 {
                    tour[i + 1..=j].reverse();
                    improved = true;
                }
            }
        }
    }
    tour
}

// 摂動: 4つの区間に切り、真ん中の2区間を入れ替える(double bridge)
fn double_bridge(tour: &[usize], rng: &mut Rng) -> Vec<usize> {
    let n = tour.len();
    let mut cuts = BTreeSet::new();
    while cuts.len() < 3 {
        cuts.insert(1 + rng.randrange(n - 1));
    }
    let cuts: Vec<usize> = cuts.into_iter().collect();
    let (i, j, k) = (cuts[0], cuts[1], cuts[2]);
    [&tour[..i], &tour[j..k], &tour[i..j], &tour[k..]].concat()
}

fn iterated_local_search(pts: &[Point], iterations: usize, seed: u32) -> (Vec<usize>, f64) {
    let mut rng = Rng::new(seed);
    let mut best = two_opt((0..pts.len()).collect(), pts);
    let mut best_len = tour_length(&best, pts);
    for _ in 0..iterations {
        let candidate = two_opt(double_bridge(&best, &mut rng), pts);
        let length = tour_length(&candidate, pts);
        if length < best_len {
            // 改善のみ受理
            best = candidate;
            best_len = length;
        }
    }
    (best, best_len)
}
```

```csharp
using System;
using System.Collections.Generic;

static class IteratedLocalSearch
{
    // 固定シードの小さな乱数(線形合同法)で再現できるようにする
    public class Rng
    {
        private uint _state;
        public Rng(uint seed) { _state = seed; }
        public uint NextU32() { return _state = _state * 1664525u + 1013904223u; }
        public int Randrange(int n) { return (int)(NextU32() % (uint)n); }
    }

    private static double Dist((double, double) a, (double, double) b)
    {
        double dx = a.Item1 - b.Item1, dy = a.Item2 - b.Item2;
        return Math.Sqrt(dx * dx + dy * dy);
    }

    public static double TourLength(List<int> tour, List<(double, double)> pts)
    {
        double total = 0.0;
        int n = tour.Count;
        for (int i = 0; i < n; i++) total += Dist(pts[tour[i]], pts[tour[(i + 1) % n]]);
        return total;
    }

    public static List<int> TwoOpt(List<int> tourIn, List<(double, double)> pts)
    {
        var tour = new List<int>(tourIn);
        int n = tour.Count;
        bool improved = true;
        while (improved)
        {
            improved = false;
            for (int i = 0; i < n - 1; i++)
            {
                for (int j = i + 2; j < n; j++)
                {
                    if (i == 0 && j == n - 1) continue;
                    var a = pts[tour[i]];
                    var b = pts[tour[i + 1]];
                    var c = pts[tour[j]];
                    var d = pts[tour[(j + 1) % n]];
                    if (Dist(a, c) + Dist(b, d) < Dist(a, b) + Dist(c, d) - 1e-12)
                    {
                        tour.Reverse(i + 1, j - i);
                        improved = true;
                    }
                }
            }
        }
        return tour;
    }

    // 摂動: 4つの区間に切り、真ん中の2区間を入れ替える(double bridge)
    public static List<int> DoubleBridge(List<int> tour, Rng rng)
    {
        int n = tour.Count;
        var cuts = new SortedSet<int>();
        while (cuts.Count < 3) cuts.Add(1 + rng.Randrange(n - 1));
        var c = new List<int>(cuts);
        var result = new List<int>();
        result.AddRange(tour.GetRange(0, c[0]));
        result.AddRange(tour.GetRange(c[1], c[2] - c[1]));
        result.AddRange(tour.GetRange(c[0], c[1] - c[0]));
        result.AddRange(tour.GetRange(c[2], n - c[2]));
        return result;
    }

    public static (List<int>, double) Search(
        List<(double, double)> pts, int iterations = 200, uint seed = 0)
    {
        var rng = new Rng(seed);
        var init = new List<int>();
        for (int i = 0; i < pts.Count; i++) init.Add(i);
        var best = TwoOpt(init, pts);
        double bestLen = TourLength(best, pts);
        for (int it = 0; it < iterations; it++)
        {
            var candidate = TwoOpt(DoubleBridge(best, rng), pts);
            double length = TourLength(candidate, pts);
            if (length < bestLen) // 改善のみ受理
            {
                best = candidate;
                bestLen = length;
            }
        }
        return (best, bestLen);
    }
}
```
