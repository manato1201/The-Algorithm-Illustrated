---
name: ポアソンディスクサンプリング (Poisson Disk Sampling)
category: ゲーム
subcategory: 手続き型コンテンツ生成
complexity: O(n)(nは生成する点数、空間分割グリッド利用時)
summary: 「互いに最小距離以上離れている」点群をランダムかつ均質に生成する、木や草の自動配置に使われるサンプリング手法。
---

## 概要

森の木や草原の草を単純な一様乱数で配置すると、確率的に点が偏って密集する場所と何もない場所が不自然に混在してしまう。一方、格子状に等間隔で配置すると今度は機械的な規則性が目立ってしまい自然さが失われる。ポアソンディスクサンプリングは、この2つの欠点を避けるため「どの2点間の距離も指定した最小距離`r`以上離れている」という制約を満たしながら空間をできるだけ均一かつランダムに埋め尽くす点群を生成する手法である。Robert Bridsonが2007年に発表した「高速ポアソンディスクサンプリング」アルゴリズムはO(n)時間で実用的にこれを実現し、木・草・岩などの自然物の自動配置や、スターフィールドの星の分布、テクスチャのブルーノイズディザリングなど、幅広い用途で使われている。

## 仕組み(Bridsonのアルゴリズム)

1. 空間を一辺`r/√2`のセルからなる背景グリッドに分割する(このセルサイズなら各セルに最大1点しか入らないことが保証される)
2. 最初の点をランダムに1つ選び、「アクティブリスト」に加えるとともにグリッドに登録する
3. アクティブリストからランダムに1点を選び、その点を中心とする半径`r`〜`2r`の環状領域に候補点を`k`個(通常30個程度)ランダムに生成する
4. 各候補点について、背景グリッドを使って近傍セルだけを調べ、既存のどの点とも距離`r`以上離れているかを検証する。条件を満たす候補が見つかればそれを新しい点として採用し、アクティブリストとグリッドに追加する
5. 選んだアクティブ点から`k`回試して有効な候補が1つも見つからなければ、その点をアクティブリストから除外する(もう新しい点の起点として使えないと判断する)
6. アクティブリストが空になるまで3〜5を繰り返す。これにより空間が最小距離制約を満たしたまま均一に点で埋め尽くされる

## 特性・トレードオフ

- **計算量**: 背景グリッドによる近傍検索の効果で、点の総数`n`に対して期待`O(n)`時間で生成できる(Bridsonのアルゴリズムの主な貢献)
- **均一性とランダム性の両立**: 単純な乱数配置(クラスタが生じる)と格子配置(規則的すぎる)の中間的な性質を持ち、自然物の分布として最も「それらしく」見える
- **最小距離の調整可能性**: `r`を場所ごとに変えることで密度分布を制御でき、密林と疎林が入り混じった地形など、より複雑な自然さの表現にも応用できる
- **使いどころ**: 木・草・岩・群衆キャラクターなど自然物やモブの自動配置、ブルーノイズテクスチャの生成、モンテカルロレンダリングでのサンプリング点分布の改善など

## 実装例

Bridsonのアルゴリズムを2次元平面上に実装する。背景グリッドで近傍点のみを効率的に検証する点が要点。

