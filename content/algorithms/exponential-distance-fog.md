---
name: 指数の霧
category: CG・3Dレンダリング
subcategory: ライティング・シェーディング
complexity: "1 画素が O(1)"
summary: 遠いほど、もとの色が指数で減って霧の色に近づくようにし、奥行きと空気の感じを出す。
---

## 概要

空気の中の小さな粒は、進んだ距離に比例して光を減らす。18 世紀のブーゲやランベルトの法則そのもので、どこまで行っても「同じ割合」で減る。画面では、遠くを霧に隠して、描く距離の限界を見えなくする役目も兼ねてきた。

## 仕組み

1. 画素の奥行き d を求める
2. 残る割合 e^(−濃さ × d) を計算する
3. もとの色 × 割合 + 霧の色 ×(1 − 割合)

## 特性・トレードオフ

- **2 乗の霧**: e^(−(濃さ×d)²) は、近くがはっきり見える
- **応用**: 高さで濃さを変えると、谷にたまる霧になる

## 実装例

`fog([2,6,12,20,30,45,60,80],0.04)` の結果は `[0.9231,0.7866,0.6188,0.4493,0.3012,0.1653,0.0907,0.0408]`(図と同じ入力)。

```python
import math

def fog(depth: list[int], thick: float) -> list[float]:
    out: list[float] = []
    for i in range(len(depth)):
        keep = math.exp(-thick * depth[i])
        out.append(keep)
    return out
```

```typescript
function fog(depth: number[], thick: number): number[] {
  const out: number[] = [];
  for (let i = 0; i < depth.length; i++) {
    const keep = Math.exp(-thick * depth[i]);
    out.push(keep);
  }
  return out;
}
```

```cpp
#include <cmath>
#include <vector>

std::vector<double> fog(const std::vector<int>& depth, double thick) {
    std::vector<double> out;
    for (int i = 0; i < (int)depth.size(); i++) {
        double keep = std::exp(-thick * depth[i]);
        out.push_back(keep);
    }
    return out;
}
```

```rust
fn fog(depth: &[i32], thick: f64) -> Vec<f64> {
    let mut out: Vec<f64> = vec![];
    for i in 0..depth.len() as i32 {
        let keep = (-thick * depth[i as usize] as f64).exp();
        out.push(keep);
    }
    out
}
```

```csharp
static List<double> Fog(List<int> depth, double thick)
{
    var @out = new List<double>();
    for (int i = 0; i < depth.Count; i++)
    {
        double keep = Math.Exp(-thick * depth[i]);
        @out.Add(keep);
    }
    return @out;
}
```
