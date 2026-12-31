---
name: フォンの反射モデル
category: CG・3Dレンダリング
subcategory: ライティング・シェーディング
complexity: "1 点が O(1)"
summary: 鏡で跳ね返った光と見る向きの近さを何乗かして、つやのある面に丸く光る所を作る。
---

## 概要

1975 年、フォンは、プラスチックのような「つや」を、難しい物理なしに表す式を示した。鏡の向きにどれだけ近いかを何乗もすると、近い所だけが鋭く光る。乗数を変えるだけで、ざらざらからつるつるまで表せる。環境の光・散らばる光・鏡の光の 3 つを足す形は、いまも教科書の基本。

## 仕組み

1. 光を面の向きで跳ね返した向き r を求める
2. 見る向き v との内積を、つやの数だけ乗する
3. 環境の光 + 散らばる光 + 鏡の光 を足す

## 特性・トレードオフ

- **乗数**: 10 なら鈍いつや、200 なら磨いた金属
- **弱点**: 本物の光の量とは合わない(エネルギーが保たれない)

## 実装例

`phong(24,20)` の結果は `[0.4536,0.4984,0.5358,0.5651,0.5858,0.5974,0.6018,0.6708,1.0242,1.0917,0.6595,0.4832,0.4286,0.3742,0.3147,0.2513,0.185,0.1171,0.1,0.1,0.1,0.1,0.1,0.1]`(図と同じ入力)。

```python
import math

def phong(n: int, shine: int) -> list[float]:
    # 半円の面を真上から見る。光は右上 45 度から
    lx = math.sqrt(0.5)
    ly = math.sqrt(0.5)
    out: list[float] = []
    for i in range(n):
        a = math.pi * i / (n - 1)
        nx = math.cos(a)
        ny = math.sin(a)
        dot = nx * lx + ny * ly
        diff = 0.5 * max(0.0, dot)
        ry = 2 * dot * ny - ly
        spec = 0.6 * math.pow(max(0.0, ry), shine) if dot > 0 else 0.0
        out.append(0.1 + diff + spec)
    return out
```

```typescript
function phong(n: number, shine: number): number[] {
  // 半円の面を真上から見る。光は右上 45 度から
  const lx = Math.sqrt(0.5);
  const ly = Math.sqrt(0.5);
  const out: number[] = [];
  for (let i = 0; i < n; i++) {
    const a = Math.PI * i / (n - 1);
    const nx = Math.cos(a);
    const ny = Math.sin(a);
    const dot = nx * lx + ny * ly;
    const diff = 0.5 * Math.max(0.0, dot);
    const ry = 2 * dot * ny - ly;
    const spec = dot > 0 ? 0.6 * Math.pow(Math.max(0.0, ry), shine) : 0.0;
    out.push(0.1 + diff + spec);
  }
  return out;
}
```

```cpp
#include <algorithm>
#include <cmath>
#include <numbers>
#include <vector>

std::vector<double> phong(int n, int shine) {
    // 半円の面を真上から見る。光は右上 45 度から
    double lx = std::sqrt(0.5);
    double ly = std::sqrt(0.5);
    std::vector<double> out;
    for (int i = 0; i < n; i++) {
        double a = std::numbers::pi * i / (n - 1);
        double nx = std::cos(a);
        double ny = std::sin(a);
        double dot = nx * lx + ny * ly;
        double diff = 0.5 * std::max(0.0, dot);
        double ry = 2 * dot * ny - ly;
        double spec = dot > 0 ? 0.6 * std::pow(std::max(0.0, ry), shine) : 0.0;
        out.push_back(0.1 + diff + spec);
    }
    return out;
}
```

```rust
fn phong(n: i32, shine: i32) -> Vec<f64> {
    // 半円の面を真上から見る。光は右上 45 度から
    let lx = 0.5_f64.sqrt();
    let ly = 0.5_f64.sqrt();
    let mut out: Vec<f64> = vec![];
    for i in 0..n {
        let a = std::f64::consts::PI * i as f64 / (n - 1) as f64;
        let nx = a.cos();
        let ny = a.sin();
        let dot = nx * lx + ny * ly;
        let diff = 0.5 * 0.0_f64.max(dot);
        let ry = 2.0 * dot * ny - ly;
        let spec = if dot > 0.0 { 0.6 * 0.0_f64.max(ry).powf(shine as f64) } else { 0.0 };
        out.push(0.1 + diff + spec);
    }
    out
}
```

```csharp
static List<double> Phong(int n, int shine)
{
    // 半円の面を真上から見る。光は右上 45 度から
    double lx = Math.Sqrt(0.5);
    double ly = Math.Sqrt(0.5);
    var @out = new List<double>();
    for (int i = 0; i < n; i++)
    {
        double a = Math.PI * i / (n - 1);
        double nx = Math.Cos(a);
        double ny = Math.Sin(a);
        double dot = nx * lx + ny * ly;
        double diff = 0.5 * Math.Max(0.0, dot);
        double ry = 2 * dot * ny - ly;
        double spec = dot > 0 ? 0.6 * Math.Pow(Math.Max(0.0, ry), shine) : 0.0;
        @out.Add(0.1 + diff + spec);
    }
    return @out;
}
```
