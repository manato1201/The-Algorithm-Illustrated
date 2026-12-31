---
name: 等パワークロスフェード
category: 音響・信号処理
subcategory: 音響効果・DSP
complexity: "1 標本が O(1)"
summary: "2 つの音を切り替えるとき、sin と cos の割合で混ぜて、途中で小さく聞こえないようにする。"
---

## 概要

音量をまっすぐ下げながら別の音をまっすぐ上げると、真ん中で音が小さく感じられる。関係のない 2 つの音を足したときの強さは、割合の 2 乗の和で決まるからだ。sin² + cos² = 1 を使えば、いつも同じ強さになる。左右の音の振り分けも、同じ考えで行う。

## 仕組み

1. 切り替えの進み具合を 0〜90 度の角度に直す
2. 消える音に cos、現れる音に sin を掛ける
3. 2 乗の和が、いつも 1 になる

## 特性・トレードオフ

- **使い分け**: 似た音どうし(同じ曲)なら、まっすぐ混ぜる方がよい
- **使いどころ**: 曲のつなぎ、ゲームの音楽の切り替え、左右の定位

## 実装例

`crossfade(10)` の結果は `[[1,1],[0.82,1],[0.68,1],[0.58,1],[0.52,1],[0.5,1],[0.52,1],[0.58,1],[0.68,1],[0.82,1],[1,1]]`(図と同じ入力)。

```python
import math

def crossfade(parts: int) -> list[list[float]]:
    out: list[list[float]] = []
    for k in range(parts + 1):
        t = k / parts
        a = math.cos(t * math.pi / 2)
        b = math.sin(t * math.pi / 2)
        out.append([(1 - t) * (1 - t) + t * t, a * a + b * b])
    return out
```

```typescript
function crossfade(parts: number): number[][] {
  const out: number[][] = [];
  for (let k = 0; k <= parts; k++) {
    const t = k / parts;
    const a = Math.cos(t * Math.PI / 2);
    const b = Math.sin(t * Math.PI / 2);
    out.push([(1 - t) * (1 - t) + t * t, a * a + b * b]);
  }
  return out;
}
```

```cpp
#include <cmath>
#include <numbers>
#include <vector>

std::vector<std::vector<double>> crossfade(int parts) {
    std::vector<std::vector<double>> out;
    for (int k = 0; k <= parts; k++) {
        double t = (double)k / parts;
        double a = std::cos(t * std::numbers::pi / 2);
        double b = std::sin(t * std::numbers::pi / 2);
        out.push_back(std::vector<double>{(1 - t) * (1 - t) + t * t, a * a + b * b});
    }
    return out;
}
```

```rust
fn crossfade(parts: i32) -> Vec<Vec<f64>> {
    let mut out: Vec<Vec<f64>> = vec![];
    for k in 0..=parts {
        let t = k as f64 / parts as f64;
        let a = (t * std::f64::consts::PI / 2.0).cos();
        let b = (t * std::f64::consts::PI / 2.0).sin();
        out.push(vec![(1.0 - t) * (1.0 - t) + t * t, a * a + b * b]);
    }
    out
}
```

```csharp
static List<List<double>> Crossfade(int parts)
{
    var @out = new List<List<double>>();
    for (int k = 0; k <= parts; k++)
    {
        double t = (double)k / parts;
        double a = Math.Cos(t * Math.PI / 2);
        double b = Math.Sin(t * Math.PI / 2);
        @out.Add(new List<double> { (1 - t) * (1 - t) + t * t, a * a + b * b });
    }
    return @out;
}
```
