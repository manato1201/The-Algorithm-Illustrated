---
name: ドラゴン曲線
category: ゲーム
subcategory: 手続き型コンテンツ生成
complexity: O(2^k)(k回折った曲線の生成)
summary: 紙を同じ向きに折り続けて開いた折り目の列から描く自己相似曲線で、自分自身と交差しない。
---

## 概要

細長い紙を半分に折り、さらに半分に折る、という操作を繰り返して開くと、折り目に山折りと谷折りの列ができる。この列に従って90°ずつ曲がりながら進むと、ドラゴンのような形の曲線が現れる。これがドラゴン曲線である。

単純な規則から複雑な自己相似図形が生まれる例として、フラクタル幾何の入門でよく取り上げられる。曲線は自分自身と交差せず(接することはある)、折る回数を増やすほど細部が増えていく。

## 仕組み

折り目の列には再帰構造がある。k回折った列をSとすると、k+1回折った列は「S、左折、Sを逆順にして左右を反転した列」になる。

1. 空の列から始める
2. 列sを、s + [左] + reverse(左右反転したs) に置き換える操作をk回繰り返す
3. 得られた左右の列に従い、一定の長さ進んでは90°曲がる、を繰り返して描く

実装例は折り目の列(+1=左折、-1=右折)を返す。描画側で進行方向を回転させながら進めばよい。

## 特性・トレードオフ

- **計算量**: k回折ると区間数は2^k本。生成も描画も区間数に比例する
- **自己相似性**: 曲線の前半と後半は、回転・反転を除いて全体と同じ形をしている
- **交差しない**: 区間同士は交差せず、格子点で接するだけである。そのため面を埋めるような見た目でも1本の曲線として辿れる
- **使いどころ**: フラクタル描画、手続き型の装飾パターン、再帰構造の教材など

## 使うときの注意

折る向きを途中で変えると別の曲線になる(それも面白いが、ここでの再帰式は「毎回同じ向きに折る」前提)。また区間数が指数的に増えるため、折る回数は描画解像度に合わせて決める。回数を1増やすと区間は2倍になる。

## 実装例

```python
def dragon_turns(iterations):
    # +1=左折, -1=右折 の列を返す
    turns = []
    for _ in range(iterations):
        turns = turns + [1] + [-t for t in reversed(turns)]
    return turns


def dragon_points(iterations):
    # 折り目の列に従って進んだ頂点列を返す
    import math

    x = y = 0.0
    heading = 0.0
    points = [(x, y)]
    for turn in dragon_turns(iterations):
        x += math.cos(heading)
        y += math.sin(heading)
        points.append((x, y))
        heading += turn * math.pi / 2
    x += math.cos(heading)
    y += math.sin(heading)
    points.append((x, y))
    return points
```

```typescript
function dragonTurns(iterations: number): number[] {
  // +1=左折, -1=右折 の列を返す
  let turns: number[] = [];
  for (let i = 0; i < iterations; i++) {
    turns = [...turns, 1, ...[...turns].reverse().map((t) => -t)];
  }
  return turns;
}

function dragonPoints(iterations: number): [number, number][] {
  // 折り目の列に従って進んだ頂点列を返す
  let x = 0;
  let y = 0;
  let heading = 0;
  const points: [number, number][] = [[x, y]];
  for (const turn of dragonTurns(iterations)) {
    x += Math.cos(heading);
    y += Math.sin(heading);
    points.push([x, y]);
    heading += (turn * Math.PI) / 2;
  }
  x += Math.cos(heading);
  y += Math.sin(heading);
  points.push([x, y]);
  return points;
}
```

```cpp
#include <algorithm>
#include <cmath>
#include <utility>
#include <vector>
#include <numbers>

// +1=左折, -1=右折 の列を返す
std::vector<int> dragonTurns(int iterations) {
    std::vector<int> turns;
    for (int i = 0; i < iterations; i++) {
        std::vector<int> next = turns;
        next.push_back(1);
        for (auto it = turns.rbegin(); it != turns.rend(); ++it)
            next.push_back(-*it);
        turns = next;
    }
    return turns;
}

// 折り目の列に従って進んだ頂点列を返す
std::vector<std::pair<double, double>> dragonPoints(int iterations) {
    double x = 0, y = 0, heading = 0;
    std::vector<std::pair<double, double>> points{{x, y}};
    for (int turn : dragonTurns(iterations)) {
        x += std::cos(heading);
        y += std::sin(heading);
        points.push_back({x, y});
        heading += turn * std::numbers::pi / 2;
    }
    x += std::cos(heading);
    y += std::sin(heading);
    points.push_back({x, y});
    return points;
}
```

```rust
// +1=左折, -1=右折 の列を返す
fn dragon_turns(iterations: usize) -> Vec<i32> {
    let mut turns: Vec<i32> = Vec::new();
    for _ in 0..iterations {
        let tail: Vec<i32> = turns.iter().rev().map(|t| -t).collect();
        turns.push(1);
        turns.extend(tail);
    }
    turns
}

// 折り目の列に従って進んだ頂点列を返す
fn dragon_points(iterations: usize) -> Vec<(f64, f64)> {
    let (mut x, mut y, mut heading): (f64, f64, f64) = (0.0, 0.0, 0.0);
    let mut points = vec![(x, y)];
    for turn in dragon_turns(iterations) {
        x += heading.cos();
        y += heading.sin();
        points.push((x, y));
        heading += turn as f64 * std::f64::consts::PI / 2.0;
    }
    x += heading.cos();
    y += heading.sin();
    points.push((x, y));
    points
}
```

```csharp
// +1=左折, -1=右折 の列を返す
static List<int> DragonTurns(int iterations)
{
    var turns = new List<int>();
    for (int i = 0; i < iterations; i++)
    {
        var tail = turns.AsEnumerable().Reverse().Select(t => -t).ToList();
        turns.Add(1);
        turns.AddRange(tail);
    }
    return turns;
}

// 折り目の列に従って進んだ頂点列を返す
static List<(double x, double y)> DragonPoints(int iterations)
{
    double x = 0, y = 0, heading = 0;
    var points = new List<(double, double)> { (x, y) };
    foreach (int turn in DragonTurns(iterations))
    {
        x += Math.Cos(heading);
        y += Math.Sin(heading);
        points.Add((x, y));
        heading += turn * Math.PI / 2;
    }
    x += Math.Cos(heading);
    y += Math.Sin(heading);
    points.Add((x, y));
    return points;
}
```
