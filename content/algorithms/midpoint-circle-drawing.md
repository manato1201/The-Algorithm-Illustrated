---
name: 中点円描画法
category: CG・3Dレンダリング
subcategory: ジオメトリ処理
complexity: O(半径)
summary: 円の 8 分の 1 だけを足し算で描き、残りは鏡に映して、割り算も平方根も使わずに円を描く。
---

## 概要

1960 年代の図形を描く機械では、掛け算も重かった。1977 年、ブレゼンハムは、線を描く方法を円に広げた。次の点が真横か斜め下かは、間の点が円の内か外かで決まり、その値は足し算だけで更新できる。円は 8 方向に同じ形なので、1 点の計算で 8 点が打てる。

## 仕組み

1. (0, r) から始める
2. 中点が円の外なら斜め下へ、中なら真横へ進む
3. y が x より小さくなるまで続け、8 方向へ写す

## 特性・トレードオフ

- **計算量**: 進む回数は r の約 0.7 倍
- **使うのは**: 整数の足し算と比べることだけ

## 実装例

`circle(8)` の結果は `[[0,8],[1,8],[2,8],[3,7],[4,7],[5,6]]`(図と同じ入力)。

```python
def circle(r: int) -> list[list[int]]:
    out: list[list[int]] = []
    x = 0
    y = r
    d = 1 - r
    while x <= y:
        out.append([x, y])
        if d < 0:
            d += 2 * x + 3
        else:
            d += 2 * (x - y) + 5
            y -= 1
        x += 1
    return out
```

```typescript
function circle(r: number): number[][] {
  const out: number[][] = [];
  let x = 0;
  let y = r;
  let d = 1 - r;
  while (x <= y) {
    out.push([x, y]);
    if (d < 0) {
      d += 2 * x + 3;
    } else {
      d += 2 * (x - y) + 5;
      y--;
    }
    x++;
  }
  return out;
}
```

```cpp
#include <vector>

std::vector<std::vector<int>> circle(int r) {
    std::vector<std::vector<int>> out;
    int x = 0;
    int y = r;
    int d = 1 - r;
    while (x <= y) {
        out.push_back(std::vector<int>{x, y});
        if (d < 0) {
            d += 2 * x + 3;
        } else {
            d += 2 * (x - y) + 5;
            y--;
        }
        x++;
    }
    return out;
}
```

```rust
fn circle(r: i32) -> Vec<Vec<i32>> {
    let mut out: Vec<Vec<i32>> = vec![];
    let mut x: i32 = 0;
    let mut y = r;
    let mut d = 1 - r;
    while x <= y {
        out.push(vec![x, y]);
        if d < 0 {
            d += 2 * x + 3;
        } else {
            d += 2 * (x - y) + 5;
            y -= 1;
        }
        x += 1;
    }
    out
}
```

```csharp
static List<List<int>> Circle(int r)
{
    var @out = new List<List<int>>();
    int x = 0;
    int y = r;
    int d = 1 - r;
    while (x <= y)
    {
        @out.Add(new List<int> { x, y });
        if (d < 0)
        {
            d += 2 * x + 3;
        }
        else
        {
            d += 2 * (x - y) + 5;
            y--;
        }
        x++;
    }
    return @out;
}
```
