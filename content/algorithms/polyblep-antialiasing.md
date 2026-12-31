---
name: PolyBLEP
category: 音響・信号処理
subcategory: 音声合成・分析
complexity: "1 標本が O(1)"
summary: のこぎり波の急な段差のまわりだけを小さな曲線で丸め、耳ざわりな折り返しの音を減らす。
---

## 概要

計算機で急な段差のある波を作ると、本当はないはずの低い音が混ざる(折り返し雑音)。段差に、あらかじめ計算した「帯域を限った段差」を足せば消えるが、表が必要になる。2007 年ごろ、段差の前後 1 標本だけを 2 次式で直す簡単な方法が示され、広く使われるようになった。

## 仕組み

1. 位相を進めて、ふつうののこぎり波を作る
2. 段差の直後と直前の 1 標本だけを見つける
3. 段差からの距離を使った 2 次式で、値を直す

## 特性・トレードオフ

- **計算量**: 段差のまわりだけなので、ほとんど増えない
- **使いどころ**: ソフトウェアのシンセサイザー

## 実装例

`sawBlep(0.14,30)` の結果は `[0,-0.72,-0.44,-0.16,0.12,0.4,0.68,0.2253,-0.7396,-0.48,-0.2,0.08,0.36,0.64,0.4098,-0.7184,-0.52,-0.24,0.04,0.32,0.6,0.5535,-0.6563,-0.56,-0.28,0,0.28…`(図と同じ入力)。

```python
def saw_blep(step: float, n: int) -> list[float]:
    out: list[float] = []
    phase = 0.0
    for i in range(n):
        v = 2 * phase - 1
        near = False
        if phase < step:
            d = phase / step
            v -= 2 * d - d * d - 1
            near = True
        elif phase > 1 - step:
            d = (phase - 1) / step
            v -= d * d + 2 * d + 1
            near = True
        out.append(v)
        phase += step
        if phase >= 1:
            phase -= 1
    return out
```

```typescript
function sawBlep(step: number, n: number): number[] {
  const out: number[] = [];
  let phase = 0.0;
  for (let i = 0; i < n; i++) {
    let v = 2 * phase - 1;
    let near = false;
    if (phase < step) {
      const d = phase / step;
      v -= 2 * d - d * d - 1;
      near = true;
    } else if (phase > 1 - step) {
      const d = (phase - 1) / step;
      v -= d * d + 2 * d + 1;
      near = true;
    }
    out.push(v);
    phase += step;
    if (phase >= 1) {
      phase -= 1;
    }
  }
  return out;
}
```

```cpp
#include <vector>

std::vector<double> sawBlep(double step, int n) {
    std::vector<double> out;
    double phase = 0.0;
    for (int i = 0; i < n; i++) {
        double v = 2 * phase - 1;
        bool near_ = false;
        if (phase < step) {
            double d = phase / step;
            v -= 2 * d - d * d - 1;
            near_ = true;
        } else if (phase > 1 - step) {
            double d = (phase - 1) / step;
            v -= d * d + 2 * d + 1;
            near_ = true;
        }
        out.push_back(v);
        phase += step;
        if (phase >= 1) {
            phase -= 1.0;
        }
    }
    return out;
}
```

```rust
fn saw_blep(step: f64, n: i32) -> Vec<f64> {
    let mut out: Vec<f64> = vec![];
    let mut phase: f64 = 0.0;
    for i in 0..n {
        let mut v = 2.0 * phase - 1.0;
        let mut near = false;
        if phase < step {
            let d = phase / step;
            v -= 2.0 * d - d * d - 1.0;
            near = true;
        } else if phase > 1.0 - step {
            let d = (phase - 1.0) / step;
            v -= d * d + 2.0 * d + 1.0;
            near = true;
        }
        out.push(v);
        phase += step;
        if phase >= 1.0 {
            phase -= 1.0;
        }
    }
    out
}
```

```csharp
static List<double> SawBlep(double step, int n)
{
    var @out = new List<double>();
    double phase = 0.0;
    for (int i = 0; i < n; i++)
    {
        double v = 2 * phase - 1;
        bool near = false;
        if (phase < step)
        {
            double d = phase / step;
            v -= 2 * d - d * d - 1;
            near = true;
        }
        else if (phase > 1 - step)
        {
            double d = (phase - 1) / step;
            v -= d * d + 2 * d + 1;
            near = true;
        }
        @out.Add(v);
        phase += step;
        if (phase >= 1)
        {
            phase -= 1.0;
        }
    }
    return @out;
}
```
