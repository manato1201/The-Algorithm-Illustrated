---
name: SPSA(2 回だけ測る勾配)
category: 最適化・確率的手法
subcategory: 進化的・確率的手法
complexity: "1 歩に測定 2 回"
summary: つまみが何個あっても、全部を同時にでたらめに揺らした 2 回の測定だけで、下る向きを見積もる。
---

## 概要

つまみが 100 個ある機械を調整するとき、1 つずつ動かして傾きを測ると、1 歩に 200 回も測らなければならない。1992 年、スポールは、全部を同時に ± に揺らして 2 回測るだけでも、平均すれば正しい向きに進むことを示した。測るのに時間やお金がかかる場面で、とても役に立つ。

## 仕組み

1. つまみごとに、+1 か −1 をくじで決める
2. その向きに少し進んだ所と、逆の所の 2 回を測る
3. 差を、つまみごとの ± で割って傾きとする
4. 少し下る。歩幅と揺らす幅は、だんだん小さくする

## 特性・トレードオフ

- **長所**: つまみの数が増えても、測る回数が変わらない
- **注意**: 1 歩ごとの向きは、かなり大ざっぱ

## 実装例

`spsa([4.2,3.4],60,8)` の結果は `[1.0157,-0.4903]`(図と同じ入力)。

```python
import math

def spsa(start: list[float], steps: int, seed: int) -> list[float]:
    x = start[0]
    y = start[1]
    s = seed
    for t in range(1, steps + 1):
        s = s * 16807 % 2147483647
        u = 1 if s // 64 % 2 == 0 else -1
        s = s * 16807 % 2147483647
        v = 1 if s // 64 % 2 == 0 else -1
        c = 0.4 / math.pow(t, 0.1)
        a = 0.9 / math.pow(t + 5, 0.6)
        px = x + c * u
        py = y + c * v
        qx = x - c * u
        qy = y - c * v
        s = s * 16807 % 2147483647
        n1 = (s / 2147483647 - 0.5) * 0.2
        s = s * 16807 % 2147483647
        n2 = (s / 2147483647 - 0.5) * 0.2
        hi = (px - 1) * (px - 1) + 1.6 * (py + 0.5) * (py + 0.5) + n1
        lo = (qx - 1) * (qx - 1) + 1.6 * (qy + 0.5) * (qy + 0.5) + n2
        g = (hi - lo) / (2 * c)
        x -= a * g * u
        y -= a * g * v
    return [x, y]
```

```typescript
function spsa(start: number[], steps: number, seed: number): number[] {
  let x = start[0];
  let y = start[1];
  let s = seed;
  for (let t = 1; t <= steps; t++) {
    s = (s * 16807) % 2147483647;
    const u = Math.floor(s / 64) % 2 === 0 ? 1 : -1;
    s = (s * 16807) % 2147483647;
    const v = Math.floor(s / 64) % 2 === 0 ? 1 : -1;
    const c = 0.4 / Math.pow(t, 0.1);
    const a = 0.9 / Math.pow(t + 5, 0.6);
    const px = x + c * u;
    const py = y + c * v;
    const qx = x - c * u;
    const qy = y - c * v;
    s = (s * 16807) % 2147483647;
    const n1 = (s / 2147483647 - 0.5) * 0.2;
    s = (s * 16807) % 2147483647;
    const n2 = (s / 2147483647 - 0.5) * 0.2;
    const hi = (px - 1) * (px - 1) + 1.6 * (py + 0.5) * (py + 0.5) + n1;
    const lo = (qx - 1) * (qx - 1) + 1.6 * (qy + 0.5) * (qy + 0.5) + n2;
    const g = (hi - lo) / (2 * c);
    x -= a * g * u;
    y -= a * g * v;
  }
  return [x, y];
}
```

