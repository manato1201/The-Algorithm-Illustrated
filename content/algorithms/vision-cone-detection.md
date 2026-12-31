---
name: 視野の扇形の判定
category: キャラクターAI・空間AI
subcategory: 空間認識・知覚
complexity: "1 体が O(1)"
summary: 内積だけで「前を向いた扇形の中にいるか」を調べ、角度を求める関数を使わずに見えたかを決める。
---

## 概要

敵が真後ろの相手に気づくのは不自然だ。角度を求めて比べればよいが、逆三角関数は重く、角度の折り返しの扱いも間違えやすい。向きと相手への矢印の内積は、角度が小さいほど大きくなる。それを「視野の半分の cos」と比べるだけで、同じ判定ができる。

## 仕組み

1. 敵から相手への矢印を求める。遠すぎれば見えない
2. 敵の向きとの内積を、長さで割る
3. 視野の半分の cos より大きければ、扇形の中

## 特性・トレードオフ

- **計算量**: 掛け算が数回だけ
- **仕上げ**: この後で、壁にさえぎられていないかを調べる

## 実装例

`visionCone([[7,5],[8,2],[3,7],[6,8],[1,3],[10,6.4]],6,0.7071)` の結果は `[1,0,0,1,0,0]`(図と同じ入力)。

```python
import math

def vision_cone(who: list[list[float]], far: float, limit: float) -> list[int]:
    # 敵は (4, 4) にいて、右上 (0.8, 0.6) を向いている
    out: list[int] = []
    ex = 4.0
    ey = 4.0
    fx = 0.8
    fy = 0.6
    for x, y in who:
        dx = x - ex
        dy = y - ey
        d = math.hypot(dx, dy)
        c = (dx * fx + dy * fy) / d
        out.append(1 if d <= far and c >= limit else 0)
    return out
```

```typescript
function visionCone(who: number[][], far: number, limit: number): number[] {
  // 敵は (4, 4) にいて、右上 (0.8, 0.6) を向いている
  const out: number[] = [];
  const ex = 4.0;
  const ey = 4.0;
  const fx = 0.8;
  const fy = 0.6;
  for (const [x, y] of who) {
    const dx = x - ex;
    const dy = y - ey;
    const d = Math.hypot(dx, dy);
    const c = (dx * fx + dy * fy) / d;
    out.push(d <= far && c >= limit ? 1 : 0);
  }
  return out;
}
```

```cpp
#include <cmath>
#include <vector>

std::vector<int> visionCone(const std::vector<std::vector<double>>& who, double far_, double limit) {
    // 敵は (4, 4) にいて、右上 (0.8, 0.6) を向いている
    std::vector<int> out;
    double ex = 4.0;
    double ey = 4.0;
    double fx = 0.8;
    double fy = 0.6;
    for (const auto& item : who) {
        double x = item[0], y = item[1];
        double dx = x - ex;
        double dy = y - ey;
        double d = std::hypot(dx, dy);
        double c = (dx * fx + dy * fy) / d;
        out.push_back(d <= far_ && c >= limit ? 1 : 0);
    }
    return out;
}
```

```rust
fn vision_cone(who: &[Vec<f64>], far: f64, limit: f64) -> Vec<i32> {
    // 敵は (4, 4) にいて、右上 (0.8, 0.6) を向いている
    let mut out: Vec<i32> = vec![];
    let ex = 4.0;
    let ey = 4.0;
    let fx = 0.8;
    let fy = 0.6;
    for item in who {
        let (x, y) = (item[0], item[1]);
        let dx = x - ex;
        let dy = y - ey;
        let d = dx.hypot(dy);
        let c = (dx * fx + dy * fy) / d;
        out.push(if d <= far && c >= limit { 1 } else { 0 });
    }
    out
}
```

```csharp
static List<int> VisionCone(List<List<double>> who, double far, double limit)
{
    // 敵は (4, 4) にいて、右上 (0.8, 0.6) を向いている
    var @out = new List<int>();
    double ex = 4.0;
    double ey = 4.0;
    double fx = 0.8;
    double fy = 0.6;
    foreach (var item in who)
    {
        double x = item[0], y = item[1];
        double dx = x - ex;
        double dy = y - ey;
        double d = Math.Sqrt(dx * dx + dy * dy);
        double c = (dx * fx + dy * fy) / d;
        @out.Add(d <= far && c >= limit ? 1 : 0);
    }
    return @out;
}
```
