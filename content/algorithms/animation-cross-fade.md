---
name: アニメーションのクロスフェード
category: CG・3Dレンダリング
subcategory: アニメーション
complexity: "1 コマが O(関節の数)"
summary: "2 つの動きを同時に進め、割合を少しずつ移して、歩きから走りへなめらかにつなぐ。"
---

## 概要

動きを切り替えた瞬間に、体が飛んだように見えてしまう。短い間だけ両方の動きを計算し、関節の角度を混ぜれば目立たない。ただし、足の着く時刻がずれていると、混ぜたときに足がすべる。2 つの動きの「足が着く時」をそろえておくのが、きれいに見せるこつ。

## 仕組み

1. 切り替えが始まったら、両方の動きを進める
2. 割合を 0 から 1 へ、なめらかに動かす
3. 関節ごとに角度を混ぜる

## 特性・トレードオフ

- **時間の目安**: 0.1〜0.3 秒
- **足のすべり**: 1 歩の長さを、割合で合わせて防ぐ

## 実装例

`crossFade(36,12,12)` の結果は `[0,8.5724,16.1054,21.6856,24.6362,24.5996,21.5802,15.9441,8.3747,-0.2102,-8.7696,-16.2656,-21.7894,-25.0609,-25.5695,-21.8976,-12.6724,2.518,22.0446,4…`(図と同じ入力)。

```python
import math

def cross_fade(steps: int, from_: int, during: int) -> list[float]:
    out: list[float] = []
    phase = 0.0
    for t in range(steps):
        u = max(0.0, min(1.0, (t - from_) / during))
        w = u * u * (3 - 2 * u)
        walk = 25 * math.sin(phase)
        run = 55 * math.sin(phase + 0.3) + 10
        out.append(walk * (1 - w) + run * w)
        phase += 0.35 * (1 - w) + 0.6 * w
    return out
```

```typescript
function crossFade(steps: number, from: number, during: number): number[] {
  const out: number[] = [];
  let phase = 0.0;
  for (let t = 0; t < steps; t++) {
    const u = Math.max(0.0, Math.min(1.0, (t - from) / during));
    const w = u * u * (3 - 2 * u);
    const walk = 25 * Math.sin(phase);
    const run = 55 * Math.sin(phase + 0.3) + 10;
    out.push(walk * (1 - w) + run * w);
    phase += 0.35 * (1 - w) + 0.6 * w;
  }
  return out;
}
```

```cpp
#include <algorithm>
#include <cmath>
#include <vector>

std::vector<double> crossFade(int steps, int from, int during) {
    std::vector<double> out;
    double phase = 0.0;
    for (int t = 0; t < steps; t++) {
        double u = std::max(0.0, std::min(1.0, (double)(t - from) / during));
        double w = u * u * (3 - 2 * u);
        double walk = 25 * std::sin(phase);
        double run = 55 * std::sin(phase + 0.3) + 10;
        out.push_back(walk * (1 - w) + run * w);
        phase += 0.35 * (1 - w) + 0.6 * w;
    }
    return out;
}
```

```rust
fn cross_fade(steps: i32, from: i32, during: i32) -> Vec<f64> {
    let mut out: Vec<f64> = vec![];
    let mut phase: f64 = 0.0;
    for t in 0..steps {
        let u = 0.0_f64.max(1.0_f64.min((t - from) as f64 / during as f64));
        let w = u * u * (3.0 - 2.0 * u);
        let walk = 25.0 * phase.sin();
        let run = 55.0 * (phase + 0.3).sin() + 10.0;
        out.push(walk * (1.0 - w) + run * w);
        phase += 0.35 * (1.0 - w) + 0.6 * w;
    }
    out
}
```

```csharp
static List<double> CrossFade(int steps, int from, int during)
{
    var @out = new List<double>();
    double phase = 0.0;
    for (int t = 0; t < steps; t++)
    {
        double u = Math.Max(0.0, Math.Min(1.0, (double)(t - from) / during));
        double w = u * u * (3 - 2 * u);
        double walk = 25 * Math.Sin(phase);
        double run = 55 * Math.Sin(phase + 0.3) + 10;
        @out.Add(walk * (1 - w) + run * w);
        phase += 0.35 * (1 - w) + 0.6 * w;
    }
    return @out;
}
```
