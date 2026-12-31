---
name: ゆるい四分木
category: データ構造
subcategory: 空間分割構造
complexity: O(深さ)
summary: マスを 2 倍に広げて重なりを許し、大きさのある物を「大きさだけで決まる深さ」に置けるようにした四分木。
---

## 概要

ふつうの四分木では、小さな物でもマスの境目にかかると、いちばん上の大きなマスに置かれてしまい、いつも調べる物が増える。2000 年、ウルリッチは、マスの見張る範囲を 2 倍に広げれば、大きさと中心だけで置き場所が決まり、動く物の置き直しもすぐできることを示した。

## 仕組み

1. 物の大きさから、深さを決める
2. 中心のある、その深さのマスに置く
3. マスの見張る範囲は、元の 2 倍
4. 探すときは、広げた範囲が重なるマスをたどる

## 特性・トレードオフ

- **長所**: 置き直しが、木をたどらず計算だけで済む
- **弱点**: 調べるマスが少し増える

## 実装例

`place([[2.1,6.2,0.4],[4,4.1,0.3],[6.3,2,1.4],[5.1,6.9,0.8],[1.2,1.4,0.9],[3.9,7.4,0.2]])` の結果は `[3,3,1,2,2,4]`(図と同じ入力)。

```python
import math

def place(items: list[list[float]]) -> list[int]:
    # [中心 x, 中心 y, 半径]。全体は 8 × 8
    out: list[int] = []
    for x, y, r in items:
        deep = 0
        side = 8.0
        while side / 2 >= r * 2 and deep < 4:
            side /= 2
            deep += 1
        out.append(deep)
        cx = math.floor(x / side)
        cy = math.floor(y / side)
    return out
```

```typescript
function place(items: number[][]): number[] {
  // [中心 x, 中心 y, 半径]。全体は 8 × 8
  const out: number[] = [];
  for (const [x, y, r] of items) {
    let deep = 0;
    let side = 8.0;
    while (side / 2 >= r * 2 && deep < 4) {
      side /= 2;
      deep++;
    }
    out.push(deep);
    const cx = Math.floor(x / side);
    const cy = Math.floor(y / side);
  }
  return out;
}
```

```cpp
#include <cmath>
#include <vector>

std::vector<int> place(const std::vector<std::vector<double>>& items) {
    // [中心 x, 中心 y, 半径]。全体は 8 × 8
    std::vector<int> out;
    for (const auto& item : items) {
        double x = item[0], y = item[1], r = item[2];
        int deep = 0;
        double side = 8.0;
        while (side / 2 >= r * 2 && deep < 4) {
            side /= 2.0;
            deep++;
        }
        out.push_back(deep);
        int cx = (int)std::floor(x / side);
        int cy = (int)std::floor(y / side);
    }
    return out;
}
```

```rust
fn place(items: &[Vec<f64>]) -> Vec<i32> {
    // [中心 x, 中心 y, 半径]。全体は 8 × 8
    let mut out: Vec<i32> = vec![];
    for item in items {
        let (x, y, r) = (item[0], item[1], item[2]);
        let mut deep: i32 = 0;
        let mut side: f64 = 8.0;
        while side / 2.0 >= r * 2.0 && deep < 4 {
            side /= 2.0;
            deep += 1;
        }
        out.push(deep);
        let cx = (x / side).floor() as i32;
        let cy = (y / side).floor() as i32;
    }
    out
}
```

```csharp
static List<int> Place(List<List<double>> items)
{
    // [中心 x, 中心 y, 半径]。全体は 8 × 8
    var @out = new List<int>();
    foreach (var item in items)
    {
        double x = item[0], y = item[1], r = item[2];
        int deep = 0;
        double side = 8.0;
        while (side / 2 >= r * 2 && deep < 4)
        {
            side /= 2.0;
            deep++;
        }
        @out.Add(deep);
        int cx = (int)Math.Floor(x / side);
        int cy = (int)Math.Floor(y / side);
    }
    return @out;
}
```
