---
name: 長方形の和集合の面積
category: ゲーム/競技プログラミング
subcategory: 競技プログラミング典型
complexity: O(n log n)
summary: 縦の線を左から動かし、線が長方形に覆われている長さ × 進んだ幅を足して、重なりを 2 度数えずに面積を求める。
---

## 概要

1977 年、クリーが「重なった区間の長さの合計」を速く求める問題を出し、ベントレーがすぐに 2 次元へ広げた。重なり方をすべて考えると大変だが、縦の線で切ってみれば、そこには重なった区間があるだけ。線は、長方形の左右の端でしか変わらない。

## 仕組み

1. 左の端で「始まり」、右の端で「終わり」の出来事を作り、x の順に並べる
2. 前の出来事からの幅 × 覆われている長さを、面積に足す
3. 覆われている区間を書きかえる

## 特性・トレードオフ

- **計算量**: セグメント木で長さを持つと O(n log n)
- **見えない工夫**: y も座標圧縮しておく

## 実装例

`unionArea([[1,1,5,4],[3,2,8,6],[6,0,9,3]])` の結果は `35`(図と同じ入力)。

```python
def union_area(rects: list[list[int]]) -> int:
    ev: list[list[int]] = []
    cover = [0] * 8
    for x1, y1, x2, y2 in rects:
        ev.append([x1, 1, y1, y2])
        ev.append([x2, -1, y1, y2])
    ev.sort(key=lambda e: e[0])
    out = 0
    last = 0
    for x, kind, y1, y2 in ev:
        len_ = 0
        for c in cover:
            if c > 0:
                len_ += 1
        w = x - last
        out += w * len_
        for y in range(y1, y2):
            cover[y] += kind
        last = x
    return out
```

```typescript
function unionArea(rects: number[][]): number {
  const ev: number[][] = [];
  const cover = Array<number>(8).fill(0);
  for (const [x1, y1, x2, y2] of rects) {
    ev.push([x1, 1, y1, y2]);
    ev.push([x2, -1, y1, y2]);
  }
  ev.sort((x, y) => x[0] - y[0]);
  let out = 0;
  let last = 0;
  for (const [x, kind, y1, y2] of ev) {
    let len = 0;
    for (const c of cover) {
      if (c > 0) {
        len++;
      }
    }
    const w = x - last;
    out += w * len;
    for (let y = y1; y < y2; y++) {
      cover[y] += kind;
    }
    last = x;
  }
  return out;
}
```

```cpp
#include <algorithm>
#include <vector>

int unionArea(const std::vector<std::vector<int>>& rects) {
    std::vector<std::vector<int>> ev;
    std::vector<int> cover(8, 0);
    for (const auto& item : rects) {
        int x1 = item[0], y1_ = item[1], x2 = item[2], y2 = item[3];
        ev.push_back(std::vector<int>{x1, 1, y1_, y2});
        ev.push_back(std::vector<int>{x2, -1, y1_, y2});
    }
    std::stable_sort(ev.begin(), ev.end(), [&](const auto& x, const auto& y) { return x[0] < y[0]; });
    int out = 0;
    int last = 0;
    for (const auto& item2 : ev) {
        int x = item2[0], kind = item2[1], y1_ = item2[2], y2 = item2[3];
        int len = 0;
        for (int c : cover) {
            if (c > 0) {
                len++;
            }
        }
        int w = x - last;
        out += w * len;
        for (int y = y1_; y < y2; y++) {
            cover[y] += kind;
        }
        last = x;
    }
    return out;
}
```

```rust
fn union_area(rects: &[Vec<i32>]) -> i32 {
    let mut ev: Vec<Vec<i32>> = vec![];
    let mut cover = vec![0; 8];
    for item in rects {
        let (x1, y1, x2, y2) = (item[0], item[1], item[2], item[3]);
        ev.push(vec![x1, 1, y1, y2]);
        ev.push(vec![x2, -1, y1, y2]);
    }
    ev.sort_by_key(|e| e[0]);
    let mut out: i32 = 0;
    let mut last: i32 = 0;
    for item in &ev {
        let (x, kind, y1, y2) = (item[0], item[1], item[2], item[3]);
        let mut len: i32 = 0;
        for &c in &cover {
            if c > 0 {
                len += 1;
            }
        }
        let w = x - last;
        out += w * len;
        for y in y1..y2 {
            cover[y as usize] += kind;
        }
        last = x;
    }
    out
}
```

```csharp
static int UnionArea(List<List<int>> rects)
{
    var ev = new List<List<int>>();
    List<int> cover = Enumerable.Repeat(0, 8).ToList();
    foreach (var item in rects)
    {
        int x1 = item[0], y1 = item[1], x2 = item[2], y2 = item[3];
        ev.Add(new List<int> { x1, 1, y1, y2 });
        ev.Add(new List<int> { x2, -1, y1, y2 });
    }
    ev = ev.OrderBy(e => e[0]).ToList();
    int @out = 0;
    int last = 0;
    foreach (var item2 in ev)
    {
        int x = item2[0], kind = item2[1], y1 = item2[2], y2 = item2[3];
        int len = 0;
        foreach (int c in cover)
        {
            if (c > 0)
            {
                len++;
            }
        }
        int w = x - last;
        @out += w * len;
        for (int y = y1; y < y2; y++)
        {
            cover[y] += kind;
        }
        last = x;
    }
    return @out;
}
```
