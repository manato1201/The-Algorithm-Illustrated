---
name: 線分の交差判定
category: 計算幾何
subcategory: 凸包・多角形
complexity: O(1)
summary: "2 本の線分が交わるかを、向きの判定 4 回で決める。"
---

## 概要

直線の式を立てて交点を求めると、縦の線で割り算ができなくなる。「相手の線分の両端が、自分の線の反対側にある」ことを互いに確かめれば、割り算も場合分けもほとんどいらない。

## 仕組み

1. 線分 AB から見た C と D の向きを調べる
2. 線分 CD から見た A と B の向きを調べる
3. どちらも反対側なら交わる。0 があるときは、線分の上かどうかを確かめる

## 特性・トレードオフ

- **計算量**: 外積 4 回
- **忘れやすい場合**: 端が触れる、一直線に重なる

## 実装例

`segmentsCross([[0,0,6,6,1,5,6,1],[0,2,4,3,5,0,7,6],[1,1,5,5,3,3,7,2],[0,0,3,3,4,4,7,7],[0,5,6,5,2,1,4,4]])` の結果は `[true,false,true,false,false]`(図と同じ入力)。

```python
def cross(ax: int, ay: int, bx: int, by: int, cx: int, cy: int) -> int:
    v = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax)
    return 1 if v > 0 else -1 if v < 0 else 0


def on_segment(ax: int, ay: int, bx: int, by: int, x: int, y: int) -> bool:
    return min(ax, bx) <= x and x <= max(ax, bx) and min(ay, by) <= y and y <= max(ay, by)


def segments_cross(list_: list[list[int]]) -> list[bool]:
    out: list[bool] = []
    for q in list_:
        c1 = cross(q[0], q[1], q[2], q[3], q[4], q[5])
        c2 = cross(q[0], q[1], q[2], q[3], q[6], q[7])
        c3 = cross(q[4], q[5], q[6], q[7], q[0], q[1])
        c4 = cross(q[4], q[5], q[6], q[7], q[2], q[3])
        hit = c1 * c2 < 0 and c3 * c4 < 0
        if c1 == 0 and on_segment(q[0], q[1], q[2], q[3], q[4], q[5]):
            hit = True
        if c2 == 0 and on_segment(q[0], q[1], q[2], q[3], q[6], q[7]):
            hit = True
        if c3 == 0 and on_segment(q[4], q[5], q[6], q[7], q[0], q[1]):
            hit = True
        if c4 == 0 and on_segment(q[4], q[5], q[6], q[7], q[2], q[3]):
            hit = True
        out.append(hit)
    return out
```

```typescript
function cross(ax: number, ay: number, bx: number, by: number, cx: number, cy: number): number {
  const v = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
  return v > 0 ? 1 : v < 0 ? -1 : 0;
}

function onSegment(ax: number, ay: number, bx: number, by: number, x: number, y: number): boolean {
  return Math.min(ax, bx) <= x && x <= Math.max(ax, bx) && Math.min(ay, by) <= y && y <= Math.max(ay, by);
}

function segmentsCross(list: number[][]): boolean[] {
  const out: boolean[] = [];
  for (const q of list) {
    const c1 = cross(q[0], q[1], q[2], q[3], q[4], q[5]);
    const c2 = cross(q[0], q[1], q[2], q[3], q[6], q[7]);
    const c3 = cross(q[4], q[5], q[6], q[7], q[0], q[1]);
    const c4 = cross(q[4], q[5], q[6], q[7], q[2], q[3]);
    let hit = c1 * c2 < 0 && c3 * c4 < 0;
    if (c1 === 0 && onSegment(q[0], q[1], q[2], q[3], q[4], q[5])) {
      hit = true;
    }
    if (c2 === 0 && onSegment(q[0], q[1], q[2], q[3], q[6], q[7])) {
      hit = true;
    }
    if (c3 === 0 && onSegment(q[4], q[5], q[6], q[7], q[0], q[1])) {
      hit = true;
    }
    if (c4 === 0 && onSegment(q[4], q[5], q[6], q[7], q[2], q[3])) {
      hit = true;
    }
    out.push(hit);
  }
  return out;
}
```

