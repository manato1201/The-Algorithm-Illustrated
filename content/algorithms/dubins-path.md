---
name: ドゥビンス曲線
category: 制御・ロボティクス
subcategory: 経路計画
complexity: O(1)
summary: 後ろに下がれず、急に曲がれない車の最短の道が、必ず「曲がる・直進・曲がる」などの 6 通りになることを使う。
---

## 概要

1957 年、ドゥビンスは、曲がる半径に限りがある点の最短の道は、円弧と直線を 3 つつないだものだけだと証明した。6 通りの長さを計算して比べればよい。飛行機や無人の船のように、止まれず、その場で向きを変えられない乗り物の道に使われる。

## 仕組み

1. 出発点と目標のそれぞれの左右に、曲がる円を置く
2. 6 通りの組み合わせごとに、円弧と直線の長さを計算する
3. いちばん短いものを選ぶ

## 特性・トレードオフ

- **組み合わせ**: 左直左・右直右・左直右・右直左・左右左・右左右
- **発展**: 後ろにも下がれる車なら 48 通り(リーズ・シェップ曲線)

## 実装例

`dubins([0,0,90],[6,2,-90])` の結果は `7.6137`(図と同じ入力)。

```python
import math

def turn_to(from_: float, to: float, left: bool) -> float:
    d = to - from_ if left else from_ - to
    while d < -1e-9:
        d += 2 * math.pi
    while d >= 2 * math.pi - 1e-9:
        d -= 2 * math.pi
    return max(0.0, d)


def dubins(a: list[int], b: list[int]) -> float:
    ta = a[2] * math.pi / 180
    tb = b[2] * math.pi / 180
    best = 1e18
    for sa in [1, -1]:
        for sb in [1, -1]:
            # 半径 1 の円の中心
            ax = a[0] - sa * math.sin(ta)
            ay = a[1] + sa * math.cos(ta)
            bx = b[0] - sb * math.sin(tb)
            by = b[1] + sb * math.cos(tb)
            d = math.hypot(bx - ax, by - ay)
            base = math.atan2(by - ay, bx - ax)
            len_ = d
            th = base
            if sa != sb:
                if d < 2:
                    continue
                len_ = math.sqrt(d * d - 4)
                th = base + sa * math.asin(2 / d)
            p = turn_to(ta, th, sa > 0)
            q = turn_to(th, tb, sb > 0)
            total = p + len_ + q
            if total < best:
                best = total
    return best
```

```typescript
function turnTo(from: number, to: number, left: boolean): number {
  let d = left ? to - from : from - to;
  while (d < -1e-9) {
    d += 2 * Math.PI;
  }
  while (d >= 2 * Math.PI - 1e-9) {
    d -= 2 * Math.PI;
  }
  return Math.max(0.0, d);
}

function dubins(a: number[], b: number[]): number {
  const ta = a[2] * Math.PI / 180;
  const tb = b[2] * Math.PI / 180;
  let best = 1e18;
  for (const sa of [1, -1]) {
    for (const sb of [1, -1]) {
      // 半径 1 の円の中心
      const ax = a[0] - sa * Math.sin(ta);
      const ay = a[1] + sa * Math.cos(ta);
      const bx = b[0] - sb * Math.sin(tb);
      const by = b[1] + sb * Math.cos(tb);
      const d = Math.hypot(bx - ax, by - ay);
      const base = Math.atan2(by - ay, bx - ax);
      let len = d;
      let th = base;
      if (sa !== sb) {
        if (d < 2) {
          continue;
        }
        len = Math.sqrt(d * d - 4);
        th = base + sa * Math.asin(2 / d);
      }
      const p = turnTo(ta, th, sa > 0);
      const q = turnTo(th, tb, sb > 0);
      const total = p + len + q;
      if (total < best) {
        best = total;
      }
    }
  }
  return best;
}
```

