---
name: ラインハルトのトーンマッピング
category: CG・3Dレンダリング
subcategory: ライティング・シェーディング
complexity: "1 画素が O(1)"
summary: x ÷ (1 + x) で、どんなに明るい光も 1 より小さく収め、明るい所の模様を残す。
---

## 概要

太陽と日かげの明るさは 10 万倍も違うのに、画面は数百倍しか表せない。1 を超えた所を切り捨てると、空が真っ白につぶれる。2002 年、ラインハルトたちは、写真の現像の考えから、暗い所はそのまま、明るい所ほど強く縮める簡単な式を示した。

## 仕組み

1. 画面の明るさの(対数の)平均を求める
2. 平均がちょうどよい灰色になるように倍率を掛ける
3. x ÷ (1 + x) で 0〜1 に収める

## 特性・トレードオフ

- **性質**: 暗い所はほぼそのまま、明るさの順は変わらない
- **弱点**: 全体がやや眠い色になる(映画風の曲線で補う)

## 実装例

`reinhard([0.02,0.05,0.1,0.3,0.6,1,2,5,12,40],0.18)` の結果は `[0.0046,0.0114,0.0225,0.0645,0.1211,0.1868,0.3148,0.5346,0.7338,0.9019]`(図と同じ入力)。

```python
import math

def reinhard(light: list[float], key: float) -> list[float]:
    log_sum = 0.0
    for v in light:
        log_sum += math.log(v + 0.0001)
    mean = math.exp(log_sum / len(light))
    out: list[float] = []
    for i in range(len(light)):
        x = light[i] * key / mean
        out.append(x / (1 + x))
    return out
```

```typescript
function reinhard(light: number[], key: number): number[] {
  let logSum = 0.0;
  for (const v of light) {
    logSum += Math.log(v + 0.0001);
  }
  const mean = Math.exp(logSum / light.length);
  const out: number[] = [];
  for (let i = 0; i < light.length; i++) {
    const x = light[i] * key / mean;
    out.push(x / (1 + x));
  }
  return out;
}
```

```cpp
#include <cmath>
#include <vector>

std::vector<double> reinhard(const std::vector<double>& light, double key) {
    double logSum = 0.0;
    for (double v : light) {
        logSum += std::log(v + 0.0001);
    }
    double mean = std::exp(logSum / (int)light.size());
    std::vector<double> out;
    for (int i = 0; i < (int)light.size(); i++) {
        double x = light[i] * key / mean;
        out.push_back(x / (1 + x));
    }
    return out;
}
```

```rust
fn reinhard(light: &[f64], key: f64) -> Vec<f64> {
    let mut log_sum: f64 = 0.0;
    for &v in light {
        log_sum += (v + 0.0001).ln();
    }
    let mean = (log_sum / (light.len() as i32) as f64).exp();
    let mut out: Vec<f64> = vec![];
    for i in 0..light.len() as i32 {
        let x = light[i as usize] * key / mean;
        out.push(x / (1.0 + x));
    }
    out
}
```

```csharp
static List<double> Reinhard(List<double> light, double key)
{
    double logSum = 0.0;
    foreach (double v in light)
    {
        logSum += Math.Log(v + 0.0001);
    }
    double mean = Math.Exp(logSum / light.Count);
    var @out = new List<double>();
    for (int i = 0; i < light.Count; i++)
    {
        double x = light[i] * key / mean;
        @out.Add(x / (1 + x));
    }
    return @out;
}
```
