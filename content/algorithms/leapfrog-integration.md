---
name: 蛙とび法
category: 数値計算
subcategory: 数値積分・微分方程式
complexity: "1 歩が O(1)"
summary: 場所と速度を半歩ずつずらして交互に進め、時間を逆にたどれるほど正確に動かす。
---

## 概要

場所と速度を同じ時刻で計算すると、どちらかの情報が古くなる。速度を半歩先の時刻に置けば、いつも「ちょうど真ん中の時刻の速度」で場所を動かせる。同じ手間で正確さが 1 段上がり、逆向きに計算すると元に戻る。星の動きや分子の計算の標準。

## 仕組み

1. 速度を半歩だけ進めておく
2. その速度で場所を 1 歩、新しい場所の力で速度を 1 歩進める
3. 最後に速度を半歩戻して、時刻をそろえる

## 特性・トレードオフ

- **正確さ**: 2 次。エネルギーが長く保たれる
- **仲間**: ベルレ法と、同じ軌道になる

## 実装例

`leapfrog(0.15,60)` の結果は `[0.5625,0.5541,-0.9833,0.4536]`(図と同じ入力)。

```python
import math

def leapfrog(h: float, steps: int) -> list[float]:
    x = 1.0
    y = 0.0
    vx = 0.0
    vy = 0.8
    r3 = math.sqrt(x * x + y * y)
    r3 = r3 * r3 * r3
    vx -= h * x / r3 / 2
    vy -= h * y / r3 / 2
    for i in range(1, steps + 1):
        x += h * vx
        y += h * vy
        r3 = math.sqrt(x * x + y * y)
        r3 = r3 * r3 * r3
        vx -= h * x / r3
        vy -= h * y / r3
    # 半歩先の速度を戻す
    return [x, y, vx + h * x / r3 / 2, vy + h * y / r3 / 2]
```

```typescript
function leapfrog(h: number, steps: number): number[] {
  let x = 1.0;
  let y = 0.0;
  let vx = 0.0;
  let vy = 0.8;
  let r3 = Math.sqrt(x * x + y * y);
  r3 = r3 * r3 * r3;
  vx -= h * x / r3 / 2;
  vy -= h * y / r3 / 2;
  for (let i = 1; i <= steps; i++) {
    x += h * vx;
    y += h * vy;
    r3 = Math.sqrt(x * x + y * y);
    r3 = r3 * r3 * r3;
    vx -= h * x / r3;
    vy -= h * y / r3;
  }
  // 半歩先の速度を戻す
  return [x, y, vx + h * x / r3 / 2, vy + h * y / r3 / 2];
}
```

```cpp
#include <cmath>
#include <vector>

std::vector<double> leapfrog(double h, int steps) {
    double x = 1.0;
    double y = 0.0;
    double vx = 0.0;
    double vy = 0.8;
    double r3 = std::sqrt(x * x + y * y);
    r3 = r3 * r3 * r3;
    vx -= h * x / r3 / 2;
    vy -= h * y / r3 / 2;
    for (int i = 1; i <= steps; i++) {
        x += h * vx;
        y += h * vy;
        r3 = std::sqrt(x * x + y * y);
        r3 = r3 * r3 * r3;
        vx -= h * x / r3;
        vy -= h * y / r3;
    }
    // 半歩先の速度を戻す
    return std::vector<double>{x, y, vx + h * x / r3 / 2, vy + h * y / r3 / 2};
}
```

```rust
fn leapfrog(h: f64, steps: i32) -> Vec<f64> {
    let mut x: f64 = 1.0;
    let mut y: f64 = 0.0;
    let mut vx: f64 = 0.0;
    let mut vy: f64 = 0.8;
    let mut r3 = (x * x + y * y).sqrt();
    r3 = r3 * r3 * r3;
    vx -= h * x / r3 / 2.0;
    vy -= h * y / r3 / 2.0;
    for i in 1..=steps {
        x += h * vx;
        y += h * vy;
        r3 = (x * x + y * y).sqrt();
        r3 = r3 * r3 * r3;
        vx -= h * x / r3;
        vy -= h * y / r3;
    }
    // 半歩先の速度を戻す
    vec![x, y, vx + h * x / r3 / 2.0, vy + h * y / r3 / 2.0]
}
```

```csharp
static List<double> Leapfrog(double h, int steps)
{
    double x = 1.0;
    double y = 0.0;
    double vx = 0.0;
    double vy = 0.8;
    double r3 = Math.Sqrt(x * x + y * y);
    r3 = r3 * r3 * r3;
    vx -= h * x / r3 / 2;
    vy -= h * y / r3 / 2;
    for (int i = 1; i <= steps; i++)
    {
        x += h * vx;
        y += h * vy;
        r3 = Math.Sqrt(x * x + y * y);
        r3 = r3 * r3 * r3;
        vx -= h * x / r3;
        vy -= h * y / r3;
    }
    // 半歩先の速度を戻す
    return new List<double> { x, y, vx + h * x / r3 / 2, vy + h * y / r3 / 2 };
}
```