```cpp
#include <algorithm>
#include <cmath>
#include <numbers>
#include <vector>

double turnTo(double from, double to, bool left) {
    double d = left ? to - from : from - to;
    while (d < -1e-9) {
        d += 2 * std::numbers::pi;
    }
    while (d >= 2 * std::numbers::pi - 1e-9) {
        d -= 2 * std::numbers::pi;
    }
    return std::max(0.0, d);
}

double dubins(const std::vector<int>& a, const std::vector<int>& b) {
    double ta = a[2] * std::numbers::pi / 180;
    double tb = b[2] * std::numbers::pi / 180;
    double best = 1e18;
    for (int sa : std::vector<int>{1, -1}) {
        for (int sb : std::vector<int>{1, -1}) {
            // 半径 1 の円の中心
            double ax = a[0] - sa * std::sin(ta);
            double ay = a[1] + sa * std::cos(ta);
            double bx = b[0] - sb * std::sin(tb);
            double by = b[1] + sb * std::cos(tb);
            double d = std::hypot(bx - ax, by - ay);
            double base = std::atan2(by - ay, bx - ax);
            double len = d;
            double th = base;
            if (sa != sb) {
                if (d < 2) {
                    continue;
                }
                len = std::sqrt(d * d - 4);
                th = base + sa * std::asin(2 / d);
            }
            double p = turnTo(ta, th, sa > 0);
            double q = turnTo(th, tb, sb > 0);
            double total = p + len + q;
            if (total < best) {
                best = total;
            }
        }
    }
    return best;
}
```

```rust
fn turn_to(from: f64, to: f64, left: bool) -> f64 {
    let mut d = if left { to - from } else { from - to };
    while d < -1e-9 {
        d += 2.0 * std::f64::consts::PI;
    }
    while d >= 2.0 * std::f64::consts::PI - 1e-9 {
        d -= 2.0 * std::f64::consts::PI;
    }
    0.0_f64.max(d)
}

fn dubins(a: &[i32], b: &[i32]) -> f64 {
    let ta = a[2] as f64 * std::f64::consts::PI / 180.0;
    let tb = b[2] as f64 * std::f64::consts::PI / 180.0;
    let mut best: f64 = 1e18;
    for sa in vec![1, -1] {
        for sb in vec![1, -1] {
            // 半径 1 の円の中心
            let ax = a[0] as f64 - sa as f64 * ta.sin();
            let ay = a[1] as f64 + sa as f64 * ta.cos();
            let bx = b[0] as f64 - sb as f64 * tb.sin();
            let by = b[1] as f64 + sb as f64 * tb.cos();
            let d = (bx - ax).hypot(by - ay);
            let base = (by - ay).atan2(bx - ax);
            let mut len = d;
            let mut th = base;
            if sa != sb {
                if d < 2.0 {
                    continue;
                }
                len = (d * d - 4.0).sqrt();
                th = base + sa as f64 * (2.0 / d).asin();
            }
            let p = turn_to(ta, th, sa > 0);
            let q = turn_to(th, tb, sb > 0);
            let total = p + len + q;
            if total < best {
                best = total;
            }
        }
    }
    best
}
```

```csharp
static double TurnTo(double from, double to, bool left)
{
    double d = left ? to - from : from - to;
    while (d < -1e-9)
    {
        d += 2 * Math.PI;
    }
    while (d >= 2 * Math.PI - 1e-9)
    {
        d -= 2 * Math.PI;
    }
    return Math.Max(0.0, d);
}

static double Dubins(List<int> a, List<int> b)
{
    double ta = a[2] * Math.PI / 180;
    double tb = b[2] * Math.PI / 180;
    double best = 1e18;
    foreach (int sa in new List<int> { 1, -1 }) {
        foreach (int sb in new List<int> { 1, -1 }) {
            // 半径 1 の円の中心
            double ax = a[0] - sa * Math.Sin(ta);
            double ay = a[1] + sa * Math.Cos(ta);
            double bx = b[0] - sb * Math.Sin(tb);
            double by = b[1] + sb * Math.Cos(tb);
            double d = Math.Sqrt((bx - ax) * (bx - ax) + (by - ay) * (by - ay));
            double @base = Math.Atan2(by - ay, bx - ax);
            double len = d;
            double th = @base;
            if (sa != sb)
            {
                if (d < 2)
                {
                    continue;
                }
                len = Math.Sqrt(d * d - 4);
                th = @base + sa * Math.Asin(2 / d);
            }
            double p = TurnTo(ta, th, sa > 0);
            double q = TurnTo(th, tb, sb > 0);
            double total = p + len + q;
            if (total < best)
            {
                best = total;
            }
        }
    }
    return best;
}
```