```cpp
#include <cmath>
#include <vector>

std::vector<double> spsa(const std::vector<double>& start, long long steps, long long seed) {
    double x = start[0];
    double y = start[1];
    long long s = seed;
    for (long long t = 1; t <= steps; t++) {
        s = s * 16807 % 2147483647;
        long long u = s / 64 % 2 == 0 ? 1 : -1;
        s = s * 16807 % 2147483647;
        long long v = s / 64 % 2 == 0 ? 1 : -1;
        double c = 0.4 / std::pow(t, 0.1);
        double a = 0.9 / std::pow(t + 5, 0.6);
        double px = x + c * u;
        double py = y + c * v;
        double qx = x - c * u;
        double qy = y - c * v;
        s = s * 16807 % 2147483647;
        double n1 = (s / 2147483647.0 - 0.5) * 0.2;
        s = s * 16807 % 2147483647;
        double n2 = (s / 2147483647.0 - 0.5) * 0.2;
        double hi = (px - 1) * (px - 1) + 1.6 * (py + 0.5) * (py + 0.5) + n1;
        double lo = (qx - 1) * (qx - 1) + 1.6 * (qy + 0.5) * (qy + 0.5) + n2;
        double g = (hi - lo) / (2 * c);
        x -= a * g * u;
        y -= a * g * v;
    }
    return std::vector<double>{x, y};
}
```

```rust
fn spsa(start: &[f64], steps: i64, seed: i64) -> Vec<f64> {
    let mut x = start[0];
    let mut y = start[1];
    let mut s = seed;
    for t in 1..=steps {
        s = s * 16807 % 2147483647;
        let u = if s / 64 % 2 == 0 { 1 } else { -1 };
        s = s * 16807 % 2147483647;
        let v = if s / 64 % 2 == 0 { 1 } else { -1 };
        let c = 0.4 / (t as f64).powf(0.1);
        let a = 0.9 / ((t + 5) as f64).powf(0.6);
        let px = x + c * u as f64;
        let py = y + c * v as f64;
        let qx = x - c * u as f64;
        let qy = y - c * v as f64;
        s = s * 16807 % 2147483647;
        let n1 = (s as f64 / 2147483647.0 - 0.5) * 0.2;
        s = s * 16807 % 2147483647;
        let n2 = (s as f64 / 2147483647.0 - 0.5) * 0.2;
        let hi = (px - 1.0) * (px - 1.0) + 1.6 * (py + 0.5) * (py + 0.5) + n1;
        let lo = (qx - 1.0) * (qx - 1.0) + 1.6 * (qy + 0.5) * (qy + 0.5) + n2;
        let g = (hi - lo) / (2.0 * c);
        x -= a * g * u as f64;
        y -= a * g * v as f64;
    }
    vec![x, y]
}
```

```csharp
static List<double> Spsa(List<double> start, long steps, long seed)
{
    double x = start[0];
    double y = start[1];
    long s = seed;
    for (long t = 1; t <= steps; t++)
    {
        s = s * 16807 % 2147483647;
        long u = s / 64 % 2 == 0 ? 1 : -1;
        s = s * 16807 % 2147483647;
        long v = s / 64 % 2 == 0 ? 1 : -1;
        double c = 0.4 / Math.Pow(t, 0.1);
        double a = 0.9 / Math.Pow(t + 5, 0.6);
        double px = x + c * u;
        double py = y + c * v;
        double qx = x - c * u;
        double qy = y - c * v;
        s = s * 16807 % 2147483647;
        double n1 = (s / 2147483647.0 - 0.5) * 0.2;
        s = s * 16807 % 2147483647;
        double n2 = (s / 2147483647.0 - 0.5) * 0.2;
        double hi = (px - 1) * (px - 1) + 1.6 * (py + 0.5) * (py + 0.5) + n1;
        double lo = (qx - 1) * (qx - 1) + 1.6 * (qy + 0.5) * (qy + 0.5) + n2;
        double g = (hi - lo) / (2 * c);
        x -= a * g * u;
        y -= a * g * v;
    }
    return new List<double> { x, y };
}
```
