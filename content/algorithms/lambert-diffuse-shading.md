---
name: ランバート反射(拡散光)
category: CG・3Dレンダリング
subcategory: ライティング・シェーディング
complexity: "1 点が O(1)"
summary: 面の向きと光の向きの内積だけで明るさを決め、紙や石のような、つやのない面の陰影を作る。
---

## 概要

1760 年、ランバートは「斜めから当たる光は、広い面に散らばるので暗くなる」と式に書いた。光が真上なら 1、横からなら 0。この cos は 2 つの向きの内積そのものなので、計算は掛け算 3 回で済む。計算機で描く立体の陰影は、ここから始まった。

## 仕組み

1. 面の外向きの向き n と、光への向き l を長さ 1 にする
2. 内積 n・l を求める。負なら 0 にする
3. 面の色に掛ける

## 特性・トレードオフ

- **計算量**: 1 点に掛け算が数回
- **性質**: 見る場所を変えても、明るさは変わらない

## 実装例

`lambert(12,0.9)` の結果は `[0.6216,0.8171,0.9464,0.9991,0.9708,0.8638,0.6869,0.4543,0.1849,0,0,0]`(図と同じ入力)。

```python
import math

def lambert(n: int, light: float) -> list[float]:
    lx = math.cos(light)
    ly = math.sin(light)
    out: list[float] = []
    for i in range(n):
        a = math.pi * i / (n - 1)
        nx = math.cos(a)
        ny = math.sin(a)
        v = max(0.0, nx * lx + ny * ly)
        out.append(v)
    return out
```

```typescript
function lambert(n: number, light: number): number[] {
  const lx = Math.cos(light);
  const ly = Math.sin(light);
  const out: number[] = [];
  for (let i = 0; i < n; i++) {
    const a = Math.PI * i / (n - 1);
    const nx = Math.cos(a);
    const ny = Math.sin(a);
    const v = Math.max(0.0, nx * lx + ny * ly);
    out.push(v);
  }
  return out;
}
```

```cpp
#include <algorithm>
#include <cmath>
#include <numbers>
#include <vector>

std::vector<double> lambert(int n, double light) {
    double lx = std::cos(light);
    double ly = std::sin(light);
    std::vector<double> out;
    for (int i = 0; i < n; i++) {
        double a = std::numbers::pi * i / (n - 1);
        double nx = std::cos(a);
        double ny = std::sin(a);
        double v = std::max(0.0, nx * lx + ny * ly);
        out.push_back(v);
    }
    return out;
}
```

```rust
fn lambert(n: i32, light: f64) -> Vec<f64> {
    let lx = light.cos();
    let ly = light.sin();
    let mut out: Vec<f64> = vec![];
    for i in 0..n {
        let a = std::f64::consts::PI * i as f64 / (n - 1) as f64;
        let nx = a.cos();
        let ny = a.sin();
        let v = 0.0_f64.max(nx * lx + ny * ly);
        out.push(v);
    }
    out
}
```

```csharp
static List<double> Lambert(int n, double light)
{
    double lx = Math.Cos(light);
    double ly = Math.Sin(light);
    var @out = new List<double>();
    for (int i = 0; i < n; i++)
    {
        double a = Math.PI * i / (n - 1);
        double nx = Math.Cos(a);
        double ny = Math.Sin(a);
        double v = Math.Max(0.0, nx * lx + ny * ly);
        @out.Add(v);
    }
    return @out;
}
```