```python
import math
import random


def poisson_disk_sampling(
    width: float, height: float, min_dist: float, k: int = 30
) -> list[tuple[float, float]]:
    cell_size = min_dist / math.sqrt(2)
    grid_w = int(width / cell_size) + 1
    grid_h = int(height / cell_size) + 1
    grid: list[list[tuple[float, float] | None]] = [[None] * grid_h for _ in range(grid_w)]

    def grid_coords(p: tuple[float, float]) -> tuple[int, int]:
        return int(p[0] / cell_size), int(p[1] / cell_size)

    def is_valid(p: tuple[float, float]) -> bool:
        if not (0 <= p[0] < width and 0 <= p[1] < height):
            return False
        gx, gy = grid_coords(p)
        for nx in range(max(gx - 2, 0), min(gx + 3, grid_w)):
            for ny in range(max(gy - 2, 0), min(gy + 3, grid_h)):
                neighbor = grid[nx][ny]
                if neighbor is not None:
                    if math.hypot(p[0] - neighbor[0], p[1] - neighbor[1]) < min_dist:
                        return False
        return True

    first = (random.uniform(0, width), random.uniform(0, height))
    points = [first]
    active = [first]
    gx, gy = grid_coords(first)
    grid[gx][gy] = first

    while active:
        idx = random.randrange(len(active))
        origin = active[idx]
        found = False

        for _ in range(k):
            angle = random.uniform(0, 2 * math.pi)
            radius = random.uniform(min_dist, 2 * min_dist)
            candidate = (origin[0] + radius * math.cos(angle), origin[1] + radius * math.sin(angle))
            if is_valid(candidate):
                points.append(candidate)
                active.append(candidate)
                cx, cy = grid_coords(candidate)
                grid[cx][cy] = candidate
                found = True
                break

        if not found:
            active.pop(idx)  # このアクティブ点からはもう有効な候補が見つからない

    return points
```

```typescript
function poissonDiskSampling(
  width: number,
  height: number,
  minDist: number,
  k = 30,
): Array<[number, number]> {
  const cellSize = minDist / Math.SQRT2;
  const gridW = Math.floor(width / cellSize) + 1;
  const gridH = Math.floor(height / cellSize) + 1;
  const grid: Array<Array<[number, number] | null>> = Array.from(
    { length: gridW },
    () => new Array(gridH).fill(null),
  );

  const gridCoords = (p: [number, number]): [number, number] => [
    Math.floor(p[0] / cellSize),
    Math.floor(p[1] / cellSize),
  ];

  const isValid = (p: [number, number]): boolean => {
    if (!(p[0] >= 0 && p[0] < width && p[1] >= 0 && p[1] < height))
      return false;
    const [gx, gy] = gridCoords(p);
    for (let nx = Math.max(gx - 2, 0); nx < Math.min(gx + 3, gridW); nx++) {
      for (let ny = Math.max(gy - 2, 0); ny < Math.min(gy + 3, gridH); ny++) {
        const neighbor = grid[nx][ny];
        if (
          neighbor &&
          Math.hypot(p[0] - neighbor[0], p[1] - neighbor[1]) < minDist
        )
          return false;
      }
    }
    return true;
  };

  const first: [number, number] = [
    Math.random() * width,
    Math.random() * height,
  ];
  const points: Array<[number, number]> = [first];
  const active: Array<[number, number]> = [first];
  const [fx, fy] = gridCoords(first);
  grid[fx][fy] = first;

  while (active.length > 0) {
    const idx = Math.floor(Math.random() * active.length);
    const origin = active[idx];
    let found = false;

    for (let i = 0; i < k; i++) {
      const angle = Math.random() * 2 * Math.PI;
      const radius = minDist + Math.random() * minDist;
      const candidate: [number, number] = [
        origin[0] + radius * Math.cos(angle),
        origin[1] + radius * Math.sin(angle),
      ];
      if (isValid(candidate)) {
        points.push(candidate);
        active.push(candidate);
        const [cx, cy] = gridCoords(candidate);
        grid[cx][cy] = candidate;
        found = true;
        break;
      }
    }

    if (!found) active.splice(idx, 1); // このアクティブ点からはもう有効な候補が見つからない
  }

  return points;
}
```

