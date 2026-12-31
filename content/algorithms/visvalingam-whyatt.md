---
name: ヴィスヴァリンガム・ワイアット法
category: 計算幾何
subcategory: 分割統治・走査
complexity: O(n log n)
summary: 三角形の面積が最も小さい点から順に消して、折れ線を簡単にする。
---

## 概要

海岸線の地図を縮めるとき、細かいぎざぎざは消したいが、大きな形は残したい。となりの 2 点との三角形が小さい点は、消しても形がほとんど変わらない。1993 年の方法で、点の大切さの順番が付くので、縮尺に合わせて好きな数まで減らせる。

## 仕組み

1. 端以外の点ごとに、となりの 2 点との三角形の面積を求める
2. 面積が最も小さい点を消し、となりの面積を計算し直す
3. 残したい数になるまで続ける

## 特性・トレードオフ

- **計算量**: ヒープを使えば O(n log n)
- **ダグラス・ポイカー法との違い**: 距離ではなく面積。自然な形になりやすい

## 実装例

`simplify([[0,3],[1,5],[2,4],[3,7],[4,6],[5,2],[6,3],[7,1],[8,6],[9,5],[10,8]],6)` の結果は `[[0,3],[3,7],[5,2],[7,1],[8,6],[10,8]]`(図と同じ入力)。

```python
def simplify(p: list[list[int]], keep: int) -> list[list[int]]:
    cur = p[:]
    while len(cur) > keep:
        best = 10**9
        at = 0
        for i in range(1, len(cur) - 1):
            a = cur[i - 1]
            b = cur[i]
            c = cur[i + 1]
            area = abs((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]))
            if area < best:
                best = area
                at = i
        next_: list[list[int]] = []
        for i in range(len(cur)):
            if i != at:
                next_.append(cur[i])
        cur = next_
    return cur
```

```typescript
function simplify(p: number[][], keep: number): number[][] {
  let cur: number[][] = [...p];
  while (cur.length > keep) {
    let best = 1e9;
    let at = 0;
    for (let i = 1; i < cur.length - 1; i++) {
      const a = cur[i - 1];
      const b = cur[i];
      const c = cur[i + 1];
      const area = Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]));
      if (area < best) {
        best = area;
        at = i;
      }
    }
    const next: number[][] = [];
    for (let i = 0; i < cur.length; i++) {
      if (i !== at) {
        next.push(cur[i]);
      }
    }
    cur = next;
  }
  return cur;
}
```

```cpp
#include <cmath>
#include <vector>

std::vector<std::vector<int>> simplify(const std::vector<std::vector<int>>& p, int keep) {
    std::vector<std::vector<int>> cur = p;
    while ((int)cur.size() > keep) {
        int best = 1000000000;
        int at = 0;
        for (int i = 1; i < (int)cur.size() - 1; i++) {
            std::vector<int> a = cur[i - 1];
            std::vector<int> b = cur[i];
            std::vector<int> c = cur[i + 1];
            int area = std::abs((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]));
            if (area < best) {
                best = area;
                at = i;
            }
        }
        std::vector<std::vector<int>> next;
        for (int i = 0; i < (int)cur.size(); i++) {
            if (i != at) {
                next.push_back(cur[i]);
            }
        }
        cur = next;
    }
    return cur;
}
```

```rust
fn simplify(p: &[Vec<i32>], keep: i32) -> Vec<Vec<i32>> {
    let mut cur = p.to_vec();
    while cur.len() as i32 > keep {
        let mut best = 1_000_000_000;
        let mut at: i32 = 0;
        for i in 1..cur.len() as i32 - 1 {
            let a = cur[(i - 1) as usize].clone();
            let b = cur[i as usize].clone();
            let c = cur[(i + 1) as usize].clone();
            let area = ((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])).abs();
            if area < best {
                best = area;
                at = i;
            }
        }
        let mut next: Vec<Vec<i32>> = vec![];
        for i in 0..cur.len() as i32 {
            if i != at {
                next.push(cur[i as usize].clone());
            }
        }
        cur = next.clone();
    }
    cur
}
```

```csharp
static List<List<int>> Simplify(List<List<int>> p, int keep)
{
    var cur = new List<List<int>>(p);
    while (cur.Count > keep)
    {
        int best = 1_000_000_000;
        int at = 0;
        for (int i = 1; i < cur.Count - 1; i++)
        {
            List<int> a = cur[i - 1];
            List<int> b = cur[i];
            List<int> c = cur[i + 1];
            int area = Math.Abs((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]));
            if (area < best)
            {
                best = area;
                at = i;
            }
        }
        var next = new List<List<int>>();
        for (int i = 0; i < cur.Count; i++)
        {
            if (i != at)
            {
                next.Add(cur[i]);
            }
        }
        cur = next;
    }
    return cur;
}
```
