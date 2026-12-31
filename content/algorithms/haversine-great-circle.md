---
name: 大円距離(ハーバーサインの公式)
category: 計算幾何
subcategory: 凸包・多角形
complexity: O(1)
summary: 地球の上の 2 点の間の、いちばん短い道の長さを、緯度と経度だけから求める。
---

## 概要

地図の上で定規を当てても、丸い地球の本当の距離にはならない。船乗りは三角関数の表を使って計算していたが、近い 2 点では、ふつうの式だと桁が足りなくなった。1805 年ごろから、差の半分の角の 2 乗を使う「ハーバーサイン」の表が作られ、近くても遠くても正しく出せるようになった。

## 仕組み

1. 緯度と経度の差の、半分を出す
2. h = sin²(緯度の差 ÷ 2) + cos × cos × sin²(経度の差 ÷ 2)
3. 距離 = 2 × 半径 × arcsin(√h)

## 特性・トレードオフ

- **地図で見ると**: 最短の道が、北へふくらんだ曲線に見える
- **もっと正確に**: 地球が少しつぶれた形であることも考える方法がある

## 実装例

`greatCircle([[35.7,139.7],[51.5,-0.1],[40.7,-74],[-33.9,151.2]])` の結果は `[9557.636,10848.9304,7830.9026,5572.8049,16994.718,15991.3741]`(図と同じ入力)。

```python
import math

def great_circle(city: list[list[float]]) -> list[float]:
    out: list[float] = []
    rad = math.pi / 180
    for i in range(len(city)):
        for j in range(i + 1, len(city)):
            a = city[i][0] * rad
            b = city[j][0] * rad
            u = math.sin((b - a) / 2)
            v = math.sin((city[j][1] - city[i][1]) * rad / 2)
            h = u * u + math.cos(a) * math.cos(b) * v * v
            d = 2 * 6371 * math.asin(math.sqrt(h))
            out.append(d)
    return out
```

```typescript
function greatCircle(city: number[][]): number[] {
  const out: number[] = [];
  const rad = Math.PI / 180;
  for (let i = 0; i < city.length; i++) {
    for (let j = i + 1; j < city.length; j++) {
      const a = city[i][0] * rad;
      const b = city[j][0] * rad;
      const u = Math.sin((b - a) / 2);
      const v = Math.sin((city[j][1] - city[i][1]) * rad / 2);
      const h = u * u + Math.cos(a) * Math.cos(b) * v * v;
      const d = 2 * 6371 * Math.asin(Math.sqrt(h));
      out.push(d);
    }
  }
  return out;
}
```

```cpp
#include <cmath>
#include <numbers>
#include <vector>

std::vector<double> greatCircle(const std::vector<std::vector<double>>& city) {
    std::vector<double> out;
    double rad = std::numbers::pi / 180;
    for (int i = 0; i < (int)city.size(); i++) {
        for (int j = i + 1; j < (int)city.size(); j++) {
            double a = city[i][0] * rad;
            double b = city[j][0] * rad;
            double u = std::sin((b - a) / 2);
            double v = std::sin((city[j][1] - city[i][1]) * rad / 2);
            double h = u * u + std::cos(a) * std::cos(b) * v * v;
            double d = 2 * 6371 * std::asin(std::sqrt(h));
            out.push_back(d);
        }
    }
    return out;
}
```

```rust
fn great_circle(city: &[Vec<f64>]) -> Vec<f64> {
    let mut out: Vec<f64> = vec![];
    let rad = std::f64::consts::PI / 180.0;
    for i in 0..city.len() as i32 {
        for j in i + 1..city.len() as i32 {
            let a = city[i as usize][0] * rad;
            let b = city[j as usize][0] * rad;
            let u = ((b - a) / 2.0).sin();
            let v = ((city[j as usize][1] - city[i as usize][1]) * rad / 2.0).sin();
            let h = u * u + a.cos() * b.cos() * v * v;
            let d = (2 * 6371) as f64 * h.sqrt().asin();
            out.push(d);
        }
    }
    out
}
```

```csharp
static List<double> GreatCircle(List<List<double>> city)
{
    var @out = new List<double>();
    double rad = Math.PI / 180;
    for (int i = 0; i < city.Count; i++)
    {
        for (int j = i + 1; j < city.Count; j++)
        {
            double a = city[i][0] * rad;
            double b = city[j][0] * rad;
            double u = Math.Sin((b - a) / 2);
            double v = Math.Sin((city[j][1] - city[i][1]) * rad / 2);
            double h = u * u + Math.Cos(a) * Math.Cos(b) * v * v;
            double d = 2 * 6371 * Math.Asin(Math.Sqrt(h));
            @out.Add(d);
        }
    }
    return @out;
}
```
