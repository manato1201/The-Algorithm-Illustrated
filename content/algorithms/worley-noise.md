---
name: ウォーリーノイズ (Worley Noise / セルラーノイズ)
category: ゲーム
subcategory: 手続き型コンテンツ生成
complexity: O(1)(1点あたり、近傍セル数に依存)
summary: 空間にランダムな特徴点を散布し最近傍点までの距離から模様を作る、石畳や生物組織に似た模様を生む点ベースのノイズ。
---

## 概要

[パーリンノイズ](/algorithms/perlin-noise)が格子点の勾配ベクトルを補間して「滑らかな起伏」を作るのに対し、1996年にSteven Worleyが考案したウォーリーノイズ(セルラーノイズ、ボロノイノイズとも呼ばれる)は全く異なるアプローチを取る。空間中にランダムな「特徴点」をばらまき、任意の点についてその点から最も近い(あるいはn番目に近い)特徴点までの距離を計算することでノイズ値を得る。この距離ベースの構造は石畳・ひび割れ・生物の細胞組織・爬虫類の鱗模様のような、なめらかな起伏ではなく「セル(区画)」で区切られた模様を自然に生み出す。ゲームやCGでは岩肌や水面の反射模様、有機的なテクスチャの生成に頻繁に使われている。

## 仕組み

1. 空間を格子状のセルに分割し、各セルに1個(または複数個)のランダムな特徴点を、決定論的なハッシュ関数でセルの座標から生成する(同じセルには常に同じ特徴点が対応する)
2. ノイズ値を求めたい点`P`について、`P`が属するセルとその周囲の隣接セル(2次元なら3x3=9セル)に含まれる特徴点だけを候補として調べる。特徴点は各セルに1個しか置かれないため、これで最近傍点を見逃さずに済む
3. 候補となる特徴点それぞれについて`P`との距離(ユークリッド距離、マンハッタン距離、チェビシェフ距離など距離関数は用途で選べる)を計算する
4. 最も近い特徴点までの距離(F1)、あるいは2番目に近い特徴点までの距離(F2)や`F2 - F1`などを最終的なノイズ値として採用する。F1は丸みを帯びたセル模様、F2-F1はセルの境界線(ひび割れのような細い線)を強調した模様になる
5. 用途に応じて距離関数や採用する順位(F1, F2, ...)、特徴点の分布密度を調整することで、石畳・ひび割れ・生体組織など多様な模様を作り分ける

## 特性・トレードオフ

- **計算量**: 1点あたり近傍セル内の特徴点数(通常一桁)との距離計算のみで済むため`O(1)`とみなせる。パーリンノイズと同様にリアルタイム生成に向く
- **視覚的な特徴**: パーリンノイズの滑らかな起伏と異なり、境界がはっきりした「区画」を作る。地形の起伏よりも岩・鉱物・生物の表面テクスチャ、氷のひび割れなどの表現に適する
- **距離関数による多様性**: ユークリッド距離は丸いセル、マンハッタン距離は菱形のセル、チェビシェフ距離は正方形のセルになるなど、距離関数を変えるだけで模様の印象を大きく変えられる
- **使いどころ**: 岩肌・水たまりの模様・爬虫類の鱗・細胞状のダメージテクスチャなど。地形の高さマップには連続的な起伏を生む[パーリンノイズ](/algorithms/perlin-noise)の方が適することが多く、目的に応じて使い分ける

## 実装例

3x3の隣接セルだけを走査してF1(最近傍距離)を計算する2次元ウォーリーノイズを実装する。

```python
import math


def _hash_to_point(cell_x: int, cell_y: int, seed: int) -> tuple[float, float]:
    """セル座標から決定論的にセル内の特徴点の相対位置(0〜1)を生成する"""
    h1 = (cell_x * 374761393 + cell_y * 668265263 + seed * 69069) & 0xFFFFFFFF
    h2 = (h1 ^ (h1 >> 13)) * 1274126177 & 0xFFFFFFFF
    fx = ((h1 & 0xFFFF) / 0xFFFF)
    fy = ((h2 & 0xFFFF) / 0xFFFF)
    return fx, fy


def worley_f1(x: float, y: float, seed: int = 0) -> float:
    """点(x, y)から最も近い特徴点までの距離(F1)を返す"""
    cell_x, cell_y = math.floor(x), math.floor(y)
    min_dist = math.inf

    for dx in (-1, 0, 1):
        for dy in (-1, 0, 1):
            neighbor_x, neighbor_y = cell_x + dx, cell_y + dy
            fx, fy = _hash_to_point(neighbor_x, neighbor_y, seed)
            point_x = neighbor_x + fx
            point_y = neighbor_y + fy
            dist = math.hypot(x - point_x, y - point_y)
            min_dist = min(min_dist, dist)

    return min_dist
```

