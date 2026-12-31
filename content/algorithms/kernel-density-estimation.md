---
name: カーネル密度推定
category: 機械学習
subcategory: 教師なし学習
complexity: O(n × 調べる点の数)
summary: データの 1 つ 1 つに小さな山を置いて足し合わせ、なめらかな分布を描く。
---

## 概要

ヒストグラムは、区切りの位置を少しずらすだけで形が変わってしまう。データの場所に同じ形の小さな山を置いて全部足せば、区切りがいらない。山の幅を広げるとなめらかに、狭めると細かくなる。1950 年代の終わりに生まれた。

## 仕組み

1. データ 1 つにつき、幅 h の山を置く
2. 全部の山を足して、個数で割る
3. 幅を変えて、分布の形を見る

## 特性・トレードオフ

- **幅の選び方**: 広すぎるとつぶれ、狭すぎると、とげとげになる
- **計算量**: 点の数 × データの数。近くだけ足せば速い

## 実装例

`density([2,2.5,3,6,6.5,7,7.5,9],0.7,21)` の結果は `[0.0013,0.0116,0.0524,0.128,0.1804,0.1521,0.0755,0.0236,0.0236,0.0763,0.1593,0.2117,0.1956,0.1338,0.0921,0.0797,0.0502,0.0164,0.0026,0.0002,0]`(図と同じ入力)。

```python
import math

def density(data: list[float], h: float, cells: int) -> list[float]:
    out = [0.0] * cells
    n = len(data)
    for i in range(n):
        for k in range(cells):
            u = (k * 0.6 - data[i]) / h
            out[k] += math.exp(-u * u / 2) / (h * math.sqrt(2 * math.pi) * n)
    return out
```

```typescript
function density(data: number[], h: number, cells: number): number[] {
  const out: number[] = Array<number>(cells).fill(0.0);
  const n = data.length;
  for (let i = 0; i < n; i++) {
    for (let k = 0; k < cells; k++) {
      const u = (k * 0.6 - data[i]) / h;
      out[k] += Math.exp(-u * u / 2) / (h * Math.sqrt(2 * Math.PI) * n);
    }
  }
  return out;
}
```

```cpp
#include <cmath>
#include <numbers>
#include <vector>

std::vector<double> density(const std::vector<double>& data, double h, int cells) {
    std::vector<double> out(cells, 0.0);
    int n = (int)data.size();
    for (int i = 0; i < n; i++) {
        for (int k = 0; k < cells; k++) {
            double u = (k * 0.6 - data[i]) / h;
            out[k] += std::exp(-u * u / 2) / (h * std::sqrt(2 * std::numbers::pi) * n);
        }
    }
    return out;
}
```

```rust
fn density(data: &[f64], h: f64, cells: i32) -> Vec<f64> {
    let mut out = vec![0.0_f64; cells as usize];
    let n = data.len() as i32;
    for i in 0..n {
        for k in 0..cells {
            let u = (k as f64 * 0.6 - data[i as usize]) / h;
            out[k as usize] += (-u * u / 2.0).exp() / (h * (2.0 * std::f64::consts::PI).sqrt() * n as f64);
        }
    }
    out
}
```

```csharp
static List<double> Density(List<double> data, double h, int cells)
{
    List<double> @out = Enumerable.Repeat(0.0, cells).ToList();
    int n = data.Count;
    for (int i = 0; i < n; i++)
    {
        for (int k = 0; k < cells; k++)
        {
            double u = (k * 0.6 - data[i]) / h;
            @out[k] += Math.Exp(-u * u / 2) / (h * Math.Sqrt(2 * Math.PI) * n);
        }
    }
    return @out;
}
```
