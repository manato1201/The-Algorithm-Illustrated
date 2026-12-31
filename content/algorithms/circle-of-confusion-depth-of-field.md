---
name: 被写界深度(ぼけの円)
category: CG・3Dレンダリング
subcategory: ライティング・シェーディング
complexity: "1 点が O(1)"
summary: レンズの式から「ピントの外れた点が何画素の円に広がるか」を求め、距離ごとにぼかす大きさを決める。
---

## 概要

目や写真機は、ピントの合った距離だけがくっきり見える。絵が全部くっきりしていると、どこを見ればよいか分からない。1981 年、ポトメシルたちは、できた絵と奥行きから、レンズの式でぼけの大きさを計算する方法を示した。映画のような絵作りの、いちばん基本の道具。

## 仕組み

1. ピントの距離と、レンズの絞りを決める
2. 点の奥行きから、ぼけの円の大きさを式で求める
3. その大きさで、まわりの色を混ぜる

## 特性・トレードオフ

- **性質**: 手前は急に大きくぼけ、奥はある大きさで止まる
- **注意**: くっきりした手前の色が、奥のぼけに混ざらないようにする

## 実装例

`circleOfConfusion([1,1.5,2,3,4,6,10,20,50],3,8)` の結果は `[16,8,4,0,2,4,5.6,6.8,7.52]`(図と同じ入力)。

```python
def circle_of_confusion(depth: list[float], focus: float, power: float) -> list[float]:
    out: list[float] = []
    for i in range(len(depth)):
        c = power * abs(depth[i] - focus) / depth[i]
        out.append(c)
    return out
```

```typescript
function circleOfConfusion(depth: number[], focus: number, power: number): number[] {
  const out: number[] = [];
  for (let i = 0; i < depth.length; i++) {
    const c = power * Math.abs(depth[i] - focus) / depth[i];
    out.push(c);
  }
  return out;
}
```

```cpp
#include <cmath>
#include <vector>

std::vector<double> circleOfConfusion(const std::vector<double>& depth, double focus, double power) {
    std::vector<double> out;
    for (int i = 0; i < (int)depth.size(); i++) {
        double c = power * std::abs(depth[i] - focus) / depth[i];
        out.push_back(c);
    }
    return out;
}
```

```rust
fn circle_of_confusion(depth: &[f64], focus: f64, power: f64) -> Vec<f64> {
    let mut out: Vec<f64> = vec![];
    for i in 0..depth.len() as i32 {
        let c = power * (depth[i as usize] - focus).abs() / depth[i as usize];
        out.push(c);
    }
    out
}
```

```csharp
static List<double> CircleOfConfusion(List<double> depth, double focus, double power)
{
    var @out = new List<double>();
    for (int i = 0; i < depth.Count; i++)
    {
        double c = power * Math.Abs(depth[i] - focus) / depth[i];
        @out.Add(c);
    }
    return @out;
}
```
