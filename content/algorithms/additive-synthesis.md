---
name: 加算合成
category: 音響・信号処理
subcategory: 音声合成・分析
complexity: "1 標本が O(倍音の数)"
summary: 正弦波を何本も足し合わせ、倍音の混ぜ方で好きな音色を作る。
---

## 概要

1822 年、フーリエは、どんなくり返しの波も正弦波の足し算で書けることを示した。逆に、足していけば好きな波が作れることになる。パイプオルガンは何百年も前から、長さの違う管を混ぜて音色を作っていた。計算機の音作りの、いちばん初めの方法でもある。

## 仕組み

1. 基本の高さの正弦波を用意する
2. 2 倍、3 倍…の高さの波を、決めた大きさで足す
3. 大きさの組み合わせを変えると、音色が変わる

## 特性・トレードオフ

- **例**: 奇数倍を 1/n の大きさで足すと、四角い波に近づく
- **弱点**: 本数が多いと計算が重い

## 実装例

`additive([100,0,33,0,20,0,14,0,11],64)` の結果は `[0,0.4619,0.7899,0.9197,0.8838,0.7808,0.7104,0.7173,0.7778,0.8329,0.8386,0.797,0.7488,0.7362,0.7687,0.8173,0.84,0.8173,0.7687,0.7362,0.7488,0.797,0.83…`(図と同じ入力)。

```python
import math

def additive(amp: list[int], n: int) -> list[float]:
    out = [0.0] * n
    for k in range(len(amp)):
        if amp[k] == 0:
            continue
        for t in range(n):
            v = amp[k] / 100 * math.sin(2 * math.pi * (k + 1) * t / n)
            out[t] += v
    return out
```

```typescript
function additive(amp: number[], n: number): number[] {
  const out = Array<number>(n).fill(0.0);
  for (let k = 0; k < amp.length; k++) {
    if (amp[k] === 0) {
      continue;
    }
    for (let t = 0; t < n; t++) {
      const v = amp[k] / 100 * Math.sin(2 * Math.PI * (k + 1) * t / n);
      out[t] += v;
    }
  }
  return out;
}
```

```cpp
#include <cmath>
#include <numbers>
#include <vector>

std::vector<double> additive(const std::vector<int>& amp, int n) {
    std::vector<double> out(n, 0.0);
    for (int k = 0; k < (int)amp.size(); k++) {
        if (amp[k] == 0) {
            continue;
        }
        for (int t = 0; t < n; t++) {
            double v = amp[k] / 100.0 * std::sin(2 * std::numbers::pi * (k + 1) * t / n);
            out[t] += v;
        }
    }
    return out;
}
```

```rust
fn additive(amp: &[i32], n: i32) -> Vec<f64> {
    let mut out = vec![0.0_f64; n as usize];
    for k in 0..amp.len() as i32 {
        if amp[k as usize] == 0 {
            continue;
        }
        for t in 0..n {
            let v = amp[k as usize] as f64 / 100.0 * (2.0 * std::f64::consts::PI * (k + 1) as f64 * t as f64 / n as f64).sin();
            out[t as usize] += v;
        }
    }
    out
}
```

```csharp
static List<double> Additive(List<int> amp, int n)
{
    List<double> @out = Enumerable.Repeat(0.0, n).ToList();
    for (int k = 0; k < amp.Count; k++)
    {
        if (amp[k] == 0)
        {
            continue;
        }
        for (int t = 0; t < n; t++)
        {
            double v = amp[k] / 100.0 * Math.Sin(2 * Math.PI * (k + 1) * t / n);
            @out[t] += v;
        }
    }
    return @out;
}
```
