---
name: 法線マップ
category: CG・3Dレンダリング
subcategory: ライティング・シェーディング
complexity: "1 点が O(1)"
summary: 面の向きだけを書いた絵を貼り、平らな面のまま、細かな凹凸があるような陰影を作る。
---

## 概要

1978 年、ブリンは、しわの形を作らなくても「面の向き」だけを乱せば、目にはしわに見えると示した。1996 年ごろには、細かい模型の向きを絵に写し取る方法が生まれ、少ない三角形で細かい彫刻のように見せられるようになった。ゲームの絵を大きく変えた技術の 1 つ。

## 仕組み

1. 高さの絵から、となりとの差で面の向きを作っておく
2. 画素ごとに、その向きを読む
3. 読んだ向きで、光との内積を計算する

## 特性・トレードオフ

- **長所**: 三角形を増やさずに、細かい凹凸が見える
- **弱点**: 横から見た輪郭は、平らなまま

## 実装例

`normalMap([0,0,1,3,4,4,3,1,0,0,2,2,0,0],0.6,0.8)` の結果は `[0.8,0.5939,0.1933,0.1933,0.5939,0.9387,0.996,0.996,0.9387,0.3773,0.3773,0.9947,0.9947,0.8]`(図と同じ入力)。

```python
import math

def normal_map(height: list[int], lx: float, ly: float) -> list[float]:
    n = len(height)
    out: list[float] = []
    for i in range(n):
        slope = (height[min(n - 1, i + 1)] - height[max(0, i - 1)]) / 2
        len_ = math.hypot(slope * 0.6, 1.0)
        nx = -slope * 0.6 / len_
        ny = 1 / len_
        out.append(max(0.0, nx * lx + ny * ly))
    return out
```

```typescript
function normalMap(height: number[], lx: number, ly: number): number[] {
  const n = height.length;
  const out: number[] = [];
  for (let i = 0; i < n; i++) {
    const slope = (height[Math.min(n - 1, i + 1)] - height[Math.max(0, i - 1)]) / 2;
    const len = Math.hypot(slope * 0.6, 1.0);
    const nx = -slope * 0.6 / len;
    const ny = 1 / len;
    out.push(Math.max(0.0, nx * lx + ny * ly));
  }
  return out;
}
```

```cpp
#include <algorithm>
#include <cmath>
#include <vector>

std::vector<double> normalMap(const std::vector<int>& height, double lx, double ly) {
    int n = (int)height.size();
    std::vector<double> out;
    for (int i = 0; i < n; i++) {
        double slope = (height[std::min(n - 1, i + 1)] - height[std::max(0, i - 1)]) / 2.0;
        double len = std::hypot(slope * 0.6, 1.0);
        double nx = -slope * 0.6 / len;
        double ny = 1 / len;
        out.push_back(std::max(0.0, nx * lx + ny * ly));
    }
    return out;
}
```

```rust
fn normal_map(height: &[i32], lx: f64, ly: f64) -> Vec<f64> {
    let n = height.len() as i32;
    let mut out: Vec<f64> = vec![];
    for i in 0..n {
        let slope = (height[(n - 1).min(i + 1) as usize] - height[0_i32.max(i - 1) as usize]) as f64 / 2.0;
        let len = (slope * 0.6).hypot(1.0);
        let nx = -slope * 0.6 / len;
        let ny = 1.0 / len;
        out.push(0.0_f64.max(nx * lx + ny * ly));
    }
    out
}
```

```csharp
static List<double> NormalMap(List<int> height, double lx, double ly)
{
    int n = height.Count;
    var @out = new List<double>();
    for (int i = 0; i < n; i++)
    {
        double slope = (height[Math.Min(n - 1, i + 1)] - height[Math.Max(0, i - 1)]) / 2.0;
        double len = Math.Sqrt(slope * 0.6 * (slope * 0.6) + 1.0 * 1.0);
        double nx = -slope * 0.6 / len;
        double ny = 1 / len;
        @out.Add(Math.Max(0.0, nx * lx + ny * ly));
    }
    return @out;
}
```