```cpp
#include <algorithm>
#include <cmath>
#include <cstdint>
#include <optional>
#include <utility>
#include <vector>

// 固定シードの小さな自前乱数(再現できるようにする)
struct Rng {
    uint64_t state;
    explicit Rng(uint64_t seed) : state(seed ? seed : 88172645463325252ULL) {}
    uint64_t next() {  // xorshift64
        state ^= state << 13;
        state ^= state >> 7;
        state ^= state << 17;
        return state;
    }
    double random() { return (next() >> 11) * (1.0 / 9007199254740992.0); }
};

// Bridsonのアルゴリズム。背景グリッドで近傍点のみを効率的に検証する
std::vector<std::pair<double, double>> poissonDiskSampling(double width, double height,
                                                           double minDist, int k = 30,
                                                           uint64_t seed = 1) {
    using Point = std::pair<double, double>;
    Rng rng(seed);
    double cellSize = minDist / std::sqrt(2.0);
    int gridW = static_cast<int>(width / cellSize) + 1;
    int gridH = static_cast<int>(height / cellSize) + 1;
    std::vector<std::vector<std::optional<Point>>> grid(
        gridW, std::vector<std::optional<Point>>(gridH));

    auto gridCoords = [&](const Point& p) {
        return std::pair<int, int>{static_cast<int>(p.first / cellSize),
                                   static_cast<int>(p.second / cellSize)};
    };
    auto isValid = [&](const Point& p) {
        if (!(0 <= p.first && p.first < width && 0 <= p.second && p.second < height))
            return false;
        auto [gx, gy] = gridCoords(p);
        for (int nx = std::max(gx - 2, 0); nx < std::min(gx + 3, gridW); ++nx) {
            for (int ny = std::max(gy - 2, 0); ny < std::min(gy + 3, gridH); ++ny) {
                if (grid[nx][ny]) {
                    const Point& neighbor = *grid[nx][ny];
                    if (std::hypot(p.first - neighbor.first, p.second - neighbor.second) <
                        minDist)
                        return false;
                }
            }
        }
        return true;
    };

    Point first{rng.random() * width, rng.random() * height};
    std::vector<Point> points{first};
    std::vector<Point> active{first};
    auto [fx, fy] = gridCoords(first);
    grid[fx][fy] = first;

    const double pi = std::acos(-1.0);
    while (!active.empty()) {
        size_t idx = static_cast<size_t>(rng.next() % active.size());
        Point origin = active[idx];
        bool found = false;

        for (int i = 0; i < k; ++i) {
            double angle = rng.random() * 2 * pi;
            double radius = minDist + rng.random() * minDist;
            Point candidate{origin.first + radius * std::cos(angle),
                            origin.second + radius * std::sin(angle)};
            if (isValid(candidate)) {
                points.push_back(candidate);
                active.push_back(candidate);
                auto [cx, cy] = gridCoords(candidate);
                grid[cx][cy] = candidate;
                found = true;
                break;
            }
        }
        if (!found) active.erase(active.begin() + idx);  // もう有効な候補が見つからない
    }
    return points;
}
```

```rust
// 固定シードの小さな自前乱数(再現できるようにする)
struct Rng(u64);

impl Rng {
    fn next(&mut self) -> u64 {
        // xorshift64
        let mut x = if self.0 == 0 { 88172645463325252 } else { self.0 };
        x ^= x << 13;
        x ^= x >> 7;
        x ^= x << 17;
        self.0 = x;
        x
    }
    fn random(&mut self) -> f64 {
        (self.next() >> 11) as f64 * (1.0 / 9007199254740992.0)
    }
}

// Bridsonのアルゴリズム。背景グリッドで近傍点のみを効率的に検証する
fn poisson_disk_sampling(
    width: f64,
    height: f64,
    min_dist: f64,
    k: usize,
    seed: u64,
) -> Vec<(f64, f64)> {
    let mut rng = Rng(seed);
    let cell_size = min_dist / std::f64::consts::SQRT_2;
    let grid_w = (width / cell_size) as usize + 1;
    let grid_h = (height / cell_size) as usize + 1;
    let mut grid: Vec<Vec<Option<(f64, f64)>>> = vec![vec![None; grid_h]; grid_w];

    let grid_coords = |p: (f64, f64)| ((p.0 / cell_size) as usize, (p.1 / cell_size) as usize);
    let is_valid = |p: (f64, f64), grid: &Vec<Vec<Option<(f64, f64)>>>| {
        if !(0.0 <= p.0 && p.0 < width && 0.0 <= p.1 && p.1 < height) {
            return false;
        }
        let (gx, gy) = grid_coords(p);
        for nx in gx.saturating_sub(2)..(gx + 3).min(grid_w) {
            for ny in gy.saturating_sub(2)..(gy + 3).min(grid_h) {
                if let Some(neighbor) = grid[nx][ny] {
                    if (p.0 - neighbor.0).hypot(p.1 - neighbor.1) < min_dist {
                        return false;
                    }
                }
            }
        }
        true
    };

    let first = (rng.random() * width, rng.random() * height);
    let mut points = vec![first];
    let mut active = vec![first];
    let (fx, fy) = grid_coords(first);
    grid[fx][fy] = Some(first);

    while !active.is_empty() {
        let idx = (rng.next() % active.len() as u64) as usize;
        let origin = active[idx];
        let mut found = false;

        for _ in 0..k {
            let angle = rng.random() * 2.0 * std::f64::consts::PI;
            let radius = min_dist + rng.random() * min_dist;
            let candidate = (
                origin.0 + radius * angle.cos(),
                origin.1 + radius * angle.sin(),
            );
            if is_valid(candidate, &grid) {
                points.push(candidate);
                active.push(candidate);
                let (cx, cy) = grid_coords(candidate);
                grid[cx][cy] = Some(candidate);
                found = true;
                break;
            }
        }
        if !found {
            active.remove(idx); // このアクティブ点からはもう有効な候補が見つからない
        }
    }
    points
}
```

