---
name: 凸多角形の内外判定
category: 計算幾何
subcategory: 凸包・多角形
complexity: O(log n)
summary: 凸な多角形なら、二分探索で点の内外をすばやく決める。
---

## 概要

ふつうの内外判定は、辺を全部調べるので O(n) かかる。凸な形なら、1 つの頂点から見て他の頂点が角度の順に並んでいる。どの三角形の向きに点があるかを二分探索すれば、最後は 1 本の辺と比べるだけになる。

## 仕組み

1. 頂点 0 から扇のように三角形へ分ける
2. 点がどの三角形の方向にあるかを、外積で二分探索する
3. その三角形の外側の辺より内にあれば、中

## 特性・トレードオフ

- **計算量**: 1 つの点につき O(log n)
- **条件**: 凸で、頂点が角度の順に並んでいること

## 実装例

`insideConvex([[1,3],[4,0],[9,0],[12,4],[11,8],[6,10],[2,8]],[8,5])` の結果は `true`(図と同じ入力)。

```python
def cross(a: list[int], b: list[int], c: list[int]) -> int:
    return (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])


def inside_convex(p: list[list[int]], q: list[int]) -> bool:
    lo = 1
    hi = len(p) - 1
    if cross(p[0], p[1], q) < 0 or cross(p[0], p[hi], q) > 0:
        return False
    while hi - lo > 1:
        mid = (lo + hi) // 2
        left = cross(p[0], p[mid], q) >= 0
        if left:
            lo = mid
        else:
            hi = mid
    inside = cross(p[lo], p[hi], q) >= 0
    return inside
```

```typescript
function cross(a: number[], b: number[], c: number[]): number {
  return (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
}

function insideConvex(p: number[][], q: number[]): boolean {
  let lo = 1;
  let hi = p.length - 1;
  if (cross(p[0], p[1], q) < 0 || cross(p[0], p[hi], q) > 0) {
    return false;
  }
  while (hi - lo > 1) {
    const mid = Math.floor((lo + hi) / 2);
    const left = cross(p[0], p[mid], q) >= 0;
    if (left) {
      lo = mid;
    } else {
      hi = mid;
    }
  }
  const inside = cross(p[lo], p[hi], q) >= 0;
  return inside;
}
```

```cpp
#include <vector>

int cross(const std::vector<int>& a, const std::vector<int>& b, const std::vector<int>& c) {
    return (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
}

bool insideConvex(const std::vector<std::vector<int>>& p, const std::vector<int>& q) {
    int lo = 1;
    int hi = (int)p.size() - 1;
    if (cross(p[0], p[1], q) < 0 || cross(p[0], p[hi], q) > 0) {
        return false;
    }
    while (hi - lo > 1) {
        int mid = (lo + hi) / 2;
        bool left = cross(p[0], p[mid], q) >= 0;
        if (left) {
            lo = mid;
        } else {
            hi = mid;
        }
    }
    bool inside = cross(p[lo], p[hi], q) >= 0;
    return inside;
}
```

```rust
fn cross(a: &[i32], b: &[i32], c: &[i32]) -> i32 {
    (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])
}

fn inside_convex(p: &[Vec<i32>], q: &[i32]) -> bool {
    let mut lo: i32 = 1;
    let mut hi = p.len() as i32 - 1;
    if cross(&p[0], &p[1], q) < 0 || cross(&p[0], &p[hi as usize], q) > 0 {
        return false;
    }
    while hi - lo > 1 {
        let mid = (lo + hi) / 2;
        let left = cross(&p[0], &p[mid as usize], q) >= 0;
        if left {
            lo = mid;
        } else {
            hi = mid;
        }
    }
    let inside = cross(&p[lo as usize], &p[hi as usize], q) >= 0;
    inside
}
```

```csharp
static int Cross(List<int> a, List<int> b, List<int> c)
{
    return (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
}

static bool InsideConvex(List<List<int>> p, List<int> q)
{
    int lo = 1;
    int hi = p.Count - 1;
    if (Cross(p[0], p[1], q) < 0 || Cross(p[0], p[hi], q) > 0)
    {
        return false;
    }
    while (hi - lo > 1)
    {
        int mid = (lo + hi) / 2;
        bool left = Cross(p[0], p[mid], q) >= 0;
        if (left)
        {
            lo = mid;
        }
        else
        {
            hi = mid;
        }
    }
    bool inside = Cross(p[lo], p[hi], q) >= 0;
    return inside;
}
```