```typescript
function hashToPoint(cellX: number, cellY: number, seed: number): [number, number] {
  // セル座標から決定論的にセル内の特徴点の相対位置(0〜1)を生成する
  const h1 = (cellX * 374761393 + cellY * 668265263 + seed * 69069) >>> 0;
  const h2 = Math.imul(h1 ^ (h1 >>> 13), 1274126177) >>> 0; // 32bitの掛け算(普通の * だと桁落ちする)
  const fx = (h1 & 0xffff) / 0xffff;
  const fy = (h2 & 0xffff) / 0xffff;
  return [fx, fy];
}

function worleyF1(x: number, y: number, seed = 0): number {
  // 点(x, y)から最も近い特徴点までの距離(F1)を返す
  const cellX = Math.floor(x);
  const cellY = Math.floor(y);
  let minDist = Infinity;

  for (const dx of [-1, 0, 1]) {
    for (const dy of [-1, 0, 1]) {
      const neighborX = cellX + dx;
      const neighborY = cellY + dy;
      const [fx, fy] = hashToPoint(neighborX, neighborY, seed);
      const pointX = neighborX + fx;
      const pointY = neighborY + fy;
      const dist = Math.hypot(x - pointX, y - pointY);
      minDist = Math.min(minDist, dist);
    }
  }

  return minDist;
}
```

```cpp
#include <algorithm>
#include <cmath>
#include <cstdint>
#include <limits>
#include <utility>

std::pair<double, double> hash_to_point(long long cell_x, long long cell_y, long long seed) {
    // セル座標から決定論的にセル内の特徴点の相対位置(0〜1)を生成する
    std::uint32_t h1 = static_cast<std::uint32_t>(
        cell_x * 374761393LL + cell_y * 668265263LL + seed * 69069LL);
    std::uint32_t h2 = (h1 ^ (h1 >> 13)) * 1274126177u;
    double fx = (h1 & 0xFFFF) / 65535.0;
    double fy = (h2 & 0xFFFF) / 65535.0;
    return {fx, fy};
}

double worley_f1(double x, double y, long long seed = 0) {
    // 点(x, y)から最も近い特徴点までの距離(F1)を返す
    long long cell_x = static_cast<long long>(std::floor(x));
    long long cell_y = static_cast<long long>(std::floor(y));
    double min_dist = std::numeric_limits<double>::infinity();

    for (long long dx : {-1LL, 0LL, 1LL}) {
        for (long long dy : {-1LL, 0LL, 1LL}) {
            long long neighbor_x = cell_x + dx;
            long long neighbor_y = cell_y + dy;
            auto [fx, fy] = hash_to_point(neighbor_x, neighbor_y, seed);
            double point_x = neighbor_x + fx;
            double point_y = neighbor_y + fy;
            double dist = std::hypot(x - point_x, y - point_y);
            min_dist = std::min(min_dist, dist);
        }
    }
    return min_dist;
}
```

```rust
fn hash_to_point(cell_x: i64, cell_y: i64, seed: i64) -> (f64, f64) {
    // セル座標から決定論的にセル内の特徴点の相対位置(0〜1)を生成する
    let h1 = (cell_x.wrapping_mul(374_761_393)
        .wrapping_add(cell_y.wrapping_mul(668_265_263))
        .wrapping_add(seed.wrapping_mul(69_069))) as u32;
    let h2 = (h1 ^ (h1 >> 13)).wrapping_mul(1_274_126_177);
    let fx = (h1 & 0xFFFF) as f64 / 65535.0;
    let fy = (h2 & 0xFFFF) as f64 / 65535.0;
    (fx, fy)
}

fn worley_f1(x: f64, y: f64, seed: i64) -> f64 {
    // 点(x, y)から最も近い特徴点までの距離(F1)を返す
    let cell_x = x.floor() as i64;
    let cell_y = y.floor() as i64;
    let mut min_dist = f64::INFINITY;

    for dx in -1..=1 {
        for dy in -1..=1 {
            let neighbor_x = cell_x + dx;
            let neighbor_y = cell_y + dy;
            let (fx, fy) = hash_to_point(neighbor_x, neighbor_y, seed);
            let point_x = neighbor_x as f64 + fx;
            let point_y = neighbor_y as f64 + fy;
            let dist = (x - point_x).hypot(y - point_y);
            min_dist = min_dist.min(dist);
        }
    }
    min_dist
}
```

```csharp
using System;

static class WorleyNoise
{
    private static (double, double) HashToPoint(long cellX, long cellY, long seed)
    {
        // セル座標から決定論的にセル内の特徴点の相対位置(0〜1)を生成する
        uint h1 = unchecked((uint)(cellX * 374761393L + cellY * 668265263L + seed * 69069L));
        uint h2 = unchecked((h1 ^ (h1 >> 13)) * 1274126177u);
        double fx = (h1 & 0xFFFF) / 65535.0;
        double fy = (h2 & 0xFFFF) / 65535.0;
        return (fx, fy);
    }

    // 点(x, y)から最も近い特徴点までの距離(F1)を返す
    public static double WorleyF1(double x, double y, long seed = 0)
    {
        long cellX = (long)Math.Floor(x);
        long cellY = (long)Math.Floor(y);
        double minDist = double.PositiveInfinity;

        for (long dx = -1; dx <= 1; dx++)
        {
            for (long dy = -1; dy <= 1; dy++)
            {
                long neighborX = cellX + dx;
                long neighborY = cellY + dy;
                var (fx, fy) = HashToPoint(neighborX, neighborY, seed);
                double pointX = neighborX + fx;
                double pointY = neighborY + fy;
                double dist = Math.Sqrt((x - pointX) * (x - pointX) + (y - pointY) * (y - pointY));
                minDist = Math.Min(minDist, dist);
            }
        }
        return minDist;
    }
}
```
