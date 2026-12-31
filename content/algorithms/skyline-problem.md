---
name: 街の輪郭線
category: 計算幾何
subcategory: 分割統治・走査
complexity: O(n log n)
summary: 重なり合う長方形の建物を遠くから見たときの、上側の輪郭を求める。
---

## 概要

建物の左端で高さが上がり、右端で下がる。左から線を動かしていき、「いま線の上にある建物でいちばん高いもの」が変わる場所だけを記録すればよい。走査線の考えを学ぶ、よく知られた例題。

## 仕組み

1. 建物の左端と右端を、x の順に並べる
2. 左端で建物を加え、右端で取り除く
3. いちばん高い高さが変わったら、輪郭の角を記録する

## 特性・トレードオフ

- **計算量**: 優先度付きキューで O(n log n)
- **別の解き方**: 半分ずつの輪郭を合わせる分割統治

## 実装例

`skyline([[1,6,5],[3,9,8],[5,12,4],[11,15,7],[14,18,3]])` の結果は `[[1,5],[3,8],[9,4],[11,7],[15,3],[18,0]]`(図と同じ入力)。

```python
def skyline(b: list[list[int]]) -> list[list[int]]:
    xs: list[int] = []
    out: list[list[int]] = []
    for q in b:
        xs.append(q[0])
        xs.append(q[1])
    xs.sort()
    high = 0
    for x in xs:
        top = 0
        for q in b:
            if q[0] <= x and x < q[1]:
                top = max(top, q[2])
        turn = top != high
        if turn:
            out.append([x, top])
            high = top
    return out
```

```typescript
function skyline(b: number[][]): number[][] {
  const xs: number[] = [];
  const out: number[][] = [];
  for (const q of b) {
    xs.push(q[0]);
    xs.push(q[1]);
  }
  xs.sort((x, y) => x - y);
  let high = 0;
  for (const x of xs) {
    let top = 0;
    for (const q of b) {
      if (q[0] <= x && x < q[1]) {
        top = Math.max(top, q[2]);
      }
    }
    const turn = top !== high;
    if (turn) {
      out.push([x, top]);
      high = top;
    }
  }
  return out;
}
```

```cpp
#include <algorithm>
#include <vector>

std::vector<std::vector<int>> skyline(const std::vector<std::vector<int>>& b) {
    std::vector<int> xs;
    std::vector<std::vector<int>> out;
    for (const std::vector<int>& q : b) {
        xs.push_back(q[0]);
        xs.push_back(q[1]);
    }
    std::sort(xs.begin(), xs.end());
    int high = 0;
    for (int x : xs) {
        int top = 0;
        for (const std::vector<int>& q : b) {
            if (q[0] <= x && x < q[1]) {
                top = std::max(top, q[2]);
            }
        }
        bool turn = top != high;
        if (turn) {
            out.push_back(std::vector<int>{x, top});
            high = top;
        }
    }
    return out;
}
```

```rust
fn skyline(b: &[Vec<i32>]) -> Vec<Vec<i32>> {
    let mut xs: Vec<i32> = vec![];
    let mut out: Vec<Vec<i32>> = vec![];
    for q in b {
        xs.push(q[0]);
        xs.push(q[1]);
    }
    xs.sort();
    let mut high: i32 = 0;
    for &x in &xs {
        let mut top: i32 = 0;
        for q in b {
            if q[0] <= x && x < q[1] {
                top = top.max(q[2]);
            }
        }
        let turn = top != high;
        if turn {
            out.push(vec![x, top]);
            high = top;
        }
    }
    out
}
```

```csharp
static List<List<int>> Skyline(List<List<int>> b)
{
    var xs = new List<int>();
    var @out = new List<List<int>>();
    foreach (List<int> q in b)
    {
        xs.Add(q[0]);
        xs.Add(q[1]);
    }
    xs.Sort();
    int high = 0;
    foreach (int x in xs)
    {
        int top = 0;
        foreach (List<int> q in b)
        {
            if (q[0] <= x && x < q[1])
            {
                top = Math.Max(top, q[2]);
            }
        }
        bool turn = top != high;
        if (turn)
        {
            @out.Add(new List<int> { x, top });
            high = top;
        }
    }
    return @out;
}
```