```csharp
using System;
using System.Collections.Generic;

// 固定シードの小さな自前乱数(再現できるようにする)
class Rng
{
    private ulong state;
    public Rng(ulong seed) { state = seed != 0 ? seed : 88172645463325252UL; }
    public ulong Next()
    {
        // xorshift64
        state ^= state << 13;
        state ^= state >> 7;
        state ^= state << 17;
        return state;
    }
    public double Random() => (Next() >> 11) * (1.0 / 9007199254740992.0);
}

static class PoissonDiskSampling
{
    // Bridsonのアルゴリズム。背景グリッドで近傍点のみを効率的に検証する
    public static List<(double, double)> Generate(
        double width, double height, double minDist, int k = 30, ulong seed = 1)
    {
        var rng = new Rng(seed);
        double cellSize = minDist / Math.Sqrt(2);
        int gridW = (int)(width / cellSize) + 1;
        int gridH = (int)(height / cellSize) + 1;
        var grid = new (double, double)?[gridW, gridH];

        (int, int) GridCoords((double, double) p) =>
            ((int)(p.Item1 / cellSize), (int)(p.Item2 / cellSize));

        bool IsValid((double, double) p)
        {
            if (!(0 <= p.Item1 && p.Item1 < width && 0 <= p.Item2 && p.Item2 < height))
                return false;
            var (gx, gy) = GridCoords(p);
            for (int nx = Math.Max(gx - 2, 0); nx < Math.Min(gx + 3, gridW); nx++)
            {
                for (int ny = Math.Max(gy - 2, 0); ny < Math.Min(gy + 3, gridH); ny++)
                {
                    if (grid[nx, ny] is { } neighbor)
                    {
                        double dx = p.Item1 - neighbor.Item1;
                        double dy = p.Item2 - neighbor.Item2;
                        if (Math.Sqrt(dx * dx + dy * dy) < minDist) return false;
                    }
                }
            }
            return true;
        }

        var first = (rng.Random() * width, rng.Random() * height);
        var points = new List<(double, double)> { first };
        var active = new List<(double, double)> { first };
        var (fx, fy) = GridCoords(first);
        grid[fx, fy] = first;

        while (active.Count > 0)
        {
            int idx = (int)(rng.Next() % (ulong)active.Count);
            var origin = active[idx];
            bool found = false;

            for (int i = 0; i < k; i++)
            {
                double angle = rng.Random() * 2 * Math.PI;
                double radius = minDist + rng.Random() * minDist;
                var candidate = (origin.Item1 + radius * Math.Cos(angle),
                                 origin.Item2 + radius * Math.Sin(angle));
                if (IsValid(candidate))
                {
                    points.Add(candidate);
                    active.Add(candidate);
                    var (cx, cy) = GridCoords(candidate);
                    grid[cx, cy] = candidate;
                    found = true;
                    break;
                }
            }
            if (!found) active.RemoveAt(idx); // もう有効な候補が見つからない
        }
        return points;
    }
}
```
