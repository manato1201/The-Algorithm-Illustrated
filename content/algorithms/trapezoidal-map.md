---
name: 台形分割
category: 計算幾何
subcategory: 三角形分割・分割図
complexity: O(n log n)
summary: 線分の端から上下に壁を立てて平面を台形に分け、「この点はどこにあるか」を速く調べる。
---

## 概要

地図の上の 1 点が、どの地域の中かを知りたい。線分の端ごとに縦の壁を立てると、平面は左右が縦の壁、上下が線分の台形に分かれる。縦の帯に分けてから、帯の中で線分を下から順に並べておけば、二分探索 2 回で場所が分かる。

## 仕組み

1. 線分の端の x で、平面を縦の帯に分ける
2. 帯の中を通る線分を、下から順に並べる
3. 点の x で帯を、y で線分の間を探す

## 特性・トレードオフ

- **質問**: O(log n)
- **場所**: この素朴な形は O(n²)。線分を順に足す乱択の方法なら O(n)

## 実装例

`locate([[1,1,8,2],[2,4,6,6],[5,8,10,7]],[[4,3],[7,5],[9,3]])` の結果は `[1,1,0]`(図と同じ入力)。

```python
def locate(segs: list[list[int]], asks: list[list[int]]) -> list[int]:
    xs: list[int] = []
    out: list[int] = []
    for s in segs:
        xs.append(s[0])
        xs.append(s[2])
    xs.sort()
    for q in asks:
        lo = 0
        hi = len(xs) - 1
        while hi - lo > 1:
            mid = (lo + hi) // 2
            if xs[mid] <= q[0]:
                lo = mid
            else:
                hi = mid
        below = 0
        for i in range(len(segs)):
            s = segs[i]
            if s[0] > xs[lo] or s[2] < xs[hi]:
                continue
            if s[1] + (s[3] - s[1]) * (q[0] - s[0]) / (s[2] - s[0]) < q[1]:
                below += 1
        out.append(below)
    return out
```

```typescript
function locate(segs: number[][], asks: number[][]): number[] {
  const xs: number[] = [];
  const out: number[] = [];
  for (const s of segs) {
    xs.push(s[0]);
    xs.push(s[2]);
  }
  xs.sort((x, y) => x - y);
  for (const q of asks) {
    let lo = 0;
    let hi = xs.length - 1;
    while (hi - lo > 1) {
      const mid = Math.floor((lo + hi) / 2);
      if (xs[mid] <= q[0]) {
        lo = mid;
      } else {
        hi = mid;
      }
    }
    let below = 0;
    for (let i = 0; i < segs.length; i++) {
      const s = segs[i];
      if (s[0] > xs[lo] || s[2] < xs[hi]) {
        continue;
      }
      if (s[1] + (s[3] - s[1]) * (q[0] - s[0]) / (s[2] - s[0]) < q[1]) {
        below++;
      }
    }
    out.push(below);
  }
  return out;
}
```

```cpp
#include <algorithm>
#include <vector>

std::vector<int> locate(const std::vector<std::vector<int>>& segs, const std::vector<std::vector<int>>& asks) {
    std::vector<int> xs;
    std::vector<int> out;
    for (const std::vector<int>& s : segs) {
        xs.push_back(s[0]);
        xs.push_back(s[2]);
    }
    std::sort(xs.begin(), xs.end());
    for (const std::vector<int>& q : asks) {
        int lo = 0;
        int hi = (int)xs.size() - 1;
        while (hi - lo > 1) {
            int mid = (lo + hi) / 2;
            if (xs[mid] <= q[0]) {
                lo = mid;
            } else {
                hi = mid;
            }
        }
        int below = 0;
        for (int i = 0; i < (int)segs.size(); i++) {
            std::vector<int> s = segs[i];
            if (s[0] > xs[lo] || s[2] < xs[hi]) {
                continue;
            }
            if (s[1] + (double)((s[3] - s[1]) * (q[0] - s[0])) / (s[2] - s[0]) < q[1]) {
                below++;
            }
        }
        out.push_back(below);
    }
    return out;
}
```

```rust
fn locate(segs: &[Vec<i32>], asks: &[Vec<i32>]) -> Vec<i32> {
    let mut xs: Vec<i32> = vec![];
    let mut out: Vec<i32> = vec![];
    for s in segs {
        xs.push(s[0]);
        xs.push(s[2]);
    }
    xs.sort();
    for q in asks {
        let mut lo: i32 = 0;
        let mut hi = xs.len() as i32 - 1;
        while hi - lo > 1 {
            let mid = (lo + hi) / 2;
            if xs[mid as usize] <= q[0] {
                lo = mid;
            } else {
                hi = mid;
            }
        }
        let mut below: i32 = 0;
        for i in 0..segs.len() as i32 {
            let s = segs[i as usize].clone();
            if s[0] > xs[lo as usize] || s[2] < xs[hi as usize] {
                continue;
            }
            if (s[1] as f64 + ((s[3] - s[1]) * (q[0] - s[0])) as f64 / (s[2] - s[0]) as f64) < q[1] as f64 {
                below += 1;
            }
        }
        out.push(below);
    }
    out
}
```

```csharp
static List<int> Locate(List<List<int>> segs, List<List<int>> asks)
{
    var xs = new List<int>();
    var @out = new List<int>();
    foreach (List<int> s in segs)
    {
        xs.Add(s[0]);
        xs.Add(s[2]);
    }
    xs.Sort();
    foreach (List<int> q in asks)
    {
        int lo = 0;
        int hi = xs.Count - 1;
        while (hi - lo > 1)
        {
            int mid = (lo + hi) / 2;
            if (xs[mid] <= q[0])
            {
                lo = mid;
            }
            else
            {
                hi = mid;
            }
        }
        int below = 0;
        for (int i = 0; i < segs.Count; i++)
        {
            List<int> s = segs[i];
            if (s[0] > xs[lo] || s[2] < xs[hi])
            {
                continue;
            }
            if (s[1] + (double)((s[3] - s[1]) * (q[0] - s[0])) / (s[2] - s[0]) < q[1])
            {
                below++;
            }
        }
        @out.Add(below);
    }
    return @out;
}
```
