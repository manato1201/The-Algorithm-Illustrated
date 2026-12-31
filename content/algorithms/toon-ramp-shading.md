---
name: トゥーンシェーディング
category: CG・3Dレンダリング
subcategory: ライティング・シェーディング
complexity: "1 点が O(1)"
summary: なめらかな明るさを 2〜3 段に切り分け、アニメのような塗り分けの影を作る。
---

## 概要

本物そっくりに描くだけが絵ではない。1998 年ごろ、手描きのアニメと立体を混ぜる研究の中で、明るさを段の表で引き直すだけの方法が広まった。境目の位置と幅を絵描きが決められるので、「影の色を絵の具で選ぶ」ような使い方ができる。

## 仕組み

1. ふつうに、面の向きと光の内積を求める
2. 明るさを、段の表で引き直す(暗・中・明)
3. 境目は、少しだけ幅を持たせてなめらかにする

## 特性・トレードオフ

- **輪郭線**: 裏返した少し大きい形を黒で描く、向きの急な所を探す
- **調整**: 影に別の色を混ぜると、くすまない

## 実装例

`toon(24,[0.35,0.8],0.04)` の結果は `[0.2,0.2,0.2,0.6,0.6,0.6,0.6,0.9196,1,1,1,1,1,1,1,1,0.9196,0.6,0.6,0.6,0.6,0.2,0.2,0.2]`(図と同じ入力)。

```python
import math

def toon(n: int, edge: list[float], soft: float) -> list[float]:
    out: list[float] = []
    for i in range(n):
        v = max(0.0, math.sin(math.pi * i / (n - 1)))
        c = 0.2
        for e in edge:
            t = max(0.0, min(1.0, (v - e + soft) / (2 * soft)))
            c += 0.4 * t * t * (3 - 2 * t)
        out.append(math.floor(c * 1e6 + 0.5) / 1e6)
    return out
```

```typescript
function toon(n: number, edge: number[], soft: number): number[] {
  const out: number[] = [];
  for (let i = 0; i < n; i++) {
    const v = Math.max(0.0, Math.sin(Math.PI * i / (n - 1)));
    let c = 0.2;
    for (const e of edge) {
      const t = Math.max(0.0, Math.min(1.0, (v - e + soft) / (2 * soft)));
      c += 0.4 * t * t * (3 - 2 * t);
    }
    out.push(Math.round(c * 1e6) / 1e6);
  }
  return out;
}
```

```cpp
#include <algorithm>
#include <cmath>
#include <numbers>
#include <vector>

std::vector<double> toon(int n, const std::vector<double>& edge, double soft) {
    std::vector<double> out;
    for (int i = 0; i < n; i++) {
        double v = std::max(0.0, std::sin(std::numbers::pi * i / (n - 1)));
        double c = 0.2;
        for (double e : edge) {
            double t = std::max(0.0, std::min(1.0, (v - e + soft) / (2 * soft)));
            c += 0.4 * t * t * (3 - 2 * t);
        }
        out.push_back((int)std::floor(c * 1e6 + 0.5) / 1e6);
    }
    return out;
}
```

```rust
fn toon(n: i32, edge: &[f64], soft: f64) -> Vec<f64> {
    let mut out: Vec<f64> = vec![];
    for i in 0..n {
        let v = 0.0_f64.max((std::f64::consts::PI * i as f64 / (n - 1) as f64).sin());
        let mut c: f64 = 0.2;
        for &e in edge {
            let t = 0.0_f64.max(1.0_f64.min((v - e + soft) / (2.0 * soft)));
            c += 0.4 * t * t * (3.0 - 2.0 * t);
        }
        out.push(((c * 1e6 + 0.5).floor() as i32) as f64 / 1e6);
    }
    out
}
```

```csharp
static List<double> Toon(int n, List<double> edge, double soft)
{
    var @out = new List<double>();
    for (int i = 0; i < n; i++)
    {
        double v = Math.Max(0.0, Math.Sin(Math.PI * i / (n - 1)));
        double c = 0.2;
        foreach (double e in edge)
        {
            double t = Math.Max(0.0, Math.Min(1.0, (v - e + soft) / (2 * soft)));
            c += 0.4 * t * t * (3 - 2 * t);
        }
        @out.Add((int)Math.Floor(c * 1e6 + 0.5) / 1e6);
    }
    return @out;
}
```
