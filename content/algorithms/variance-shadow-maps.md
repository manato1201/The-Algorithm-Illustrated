---
name: 分散シャドウマップ
category: CG・3Dレンダリング
subcategory: ライティング・シェーディング
complexity: "1 点につき O(1)"
summary: 影の表に、深さとその 2 乗を入れておき、ぼかした値から「光が届く割合の上限」を不等式で見積もって、やわらかい影にする。
---

## 概要

影の表の深さは、そのままぼかしても意味がなく、やわらかい影には何十回も比べる必要があった。2006 年、ドネリーとローリッツェンは、平均と散らばりが分かれば、統計のチェビシェフの不等式で「どれくらい光が届くか」を見積もれることに気づいた。ふつうの画像と同じように、ぼかしや縮小が使える。

## 仕組み

1. 深さ d と d² を表に入れる
2. まわりの平均 E(d)・E(d²) を取る
3. 散らばり σ² = E(d²) − E(d)²
4. 点の深さ t が平均より奥なら、光 = σ² ÷ (σ² + (t − 平均)²)

## 特性・トレードオフ

- **弱点**: 影が 2 重に重なる所で、光が漏れて見える

## 実装例

`varianceShadow([9,9,9,9,4,4,4,4,9,9,9,9],9,1)` の結果は `[1,1,1,0.6667,0.3333,0.0008,0.0008,0.3333,0.6667,1,1,1]`(図と同じ入力)。

```python
def variance_shadow(depth: list[float], t: float, half: int) -> list[float]:
    out: list[float] = []
    for i in range(len(depth)):
        m = 0.0
        q = 0.0
        n = 0
        for k in range(i - half, i + half + 1):
            if k < 0 or k >= len(depth):
                continue
            m += depth[k]
            q += depth[k] * depth[k]
            n += 1
        m /= n
        q /= n
        v = max(q - m * m, 0.02)
        light = 1.0
        if t > m + 1e-9:
            light = v / (v + (t - m) * (t - m))
        out.append(light)
    return out
```

```typescript
function varianceShadow(depth: number[], t: number, half: number): number[] {
  const out: number[] = [];
  for (let i = 0; i < depth.length; i++) {
    let m = 0.0;
    let q = 0.0;
    let n = 0;
    for (let k = i - half; k <= i + half; k++) {
      if (k < 0 || k >= depth.length) {
        continue;
      }
      m += depth[k];
      q += depth[k] * depth[k];
      n++;
    }
    m /= n;
    q /= n;
    const v = Math.max(q - m * m, 0.02);
    let light = 1.0;
    if (t > m + 1e-9) {
      light = v / (v + (t - m) * (t - m));
    }
    out.push(light);
  }
  return out;
}
```

```cpp
#include <algorithm>
#include <vector>

std::vector<double> varianceShadow(const std::vector<double>& depth, double t, int half) {
    std::vector<double> out;
    for (int i = 0; i < (int)depth.size(); i++) {
        double m = 0.0;
        double q = 0.0;
        int n = 0;
        for (int k = i - half; k <= i + half; k++) {
            if (k < 0 || k >= (int)depth.size()) {
                continue;
            }
            m += depth[k];
            q += depth[k] * depth[k];
            n++;
        }
        m /= n;
        q /= n;
        double v = std::max(q - m * m, 0.02);
        double light = 1.0;
        if (t > m + 1e-9) {
            light = v / (v + (t - m) * (t - m));
        }
        out.push_back(light);
    }
    return out;
}
```

```rust
fn variance_shadow(depth: &[f64], t: f64, half: i32) -> Vec<f64> {
    let mut out: Vec<f64> = vec![];
    for i in 0..depth.len() as i32 {
        let mut m: f64 = 0.0;
        let mut q: f64 = 0.0;
        let mut n: i32 = 0;
        for k in i - half..=i + half {
            if k < 0 || k >= depth.len() as i32 {
                continue;
            }
            m += depth[k as usize];
            q += depth[k as usize] * depth[k as usize];
            n += 1;
        }
        m /= n as f64;
        q /= n as f64;
        let v = (q - m * m).max(0.02);
        let mut light: f64 = 1.0;
        if t > m + 1e-9 {
            light = v / (v + (t - m) * (t - m));
        }
        out.push(light);
    }
    out
}
```

```csharp
static List<double> VarianceShadow(List<double> depth, double t, int half)
{
    var @out = new List<double>();
    for (int i = 0; i < depth.Count; i++)
    {
        double m = 0.0;
        double q = 0.0;
        int n = 0;
        for (int k = i - half; k <= i + half; k++)
        {
            if (k < 0 || k >= depth.Count)
            {
                continue;
            }
            m += depth[k];
            q += depth[k] * depth[k];
            n++;
        }
        m /= n;
        q /= n;
        double v = Math.Max(q - m * m, 0.02);
        double light = 1.0;
        if (t > m + 1e-9)
        {
            light = v / (v + (t - m) * (t - m));
        }
        @out.Add(light);
    }
    return @out;
}
```
