---
name: 射影勾配法
category: 最適化・確率的手法
subcategory: 厳密最適化
complexity: O(回数)
summary: 下る向きに 1 歩進み、入ってよい場所の外へ出たら、いちばん近い中の点へ戻す。これをくり返すだけの方法。
---

## 概要

「合計は 1 以下」「どれも 0 以上」のような決まりがあると、ただ坂を下るだけでは外へ出てしまう。1964 年ごろ、ゴールドスタインやレビチンたちは、出たら戻すだけでも、正しい答えに着くことを示した。戻す計算が簡単な形(円や箱)では、とても手軽で速い。

## 仕組み

1. 坂の向きに 1 歩下る
2. 場所の外なら、いちばん近い中の点へ戻す
3. 動かなくなったら終わり

## 特性・トレードオフ

- **戻す計算**: 円なら、中心からの長さを縮めるだけ。箱なら、端で止めるだけ
- **向く問題**: 戻す計算がすぐできる形のとき

## 実装例

`projected([-0.8,-0.3],0.18)` の結果は `[0.8152,0.5792]`(図と同じ入力)。

```python
import math

def projected(start: list[float], step: float) -> list[float]:
    x = start[0]
    y = start[1]
    for t in range(1, 15):
        # (x − 2)² + 2(y − 1)² を、半径 1 の円の中で小さくする
        gx = 2 * (x - 2)
        gy = 4 * (y - 1)
        x -= step * gx
        y -= step * gy
        r = math.hypot(x, y)
        if r > 1:
            x /= r
            y /= r
    return [x, y]
```

```typescript
function projected(start: number[], step: number): number[] {
  let x = start[0];
  let y = start[1];
  for (let t = 1; t <= 14; t++) {
    // (x − 2)² + 2(y − 1)² を、半径 1 の円の中で小さくする
    const gx = 2 * (x - 2);
    const gy = 4 * (y - 1);
    x -= step * gx;
    y -= step * gy;
    const r = Math.hypot(x, y);
    if (r > 1) {
      x /= r;
      y /= r;
    }
  }
  return [x, y];
}
```

```cpp
#include <cmath>
#include <vector>

std::vector<double> projected(const std::vector<double>& start, double step) {
    double x = start[0];
    double y = start[1];
    for (int t = 1; t <= 14; t++) {
        // (x − 2)² + 2(y − 1)² を、半径 1 の円の中で小さくする
        double gx = 2 * (x - 2);
        double gy = 4 * (y - 1);
        x -= step * gx;
        y -= step * gy;
        double r = std::hypot(x, y);
        if (r > 1) {
            x /= r;
            y /= r;
        }
    }
    return std::vector<double>{x, y};
}
```

```rust
fn projected(start: &[f64], step: f64) -> Vec<f64> {
    let mut x = start[0];
    let mut y = start[1];
    for t in 1..=14 {
        // (x − 2)² + 2(y − 1)² を、半径 1 の円の中で小さくする
        let gx = 2.0 * (x - 2.0);
        let gy = 4.0 * (y - 1.0);
        x -= step * gx;
        y -= step * gy;
        let r = x.hypot(y);
        if r > 1.0 {
            x /= r;
            y /= r;
        }
    }
    vec![x, y]
}
```

```csharp
static List<double> Projected(List<double> start, double step)
{
    double x = start[0];
    double y = start[1];
    for (int t = 1; t <= 14; t++)
    {
        // (x − 2)² + 2(y − 1)² を、半径 1 の円の中で小さくする
        double gx = 2 * (x - 2);
        double gy = 4 * (y - 1);
        x -= step * gx;
        y -= step * gy;
        double r = Math.Sqrt(x * x + y * y);
        if (r > 1)
        {
            x /= r;
            y /= r;
        }
    }
    return new List<double> { x, y };
}
```
