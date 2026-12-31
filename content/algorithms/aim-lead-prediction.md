---
name: 偏差撃ち(先を読む射撃)
category: キャラクターAI・空間AI
subcategory: ビヘイビア制御
complexity: O(1)
summary: 相手と弾が同じ時刻に着く点を 2 次方程式で求め、動く相手の少し先を撃つ。
---

## 概要

動く相手のいまの場所を狙うと、弾が着くころには通り過ぎている。第 2 次大戦の高射砲では、この計算を歯車の機械が行っていた。相手の位置と速さ、弾の速さから「t 秒後の相手までの距離 = 弾の速さ × t」を解けば、当たる点が正確に決まる。

## 仕組み

1. 相手の動きを p + v t とする
2. |p + v t| = 弾の速さ × t を 2 乗して、t の 2 次方程式にする
3. 小さい方の正の t を使い、その時刻の相手の位置を狙う

## 特性・トレードオフ

- **解がないとき**: 相手が弾より速く逃げている
- **手加減**: わざと少しずらすと、避けられる敵になる

## 実装例

`leadShot([2,8],[1.5,-0.4],2.5)` の結果は `[8.2345,6.3375]`(図と同じ入力)。

```python
import math

def lead_shot(p: list[float], v: list[float], speed: float) -> list[float]:
    a = v[0] * v[0] + v[1] * v[1] - speed * speed
    b = 2 * (p[0] * v[0] + p[1] * v[1])
    c = p[0] * p[0] + p[1] * p[1]
    d = b * b - 4 * a * c
    if d < 0:
        return [0.0, 0.0]
    t = (-b - math.sqrt(d)) / (2 * a)
    hit = [p[0] + v[0] * t, p[1] + v[1] * t]
    return hit
```

```typescript
function leadShot(p: number[], v: number[], speed: number): number[] {
  const a = v[0] * v[0] + v[1] * v[1] - speed * speed;
  const b = 2 * (p[0] * v[0] + p[1] * v[1]);
  const c = p[0] * p[0] + p[1] * p[1];
  const d = b * b - 4 * a * c;
  if (d < 0) {
    return [0.0, 0.0];
  }
  const t = (-b - Math.sqrt(d)) / (2 * a);
  const hit = [p[0] + v[0] * t, p[1] + v[1] * t];
  return hit;
}
```

```cpp
#include <cmath>
#include <vector>

std::vector<double> leadShot(const std::vector<double>& p, const std::vector<double>& v, double speed) {
    double a = v[0] * v[0] + v[1] * v[1] - speed * speed;
    double b = 2 * (p[0] * v[0] + p[1] * v[1]);
    double c = p[0] * p[0] + p[1] * p[1];
    double d = b * b - 4 * a * c;
    if (d < 0) {
        return std::vector<double>{0.0, 0.0};
    }
    double t = (-b - std::sqrt(d)) / (2 * a);
    std::vector<double> hit = {p[0] + v[0] * t, p[1] + v[1] * t};
    return hit;
}
```

```rust
fn lead_shot(p: &[f64], v: &[f64], speed: f64) -> Vec<f64> {
    let a = v[0] * v[0] + v[1] * v[1] - speed * speed;
    let b = 2.0 * (p[0] * v[0] + p[1] * v[1]);
    let c = p[0] * p[0] + p[1] * p[1];
    let d = b * b - 4.0 * a * c;
    if d < 0.0 {
        return vec![0.0, 0.0];
    }
    let t = (-b - d.sqrt()) / (2.0 * a);
    let hit = vec![p[0] + v[0] * t, p[1] + v[1] * t];
    hit
}
```

```csharp
static List<double> LeadShot(List<double> p, List<double> v, double speed)
{
    double a = v[0] * v[0] + v[1] * v[1] - speed * speed;
    double b = 2 * (p[0] * v[0] + p[1] * v[1]);
    double c = p[0] * p[0] + p[1] * p[1];
    double d = b * b - 4 * a * c;
    if (d < 0)
    {
        return new List<double> { 0.0, 0.0 };
    }
    double t = (-b - Math.Sqrt(d)) / (2 * a);
    var hit = new List<double> { p[0] + v[0] * t, p[1] + v[1] * t };
    return hit;
}
```
