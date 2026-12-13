---
name: Barnsleyのシダ(IFS)
category: ゲーム
subcategory: 手続き型コンテンツ生成
complexity: O(n)(n点の生成)
summary: 4つのアフィン変換を確率で選びながら反復するだけで、シダの葉の形が浮かび上がる反復関数系の代表例。
---

## 概要

自然物の形を少数の数式で再現できないか、という問いから生まれたのが反復関数系(IFS)である。Barnsleyのシダはその代表例で、わずか4つのアフィン変換とその選択確率だけで、驚くほどシダらしい形が生成できる。

仕組みは「点を変換し続ける」だけである。変換がすべて縮小写像であるため、点はやがて決まった集合(アトラクタ)の上にしか現れなくなり、その集合の形がシダになる。手続き型生成の教材として今も使われる。

## 仕組み

4つの変換にはそれぞれ役割がある。

- 確率85%の変換: 葉全体を少し縮めて回転させ、上へ運ぶ。茎を伸ばし、葉を自己相似に繰り返す主役
- 確率7%ずつの2変換: 左右の小葉を作る
- 確率1%の変換: 点を茎の線分上(x=0、yを0.16倍)へ写し、茎を描く

原点から出発し、確率に従って変換を選んで点を移し、移った先に点を打つ。これを数千回繰り返すとシダの形が浮かぶ。最初の数十点はアトラクタに寄る途中の点なので、描画では捨てることもある。

実装例は言語間で同じ結果になるよう、単純な線形合同法の乱数を使う。

## 特性・トレードオフ

- **計算量**: 1点あたり定数時間。形がはっきりするには数千〜数万点が目安
- **確率の意味**: 確率は変換が担当する部分の面積に比例させるのが原則で、偏らせると部分ごとに濃淡が変わる
- **パラメータの調整**: 係数を少し変えると別の植物らしい形になる。ただし縮小写像でなくなる(線形部分の作用素ノルムが1以上になる)と、アトラクタの存在が保証されず点が発散することがある
- **使いどころ**: フラクタル描画、手続き型の植物生成、圧縮(形を少数の係数で表す)の考え方の教材など

## 使うときの注意

乱数の質が悪いと点の分布に偏りが出る。特に線形合同法の下位ビットは周期が短いため、実装例のように上位ビット側を使う(状態全体を2^32で割る)こと。また点の座標範囲は変換係数に依存するので、描画前に範囲を確認する。

## 実装例

```python
# [a, b, c, d, e, f, 確率]  x' = a x + b y + e, y' = c x + d y + f
TRANSFORMS = [
    (0.0, 0.0, 0.0, 0.16, 0.0, 0.0, 0.01),      # 茎の線分へ
    (0.85, 0.04, -0.04, 0.85, 0.0, 1.6, 0.85),  # 葉全体を上へ
    (0.2, -0.26, 0.23, 0.22, 0.0, 1.6, 0.07),   # 左の小葉
    (-0.15, 0.28, 0.26, 0.24, 0.0, 0.44, 0.07), # 右の小葉
]


def barnsley_fern(count, seed=7):
    state = seed & 0xFFFFFFFF

    def rand():
        nonlocal state
        state = (state * 1664525 + 1013904223) & 0xFFFFFFFF
        return state / 2**32

    x = y = 0.0
    points = []
    for _ in range(count):
        r = rand()
        acc = 0.0
        chosen = TRANSFORMS[1]
        for t in TRANSFORMS:
            acc += t[6]
            if r < acc:
                chosen = t
                break
        a, b, c, d, e, f, _ = chosen
        x, y = a * x + b * y + e, c * x + d * y + f
        points.append((x, y))
    return points
```

```typescript
// [a, b, c, d, e, f, 確率]  x' = a x + b y + e, y' = c x + d y + f
const TRANSFORMS: number[][] = [
  [0, 0, 0, 0.16, 0, 0, 0.01], // 茎の線分へ
  [0.85, 0.04, -0.04, 0.85, 0, 1.6, 0.85], // 葉全体を上へ
  [0.2, -0.26, 0.23, 0.22, 0, 1.6, 0.07], // 左の小葉
  [-0.15, 0.28, 0.26, 0.24, 0, 0.44, 0.07], // 右の小葉
];

function barnsleyFern(count: number, seed = 7): [number, number][] {
  let state = seed >>> 0;
  const rand = () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 2 ** 32;
  };
  let x = 0;
  let y = 0;
  const points: [number, number][] = [];
  for (let i = 0; i < count; i++) {
    const r = rand();
    let acc = 0;
    let chosen = TRANSFORMS[1];
    for (const t of TRANSFORMS) {
      acc += t[6];
      if (r < acc) {
        chosen = t;
        break;
      }
    }
    const [a, b, c, d, e, f] = chosen;
    [x, y] = [a * x + b * y + e, c * x + d * y + f];
    points.push([x, y]);
  }
  return points;
}
```

