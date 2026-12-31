---
name: 円についての反転
category: 計算幾何
subcategory: 分割統治・走査
complexity: O(点の数)
summary: 円の中と外を入れ替える写し方。円は円か直線に写るので、円の難しい問題が直線の問題に変わる。
---

## 概要

紀元前 3 世紀のアポロニウスの「3 つの円に接する円を描け」という問いは、長い間とても手の込んだ作図が要った。1820 年代にシュタイナーたちが、中と外を入れ替える写し方を考えると、円が直線に変わって、すぐに解けるようになった。ポアンカレの丸い宇宙の図でも使われる。

## 仕組み

1. 中心からの向きは変えない
2. 距離 d を r² ÷ d に替える
3. 円の上の点は動かない。中心は、限りなく遠くへ行く
4. 2 回くり返すと、元に戻る

## 特性・トレードオフ

- **円が写ると**: 中心を通らない円は円に、通る円は直線になる
- **角度**: 交わる角の大きさは変わらない

## 実装例

`inversion(2)` の結果は `[[2,-15.1915],[2,-7.4641],[2,-4.8284],[2,-3.4641],[2,-2.6065],[2,-2],[2,-1.5347],[2,-1.1547],[2,-0.8284],[2,-0.5359],[2,-0.2633],[2,0],[2,0.2633],[2,0…`(図と同じ入力)。

```python
import math

def inversion(r: float) -> list[list[float]]:
    out: list[list[float]] = []
    for k in range(1, 24):
        # 中心を通る、半径 1 の円の上の点
        t = math.pi + k * math.pi / 12
        x = 1 + math.cos(t)
        y = math.sin(t)
        d2 = x * x + y * y
        out.append([x * r * r / d2, y * r * r / d2])
    return out
```

```typescript
function inversion(r: number): number[][] {
  const out: number[][] = [];
  for (let k = 1; k < 24; k++) {
    // 中心を通る、半径 1 の円の上の点
    const t = Math.PI + k * Math.PI / 12;
    const x = 1 + Math.cos(t);
    const y = Math.sin(t);
    const d2 = x * x + y * y;
    out.push([x * r * r / d2, y * r * r / d2]);
  }
  return out;
}
```

```cpp
#include <cmath>
#include <numbers>
#include <vector>

std::vector<std::vector<double>> inversion(double r) {
    std::vector<std::vector<double>> out;
    for (int k = 1; k < 24; k++) {
        // 中心を通る、半径 1 の円の上の点
        double t = std::numbers::pi + k * std::numbers::pi / 12;
        double x = 1 + std::cos(t);
        double y = std::sin(t);
        double d2 = x * x + y * y;
        out.push_back(std::vector<double>{x * r * r / d2, y * r * r / d2});
    }
    return out;
}
```

```rust
fn inversion(r: f64) -> Vec<Vec<f64>> {
    let mut out: Vec<Vec<f64>> = vec![];
    for k in 1..24 {
        // 中心を通る、半径 1 の円の上の点
        let t = std::f64::consts::PI + k as f64 * std::f64::consts::PI / 12.0;
        let x = 1.0 + t.cos();
        let y = t.sin();
        let d2 = x * x + y * y;
        out.push(vec![x * r * r / d2, y * r * r / d2]);
    }
    out
}
```

```csharp
static List<List<double>> Inversion(double r)
{
    var @out = new List<List<double>>();
    for (int k = 1; k < 24; k++)
    {
        // 中心を通る、半径 1 の円の上の点
        double t = Math.PI + k * Math.PI / 12;
        double x = 1 + Math.Cos(t);
        double y = Math.Sin(t);
        double d2 = x * x + y * y;
        @out.Add(new List<double> { x * r * r / d2, y * r * r / d2 });
    }
    return @out;
}
```