```cpp
#include <algorithm>
#include <vector>

int cross(int ax, int ay, int bx, int by, int cx, int cy) {
    int v = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
    return v > 0 ? 1 : v < 0 ? -1 : 0;
}

bool onSegment(int ax, int ay, int bx, int by, int x, int y) {
    return std::min(ax, bx) <= x && x <= std::max(ax, bx) && std::min(ay, by) <= y && y <= std::max(ay, by);
}

std::vector<bool> segmentsCross(const std::vector<std::vector<int>>& list) {
    std::vector<bool> out;
    for (const std::vector<int>& q : list) {
        int c1 = cross(q[0], q[1], q[2], q[3], q[4], q[5]);
        int c2 = cross(q[0], q[1], q[2], q[3], q[6], q[7]);
        int c3 = cross(q[4], q[5], q[6], q[7], q[0], q[1]);
        int c4 = cross(q[4], q[5], q[6], q[7], q[2], q[3]);
        bool hit = c1 * c2 < 0 && c3 * c4 < 0;
        if (c1 == 0 && onSegment(q[0], q[1], q[2], q[3], q[4], q[5])) {
            hit = true;
        }
        if (c2 == 0 && onSegment(q[0], q[1], q[2], q[3], q[6], q[7])) {
            hit = true;
        }
        if (c3 == 0 && onSegment(q[4], q[5], q[6], q[7], q[0], q[1])) {
            hit = true;
        }
        if (c4 == 0 && onSegment(q[4], q[5], q[6], q[7], q[2], q[3])) {
            hit = true;
        }
        out.push_back(hit);
    }
    return out;
}
```

```rust
fn cross(ax: i32, ay: i32, bx: i32, by: i32, cx: i32, cy: i32) -> i32 {
    let v = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
    if v > 0 { 1 } else { if v < 0 { -1 } else { 0 } }
}

fn on_segment(ax: i32, ay: i32, bx: i32, by: i32, x: i32, y: i32) -> bool {
    ax.min(bx) <= x && x <= ax.max(bx) && ay.min(by) <= y && y <= ay.max(by)
}

fn segments_cross(list: &[Vec<i32>]) -> Vec<bool> {
    let mut out: Vec<bool> = vec![];
    for q in list {
        let c1 = cross(q[0], q[1], q[2], q[3], q[4], q[5]);
        let c2 = cross(q[0], q[1], q[2], q[3], q[6], q[7]);
        let c3 = cross(q[4], q[5], q[6], q[7], q[0], q[1]);
        let c4 = cross(q[4], q[5], q[6], q[7], q[2], q[3]);
        let mut hit = c1 * c2 < 0 && c3 * c4 < 0;
        if c1 == 0 && on_segment(q[0], q[1], q[2], q[3], q[4], q[5]) {
            hit = true;
        }
        if c2 == 0 && on_segment(q[0], q[1], q[2], q[3], q[6], q[7]) {
            hit = true;
        }
        if c3 == 0 && on_segment(q[4], q[5], q[6], q[7], q[0], q[1]) {
            hit = true;
        }
        if c4 == 0 && on_segment(q[4], q[5], q[6], q[7], q[2], q[3]) {
            hit = true;
        }
        out.push(hit);
    }
    out
}
```

```csharp
static int Cross(int ax, int ay, int bx, int by, int cx, int cy)
{
    int v = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
    return v > 0 ? 1 : v < 0 ? -1 : 0;
}

static bool OnSegment(int ax, int ay, int bx, int by, int x, int y)
{
    return Math.Min(ax, bx) <= x && x <= Math.Max(ax, bx) && Math.Min(ay, by) <= y && y <= Math.Max(ay, by);
}

static List<bool> SegmentsCross(List<List<int>> list)
{
    var @out = new List<bool>();
    foreach (List<int> q in list)
    {
        int c1 = Cross(q[0], q[1], q[2], q[3], q[4], q[5]);
        int c2 = Cross(q[0], q[1], q[2], q[3], q[6], q[7]);
        int c3 = Cross(q[4], q[5], q[6], q[7], q[0], q[1]);
        int c4 = Cross(q[4], q[5], q[6], q[7], q[2], q[3]);
        bool hit = c1 * c2 < 0 && c3 * c4 < 0;
        if (c1 == 0 && OnSegment(q[0], q[1], q[2], q[3], q[4], q[5]))
        {
            hit = true;
        }
        if (c2 == 0 && OnSegment(q[0], q[1], q[2], q[3], q[6], q[7]))
        {
            hit = true;
        }
        if (c3 == 0 && OnSegment(q[4], q[5], q[6], q[7], q[0], q[1]))
        {
            hit = true;
        }
        if (c4 == 0 && OnSegment(q[4], q[5], q[6], q[7], q[2], q[3]))
        {
            hit = true;
        }
        @out.Add(hit);
    }
    return @out;
}
```