```cpp
#include <cstdint>
#include <utility>
#include <vector>

// [a, b, c, d, e, f, 確率]  x' = a x + b y + e, y' = c x + d y + f
static const double TRANSFORMS[4][7] = {
    {0.0, 0.0, 0.0, 0.16, 0.0, 0.0, 0.01},       // 茎の線分へ
    {0.85, 0.04, -0.04, 0.85, 0.0, 1.6, 0.85},   // 葉全体を上へ
    {0.2, -0.26, 0.23, 0.22, 0.0, 1.6, 0.07},    // 左の小葉
    {-0.15, 0.28, 0.26, 0.24, 0.0, 0.44, 0.07},  // 右の小葉
};

std::vector<std::pair<double, double>> barnsleyFern(int count,
                                                    std::uint32_t seed = 7) {
    std::uint32_t state = seed;
    auto rand = [&]() {
        state = state * 1664525u + 1013904223u;
        return state / 4294967296.0;
    };
    double x = 0, y = 0;
    std::vector<std::pair<double, double>> points;
    for (int i = 0; i < count; i++) {
        double r = rand();
        double acc = 0;
        const double* chosen = TRANSFORMS[1];
        for (const auto& t : TRANSFORMS) {
            acc += t[6];
            if (r < acc) {
                chosen = t;
                break;
            }
        }
        double nx = chosen[0] * x + chosen[1] * y + chosen[4];
        double ny = chosen[2] * x + chosen[3] * y + chosen[5];
        x = nx;
        y = ny;
        points.push_back({x, y});
    }
    return points;
}
```

```rust
// [a, b, c, d, e, f, 確率]  x' = a x + b y + e, y' = c x + d y + f
const TRANSFORMS: [[f64; 7]; 4] = [
    [0.0, 0.0, 0.0, 0.16, 0.0, 0.0, 0.01],       // 茎の線分へ
    [0.85, 0.04, -0.04, 0.85, 0.0, 1.6, 0.85],   // 葉全体を上へ
    [0.2, -0.26, 0.23, 0.22, 0.0, 1.6, 0.07],    // 左の小葉
    [-0.15, 0.28, 0.26, 0.24, 0.0, 0.44, 0.07],  // 右の小葉
];

fn barnsley_fern(count: usize, seed: u32) -> Vec<(f64, f64)> {
    let mut state = seed;
    let mut rand = || {
        state = state.wrapping_mul(1664525).wrapping_add(1013904223);
        state as f64 / 4294967296.0
    };
    let (mut x, mut y) = (0.0, 0.0);
    let mut points = Vec::new();
    for _ in 0..count {
        let r = rand();
        let mut acc = 0.0;
        let mut chosen = &TRANSFORMS[1];
        for t in &TRANSFORMS {
            acc += t[6];
            if r < acc {
                chosen = t;
                break;
            }
        }
        let nx = chosen[0] * x + chosen[1] * y + chosen[4];
        let ny = chosen[2] * x + chosen[3] * y + chosen[5];
        x = nx;
        y = ny;
        points.push((x, y));
    }
    points
}
```

```csharp
// [a, b, c, d, e, f, 確率]  x' = a x + b y + e, y' = c x + d y + f
static readonly double[][] Transforms =
{
    new[] { 0.0, 0.0, 0.0, 0.16, 0.0, 0.0, 0.01 },       // 茎の線分へ
    new[] { 0.85, 0.04, -0.04, 0.85, 0.0, 1.6, 0.85 },   // 葉全体を上へ
    new[] { 0.2, -0.26, 0.23, 0.22, 0.0, 1.6, 0.07 },    // 左の小葉
    new[] { -0.15, 0.28, 0.26, 0.24, 0.0, 0.44, 0.07 },  // 右の小葉
};

static List<(double x, double y)> BarnsleyFern(int count, uint seed = 7)
{
    uint state = seed;
    double Rand()
    {
        state = unchecked(state * 1664525u + 1013904223u);
        return state / 4294967296.0;
    }
    double x = 0, y = 0;
    var points = new List<(double, double)>();
    for (int i = 0; i < count; i++)
    {
        double r = Rand();
        double acc = 0;
        var chosen = Transforms[1];
        foreach (var t in Transforms)
        {
            acc += t[6];
            if (r < acc)
            {
                chosen = t;
                break;
            }
        }
        double nx = chosen[0] * x + chosen[1] * y + chosen[4];
        double ny = chosen[2] * x + chosen[3] * y + chosen[5];
        x = nx;
        y = ny;
        points.Add((x, y));
    }
    return points;
}
```
