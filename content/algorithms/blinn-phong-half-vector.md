---
name: ブリン・フォン(中間の向き)
category: CG・3Dレンダリング
subcategory: ライティング・シェーディング
complexity: "1 点が O(1)"
summary: 光と目のちょうど間の向きを求め、面の向きとの近さで、つやを計算する。
---

## 概要

フォンの式は、跳ね返りの向きを点ごとに計算するのが手間だった。1977 年、ブリンは「面の向きが、光と目のちょうど間を向いていれば鏡になる」ことに注目した。計算が軽く、斜めから見たときに光が横へ伸びる様子も、こちらの方が本物に近い。長い間、描画の回路に組みこまれていた。

## 仕組み

1. 光の向きと目の向きを足し、長さを 1 にする(中間の向き h)
2. 面の向きとの内積 n・h を、つやの数だけ乗する
3. 散らばる光に足す

## 特性・トレードオフ

- **同じ乗数だと**: フォンより広く光る。同じ鋭さにするには乗数をおよそ 4 倍にする
- **計算量**: 光も目も遠ければ、h は 1 回計算するだけ

## 実装例

`blinnPhong(30,16)` の結果は `[15,21]`(図と同じ入力)。

```python
import math

def blinn_phong(n: int, shine: int) -> list[int]:
    # 平らな床を斜めから見る。光は左の低い所、目は右の低い所
    wide_a = 0
    wide_b = 0
    for i in range(n):
        x = (i - n / 2) * 0.4
        la = math.hypot(-6 - x, 1.5)
        lx = (-6 - x) / la
        ly = 1.5 / la
        va = math.hypot(6 - x, 1.5)
        vx = (6 - x) / va
        vy = 1.5 / va
        phong = math.pow(max(0.0, -lx * vx + ly * vy), shine)
        h = math.hypot(lx + vx, ly + vy)
        blinn = math.pow((ly + vy) / h, shine)
        if phong > 0.5:
            wide_a += 1
        if blinn > 0.5:
            wide_b += 1
    return [wide_a, wide_b]
```

```typescript
function blinnPhong(n: number, shine: number): number[] {
  // 平らな床を斜めから見る。光は左の低い所、目は右の低い所
  let wideA = 0;
  let wideB = 0;
  for (let i = 0; i < n; i++) {
    const x = (i - n / 2) * 0.4;
    const la = Math.hypot(-6 - x, 1.5);
    const lx = (-6 - x) / la;
    const ly = 1.5 / la;
    const va = Math.hypot(6 - x, 1.5);
    const vx = (6 - x) / va;
    const vy = 1.5 / va;
    const phong = Math.pow(Math.max(0.0, -lx * vx + ly * vy), shine);
    const h = Math.hypot(lx + vx, ly + vy);
    const blinn = Math.pow((ly + vy) / h, shine);
    if (phong > 0.5) {
      wideA++;
    }
    if (blinn > 0.5) {
      wideB++;
    }
  }
  return [wideA, wideB];
}
```

```cpp
#include <algorithm>
#include <cmath>
#include <vector>

std::vector<int> blinnPhong(int n, int shine) {
    // 平らな床を斜めから見る。光は左の低い所、目は右の低い所
    int wideA = 0;
    int wideB = 0;
    for (int i = 0; i < n; i++) {
        double x = (i - n / 2.0) * 0.4;
        double la = std::hypot(-6 - x, 1.5);
        double lx = (-6 - x) / la;
        double ly = 1.5 / la;
        double va = std::hypot(6 - x, 1.5);
        double vx = (6 - x) / va;
        double vy = 1.5 / va;
        double phong = std::pow(std::max(0.0, -lx * vx + ly * vy), shine);
        double h = std::hypot(lx + vx, ly + vy);
        double blinn = std::pow((ly + vy) / h, shine);
        if (phong > 0.5) {
            wideA++;
        }
        if (blinn > 0.5) {
            wideB++;
        }
    }
    return std::vector<int>{wideA, wideB};
}
```

```rust
fn blinn_phong(n: i32, shine: i32) -> Vec<i32> {
    // 平らな床を斜めから見る。光は左の低い所、目は右の低い所
    let mut wide_a: i32 = 0;
    let mut wide_b: i32 = 0;
    for i in 0..n {
        let x = (i as f64 - n as f64 / 2.0) * 0.4;
        let la = (-6.0 - x).hypot(1.5);
        let lx = (-6.0 - x) / la;
        let ly = 1.5 / la;
        let va = (6.0 - x).hypot(1.5);
        let vx = (6.0 - x) / va;
        let vy = 1.5 / va;
        let phong = 0.0_f64.max(-lx * vx + ly * vy).powf(shine as f64);
        let h = (lx + vx).hypot(ly + vy);
        let blinn = ((ly + vy) / h).powf(shine as f64);
        if phong > 0.5 {
            wide_a += 1;
        }
        if blinn > 0.5 {
            wide_b += 1;
        }
    }
    vec![wide_a, wide_b]
}
```

```csharp
static List<int> BlinnPhong(int n, int shine)
{
    // 平らな床を斜めから見る。光は左の低い所、目は右の低い所
    int wideA = 0;
    int wideB = 0;
    for (int i = 0; i < n; i++)
    {
        double x = (i - n / 2.0) * 0.4;
        double la = Math.Sqrt((-6 - x) * (-6 - x) + 1.5 * 1.5);
        double lx = (-6 - x) / la;
        double ly = 1.5 / la;
        double va = Math.Sqrt((6 - x) * (6 - x) + 1.5 * 1.5);
        double vx = (6 - x) / va;
        double vy = 1.5 / va;
        double phong = Math.Pow(Math.Max(0.0, -lx * vx + ly * vy), shine);
        double h = Math.Sqrt((lx + vx) * (lx + vx) + (ly + vy) * (ly + vy));
        double blinn = Math.Pow((ly + vy) / h, shine);
        if (phong > 0.5)
        {
            wideA++;
        }
        if (blinn > 0.5)
        {
            wideB++;
        }
    }
    return new List<int> { wideA, wideB };
}
```
