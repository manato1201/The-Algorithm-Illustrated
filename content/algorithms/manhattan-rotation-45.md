---
name: "45 度回転によるマンハッタン距離"
category: ゲーム/競技プログラミング
subcategory: 競技プログラミング典型
complexity: O(n)
summary: (x, y) を (x+y, x−y) に置きかえると、縦横の合計の距離が「大きい方の差」に変わり、最大を一瞬で求められる。
---

## 概要

碁盤の目の道を歩く距離は |x の差| + |y の差|。絶対値が 2 つあると場合分けが 4 通りになる。図を 45 度回すと、同じ距離の点が作るひし形が正方形になり、x と y を別々に考えられるようになる。いちばん遠い 2 点なら、最大と最小だけ見ればよい。

## 仕組み

1. それぞれの点で u = x + y、v = x − y を計算する
2. u の最大と最小、v の最大と最小を求める
3. 差の大きい方が、最も遠い 2 点の距離

## 特性・トレードオフ

- **計算量**: O(n)。全部の組なら O(n²)
- **応用**: ひし形の範囲の合計を、累積和で求められる

## 実装例

`farthest([[1,2],[4,6],[7,1],[3,8],[6,5],[2,4]])` の結果は `11`(図と同じ入力)。

```python
def farthest(p: list[list[int]]) -> int:
    u_max = -10**9
    u_min = 10**9
    v_max = -10**9
    v_min = 10**9
    for x, y in p:
        u_max = max(u_max, x + y)
        u_min = min(u_min, x + y)
        v_max = max(v_max, x - y)
        v_min = min(v_min, x - y)
    out = max(u_max - u_min, v_max - v_min)
    return out
```

```typescript
function farthest(p: number[][]): number {
  let uMax = -1e9;
  let uMin = 1e9;
  let vMax = -1e9;
  let vMin = 1e9;
  for (const [x, y] of p) {
    uMax = Math.max(uMax, x + y);
    uMin = Math.min(uMin, x + y);
    vMax = Math.max(vMax, x - y);
    vMin = Math.min(vMin, x - y);
  }
  const out = Math.max(uMax - uMin, vMax - vMin);
  return out;
}
```

```cpp
#include <algorithm>
#include <vector>

int farthest(const std::vector<std::vector<int>>& p) {
    int uMax = -1000000000;
    int uMin = 1000000000;
    int vMax = -1000000000;
    int vMin = 1000000000;
    for (const auto& item : p) {
        int x = item[0], y = item[1];
        uMax = std::max(uMax, x + y);
        uMin = std::min(uMin, x + y);
        vMax = std::max(vMax, x - y);
        vMin = std::min(vMin, x - y);
    }
    int out = std::max(uMax - uMin, vMax - vMin);
    return out;
}
```

```rust
fn farthest(p: &[Vec<i32>]) -> i32 {
    let mut u_max = -1_000_000_000;
    let mut u_min = 1_000_000_000;
    let mut v_max = -1_000_000_000;
    let mut v_min = 1_000_000_000;
    for item in p {
        let (x, y) = (item[0], item[1]);
        u_max = u_max.max(x + y);
        u_min = u_min.min(x + y);
        v_max = v_max.max(x - y);
        v_min = v_min.min(x - y);
    }
    let out = (u_max - u_min).max(v_max - v_min);
    out
}
```

```csharp
static int Farthest(List<List<int>> p)
{
    int uMax = -1_000_000_000;
    int uMin = 1_000_000_000;
    int vMax = -1_000_000_000;
    int vMin = 1_000_000_000;
    foreach (var item in p)
    {
        int x = item[0], y = item[1];
        uMax = Math.Max(uMax, x + y);
        uMin = Math.Min(uMin, x + y);
        vMax = Math.Max(vMax, x - y);
        vMin = Math.Min(vMin, x - y);
    }
    int @out = Math.Max(uMax - uMin, vMax - vMin);
    return @out;
}
```
