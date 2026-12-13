---
name: カオスゲーム
category: ゲーム
subcategory: 手続き型コンテンツ生成
complexity: O(n)(n点の生成)
summary: 多角形の頂点をランダムに選び、そこへ一定割合だけ近づく反復でフラクタル図形が現れる。
---

## 概要

「ランダムに点を打っているだけなのに、なぜ決まった図形が現れるのか」。カオスゲームはこの不思議さを体験できる古典的な手続きである。三角形の頂点をランダムに選び、現在の点からその頂点へ半分だけ近づく、という操作を繰り返すと、シェルピンスキーの三角形が浮かび上がる。

反復関数系(IFS)の最も単純な例であり、頂点の数や近づく割合を変えると、五角形では別のフラクタルが現れたり、図形が崩れたりする。手続き型生成のパラメータ感覚を掴むのに向いている。

## 仕組み

1. 多角形の内部の任意の点から出発する
2. 頂点をランダムに1つ選ぶ
3. 現在の点から選んだ頂点へ、割合r(三角形では1/2)だけ近づいた位置へ移動し、そこに点を打つ
4. 2〜3を繰り返す

中央の逆三角形に点が入らないのは、どの頂点へ半分近づいても、移動先は頂点側の小さい三角形の中に入るからである。各移動は縮小写像なので、点はアトラクタの上に集まっていく。

実装例は言語間で同じ結果になるよう、単純な線形合同法の乱数を使う。

## 特性・トレードオフ

- **計算量**: 1点あたり定数時間。形がはっきりするには数千点が目安
- **割合rの役割**: 三角形ではr=1/2がちょうど穴の開く境界で、rを小さくする(少しだけ近づく)と像が重なって穴が埋まり三角形が詰まり、rを大きくする(頂点へ大きく近づく)と点は頂点側へ寄って穴が広がる
- **頂点数の影響**: 正方形でr=1/2にするとただの正方形が埋まるだけになる。同じ頂点を続けて選ばない、などの制約を加えると別の図形が現れる
- **使いどころ**: フラクタル描画、手続き型パターン生成、IFSの教材など

## 使うときの注意

最初の点はアトラクタの外にあることがあるため、最初の数十点は捨てると輪郭がきれいになる。また乱数の下位ビットの周期が短い生成器では頂点の選択に偏りが出るので、状態全体から乱数を作ること。

## 実装例

```python
def chaos_game(vertices, count, seed=11, ratio=0.5):
    state = seed & 0xFFFFFFFF

    def rand():
        nonlocal state
        state = (state * 1664525 + 1013904223) & 0xFFFFFFFF
        return state / 2**32

    # 出発点は重心
    x = sum(v[0] for v in vertices) / len(vertices)
    y = sum(v[1] for v in vertices) / len(vertices)
    points = []
    for _ in range(count):
        vx, vy = vertices[int(rand() * len(vertices))]
        x += (vx - x) * ratio
        y += (vy - y) * ratio
        points.append((x, y))
    return points
```

```typescript
function chaosGame(
  vertices: [number, number][],
  count: number,
  seed = 11,
  ratio = 0.5,
): [number, number][] {
  let state = seed >>> 0;
  const rand = () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 2 ** 32;
  };
  // 出発点は重心
  let x = vertices.reduce((s, v) => s + v[0], 0) / vertices.length;
  let y = vertices.reduce((s, v) => s + v[1], 0) / vertices.length;
  const points: [number, number][] = [];
  for (let i = 0; i < count; i++) {
    const [vx, vy] = vertices[Math.floor(rand() * vertices.length)];
    x += (vx - x) * ratio;
    y += (vy - y) * ratio;
    points.push([x, y]);
  }
  return points;
}
```

```cpp
#include <cstdint>
#include <utility>
#include <vector>

std::vector<std::pair<double, double>> chaosGame(
    const std::vector<std::pair<double, double>>& vertices, int count,
    std::uint32_t seed = 11, double ratio = 0.5) {
    std::uint32_t state = seed;
    auto rand = [&]() {
        state = state * 1664525u + 1013904223u;
        return state / 4294967296.0;
    };
    // 出発点は重心
    double x = 0, y = 0;
    for (auto v : vertices) {
        x += v.first;
        y += v.second;
    }
    x /= vertices.size();
    y /= vertices.size();
    std::vector<std::pair<double, double>> points;
    for (int i = 0; i < count; i++) {
        auto [vx, vy] = vertices[static_cast<int>(rand() * vertices.size())];
        x += (vx - x) * ratio;
        y += (vy - y) * ratio;
        points.push_back({x, y});
    }
    return points;
}
```

```rust
fn chaos_game(
    vertices: &[(f64, f64)],
    count: usize,
    seed: u32,
    ratio: f64,
) -> Vec<(f64, f64)> {
    let mut state = seed;
    let mut rand = || {
        state = state.wrapping_mul(1664525).wrapping_add(1013904223);
        state as f64 / 4294967296.0
    };
    // 出発点は重心
    let mut x = vertices.iter().map(|v| v.0).sum::<f64>() / vertices.len() as f64;
    let mut y = vertices.iter().map(|v| v.1).sum::<f64>() / vertices.len() as f64;
    let mut points = Vec::new();
    for _ in 0..count {
        let (vx, vy) = vertices[(rand() * vertices.len() as f64) as usize];
        x += (vx - x) * ratio;
        y += (vy - y) * ratio;
        points.push((x, y));
    }
    points
}
```

```csharp
static List<(double x, double y)> ChaosGame(
    List<(double x, double y)> vertices, int count, uint seed = 11, double ratio = 0.5)
{
    uint state = seed;
    double Rand()
    {
        state = unchecked(state * 1664525u + 1013904223u);
        return state / 4294967296.0;
    }
    // 出発点は重心
    double x = vertices.Average(v => v.x);
    double y = vertices.Average(v => v.y);
    var points = new List<(double, double)>();
    for (int i = 0; i < count; i++)
    {
        var (vx, vy) = vertices[(int)(Rand() * vertices.Count)];
        x += (vx - x) * ratio;
        y += (vy - y) * ratio;
        points.Add((x, y));
    }
    return points;
}
```
