---
name: オイラー角とジンバルロック
category: CG・3Dレンダリング
subcategory: アニメーション
complexity: O(1)
summary: 向きを 3 つの角度で表すと、真ん中の角が 90° のとき 2 つの軸が重なり、回せる向きが 1 つ減ってしまう。
---

## 概要

18 世紀にオイラーは、どんな向きも 3 回の回転で表せることを示した。だが、輪を 3 つ重ねた姿勢の計器では、真ん中の輪が 90° 回ると、外と内の輪が重なってしまう。アポロ計画の宇宙船でも、この向きを避けて飛ぶ必要があった。いまは四元数を使って避けることが多い。

## 仕組み

1. 3 つの角度の順に、x・y・z の軸で回す
2. 真ん中の角を増やしていく
3. 外の軸と内の軸の、なす角を測る
4. 90° で重なり、3 つ目の自由がなくなる

## 特性・トレードオフ

- **避け方**: 四元数で覚える、角度の順番を変える、真上を向かせない

## 実装例

`gimbal([0,20,45,70,85,90,110])` の結果は `[1,0.9397,0.7071,0.342,0.0872,0,0.342]`(図と同じ入力)。

```python
import math

def gimbal(mid: list[float]) -> list[float]:
    out: list[float] = []
    for deg in mid:
        b = deg * math.pi / 180
        # 外の軸 = z、内の軸 = 真ん中の角だけ倒れた x
        ax = math.cos(b)
        az = -math.sin(b)
        free = math.sqrt(1 - az * az)
        out.append(free)
    return out
```

```typescript
function gimbal(mid: number[]): number[] {
  const out: number[] = [];
  for (const deg of mid) {
    const b = deg * Math.PI / 180;
    // 外の軸 = z、内の軸 = 真ん中の角だけ倒れた x
    const ax = Math.cos(b);
    const az = -Math.sin(b);
    const free = Math.sqrt(1 - az * az);
    out.push(free);
  }
  return out;
}
```

```cpp
#include <cmath>
#include <numbers>
#include <vector>

std::vector<double> gimbal(const std::vector<double>& mid) {
    std::vector<double> out;
    for (double deg : mid) {
        double b = deg * std::numbers::pi / 180;
        // 外の軸 = z、内の軸 = 真ん中の角だけ倒れた x
        double ax = std::cos(b);
        double az = -std::sin(b);
        double free = std::sqrt(1 - az * az);
        out.push_back(free);
    }
    return out;
}
```

```rust
fn gimbal(mid: &[f64]) -> Vec<f64> {
    let mut out: Vec<f64> = vec![];
    for &deg in mid {
        let b = deg * std::f64::consts::PI / 180.0;
        // 外の軸 = z、内の軸 = 真ん中の角だけ倒れた x
        let ax = b.cos();
        let az = -b.sin();
        let free = (1.0 - az * az).sqrt();
        out.push(free);
    }
    out
}
```

```csharp
static List<double> Gimbal(List<double> mid)
{
    var @out = new List<double>();
    foreach (double deg in mid)
    {
        double b = deg * Math.PI / 180;
        // 外の軸 = z、内の軸 = 真ん中の角だけ倒れた x
        double ax = Math.Cos(b);
        double az = -Math.Sin(b);
        double free = Math.Sqrt(1 - az * az);
        @out.Add(free);
    }
    return @out;
}
```
