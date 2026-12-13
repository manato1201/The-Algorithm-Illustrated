---
name: ハルトン列
category: CG・3Dレンダリング
subcategory: ライティング・シェーディング
complexity: O(n×桁数)(n個の点の生成)
summary: 互いに素な底で桁を反転させて作る低食い違い列。乱数より均一に散らばる点列を決定的に生成する。
---

## 概要

モンテカルロ積分やレンダリングのサンプリングでは、点を乱数で打つと偶然の偏りや隙間が生じ、誤差の原因になる。ハルトン列は、番号の桁を反転させるという決定的な規則で、既にある点の隙間を埋めるように新しい点を置いていく低食い違い列(low-discrepancy sequence)の代表例である。同じ個数なら乱数より均一に散らばり、誤差が小さくなりやすい。

## 仕組み

1. 点の番号 i(1から数える)を底2で書き、小数点の右へ桁を反転した値をx座標とする。例えば i=3 は2進数で11、反転して0.11(2進)=0.75
2. 同じ番号を底3で書いて反転した値をy座標とする。次元ごとに互いに素な底を使うのが要点
3. 番号を増やしながら点を打ち続けると、空いている領域へ順に点が入っていく
4. 実装例は2次元(x:底2、y:底3)で、最初の点から順に返す

## 特性・トレードオフ

- **計算量**: 1点あたり桁数に比例する手間。点の個数が増えても、途中で打ち切って使える(逐次生成できる)点が実務上便利
- **乱数との違い**: 決定的なので再現性があり、偏りが小さい。ただし規則性が強いため、積分対象に周期性があると干渉して誤差が大きくなる場合もある
- **高次元での注意**: 次元が増えると大きな底が必要になり、点同士の相関が目立ってくる。高次元ではソボル列など別の低食い違い列が好まれる
- **応用**: レンダリングのサンプリング、準モンテカルロ積分、実験計画など「均一に散らばった点」が欲しい場面全般

## 実装例

```python
def _radical_inverse(index: int, base: int) -> float:
    # indexをbase進数で書き、小数点の右へ桁反転した値
    f = 1.0
    result = 0.0
    i = index
    while i > 0:
        f /= base
        result += f * (i % base)
        i //= base
    return result

def halton_points(count: int) -> list[tuple[float, float]]:
    # xは底2、yは底3のハルトン列(番号は1から)
    return [
        (_radical_inverse(i, 2), _radical_inverse(i, 3))
        for i in range(1, count + 1)
    ]
```

```typescript
function radicalInverse(index: number, base: number): number {
  // indexをbase進数で書き、小数点の右へ桁反転した値
  let f = 1;
  let result = 0;
  let i = index;
  while (i > 0) {
    f /= base;
    result += f * (i % base);
    i = Math.floor(i / base);
  }
  return result;
}

function haltonPoints(count: number): [number, number][] {
  // xは底2、yは底3のハルトン列(番号は1から)
  const points: [number, number][] = [];
  for (let i = 1; i <= count; i++) {
    points.push([radicalInverse(i, 2), radicalInverse(i, 3)]);
  }
  return points;
}
```

```cpp
#include <utility>
#include <vector>

// indexをbase進数で書き、小数点の右へ桁反転した値
double radicalInverse(int index, int base) {
    double f = 1.0;
    double result = 0.0;
    int i = index;
    while (i > 0) {
        f /= base;
        result += f * (i % base);
        i /= base;
    }
    return result;
}

// xは底2、yは底3のハルトン列(番号は1から)
std::vector<std::pair<double, double>> haltonPoints(int count) {
    std::vector<std::pair<double, double>> points;
    for (int i = 1; i <= count; i++) {
        points.push_back({radicalInverse(i, 2), radicalInverse(i, 3)});
    }
    return points;
}
```

```rust
// indexをbase進数で書き、小数点の右へ桁反転した値
fn radical_inverse(index: usize, base: usize) -> f64 {
    let mut f = 1.0;
    let mut result = 0.0;
    let mut i = index;
    while i > 0 {
        f /= base as f64;
        result += f * (i % base) as f64;
        i /= base;
    }
    result
}

// xは底2、yは底3のハルトン列(番号は1から)
fn halton_points(count: usize) -> Vec<(f64, f64)> {
    (1..=count)
        .map(|i| (radical_inverse(i, 2), radical_inverse(i, 3)))
        .collect()
}
```

```csharp
using System;
using System.Collections.Generic;
using System.Linq;

// indexをbase進数で書き、小数点の右へ桁反転した値
static double RadicalInverse(int index, int baseValue)
{
    double f = 1.0;
    double result = 0.0;
    int i = index;
    while (i > 0)
    {
        f /= baseValue;
        result += f * (i % baseValue);
        i /= baseValue;
    }
    return result;
}

// xは底2、yは底3のハルトン列(番号は1から)
static List<(double, double)> HaltonPoints(int count)
{
    var points = new List<(double, double)>();
    for (int i = 1; i <= count; i++)
    {
        points.Add((RadicalInverse(i, 2), RadicalInverse(i, 3)));
    }
    return points;
}
```
