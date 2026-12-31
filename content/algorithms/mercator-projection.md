---
name: メルカトル図法
category: 計算幾何
subcategory: 凸包・多角形
complexity: O(1)
summary: 丸い地球を、角度が正しいまま平らな地図に写す。同じ方位へ進み続ける道が、まっすぐな線になる。
---

## 概要

1569 年、メルカトルは、船が羅針盤の向きを一定に保って進む道が直線になる地図を作った。緯度が高くなるほど横に引き伸ばされるので、縦も同じだけ伸ばせば角度が保たれる。式が分かったのは 30 年後で、いまのウェブの地図も、この図法で世界を四角いタイルに分けている。

## 仕組み

1. 経度は、そのまま横の位置にする
2. 緯度 φ は、log(tan(45° + φ ÷ 2)) を縦の位置にする
3. 緯度が高いほど、1 / cos φ 倍に大きく見える

## 特性・トレードオフ

- **正しい物**: 角度と、小さな形
- **正しくない物**: 広さ。グリーンランドがアフリカほどに見える

## 実装例

`mercator([0,15,30,45,60,75])` の結果は `[0,0.2648,0.5493,0.8814,1.317,2.0276]`(図と同じ入力)。

```python
import math

def mercator(lat: list[float]) -> list[float]:
    out: list[float] = []
    for a in lat:
        r = a * math.pi / 180
        out.append(math.log(math.tan(math.pi / 4 + r / 2)))
    return out
```

```typescript
function mercator(lat: number[]): number[] {
  const out: number[] = [];
  for (const a of lat) {
    const r = a * Math.PI / 180;
    out.push(Math.log(Math.tan(Math.PI / 4 + r / 2)));
  }
  return out;
}
```

```cpp
#include <cmath>
#include <numbers>
#include <vector>

std::vector<double> mercator(const std::vector<double>& lat) {
    std::vector<double> out;
    for (double a : lat) {
        double r = a * std::numbers::pi / 180;
        out.push_back(std::log(std::tan(std::numbers::pi / 4 + r / 2)));
    }
    return out;
}
```

```rust
fn mercator(lat: &[f64]) -> Vec<f64> {
    let mut out: Vec<f64> = vec![];
    for &a in lat {
        let r = a * std::f64::consts::PI / 180.0;
        out.push((std::f64::consts::PI / 4.0 + r / 2.0).tan().ln());
    }
    out
}
```

```csharp
static List<double> Mercator(List<double> lat)
{
    var @out = new List<double>();
    foreach (double a in lat)
    {
        double r = a * Math.PI / 180;
        @out.Add(Math.Log(Math.Tan(Math.PI / 4 + r / 2)));
    }
    return @out;
}
```
