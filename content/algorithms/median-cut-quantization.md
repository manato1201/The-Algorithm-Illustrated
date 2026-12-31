---
name: メディアンカット法
category: コンピュータビジョン
subcategory: 画像変換
complexity: O(n log n)
summary: 使われている色の集まりを、いちばん広がった向きで半分ずつに分け、少ない色で画像を表す。
---

## 概要

昔の画面は、同時に 256 色しか出せなかった。よく使う色を細かく、使わない色を粗く選びたい。1980 年にヘクバートは、色を点と見て箱に入れ、画素の数が半分になるように切っていく方法を考えた。GIF 画像の色選びに長く使われた。

## 仕組み

1. すべての色を 1 つの箱に入れる
2. いちばん広がっている向きに並べ、真ん中で箱を 2 つに切る
3. 箱が必要な数になったら、それぞれの平均を代表の色にする

## 特性・トレードオフ

- **計算量**: 並べ替えが中心
- **長所**: どの代表の色も、同じくらいの数の画素を受け持つ

## 実装例

`medianCut([[1,1],[2,2],[1,3],[2,1],[8,2],[9,3],[8,8],[9,9],[7,9],[8,7],[2,8],[3,9]],4)` の結果は `[[1.6667,1.3333],[8.3333,4],[2,6.6667],[8,8.6667]]`(図と同じ入力)。

```python
def median_cut(color: list[list[int]], want: int) -> list[list[float]]:
    boxes = [color]
    while len(boxes) < want:
        pick = 0
        axis = 0
        wide = -1
        for k in range(len(boxes)):
            for d in range(2):
                lo = 10**9
                hi = -10**9
                for p in boxes[k]:
                    lo = min(lo, p[d])
                    hi = max(hi, p[d])
                if hi - lo > wide:
                    wide = hi - lo
                    pick = k
                    axis = d
        b = boxes[pick][:]
        b.sort(key=lambda p: p[axis])
        half = len(b) // 2
        boxes[pick] = b[0:half]
        boxes.append(b[half:len(b)])
    out: list[list[float]] = []
    for b in boxes:
        x = 0
        y = 0
        for p in b:
            x += p[0]
            y += p[1]
        out.append([x / len(b), y / len(b)])
    return out
```

```typescript
function medianCut(color: number[][], want: number): number[][] {
  const boxes: number[][][] = [color];
  while (boxes.length < want) {
    let pick = 0;
    let axis = 0;
    let wide = -1;
    for (let k = 0; k < boxes.length; k++) {
      for (let d = 0; d < 2; d++) {
        let lo = 1e9;
        let hi = -1e9;
        for (const p of boxes[k]) {
          lo = Math.min(lo, p[d]);
          hi = Math.max(hi, p[d]);
        }
        if (hi - lo > wide) {
          wide = hi - lo;
          pick = k;
          axis = d;
        }
      }
    }
    const b = [...boxes[pick]];
    b.sort((x, y) => x[axis] - y[axis]);
    const half = Math.floor(b.length / 2);
    boxes[pick] = b.slice(0, half);
    boxes.push(b.slice(half, b.length));
  }
  const out: number[][] = [];
  for (const b of boxes) {
    let x = 0;
    let y = 0;
    for (const p of b) {
      x += p[0];
      y += p[1];
    }
    out.push([x / b.length, y / b.length]);
  }
  return out;
}
```

```cpp
#include <algorithm>
#include <vector>

std::vector<std::vector<double>> medianCut(const std::vector<std::vector<int>>& color, int want) {
    std::vector<std::vector<std::vector<int>>> boxes = {color};
    while ((int)boxes.size() < want) {
        int pick = 0;
        int axis = 0;
        int wide = -1;
        for (int k = 0; k < (int)boxes.size(); k++) {
            for (int d = 0; d < 2; d++) {
                int lo = 1000000000;
                int hi = -1000000000;
                for (const std::vector<int>& p : boxes[k]) {
                    lo = std::min(lo, p[d]);
                    hi = std::max(hi, p[d]);
                }
                if (hi - lo > wide) {
                    wide = hi - lo;
                    pick = k;
                    axis = d;
                }
            }
        }
        std::vector<std::vector<int>> b = boxes[pick];
        std::stable_sort(b.begin(), b.end(), [&](const auto& x, const auto& y) { return x[axis] < y[axis]; });
        int half = (int)b.size() / 2;
        boxes[pick] = std::vector<std::vector<int>>(b.begin() + 0, b.begin() + half);
        boxes.push_back(std::vector<std::vector<int>>(b.begin() + half, b.begin() + (int)b.size()));
    }
    std::vector<std::vector<double>> out;
    for (const std::vector<std::vector<int>>& b : boxes) {
        int x = 0;
        int y = 0;
        for (const std::vector<int>& p : b) {
            x += p[0];
            y += p[1];
        }
        out.push_back(std::vector<double>{(double)x / (int)b.size(), (double)y / (int)b.size()});
    }
    return out;
}
```

```rust
fn median_cut(color: &[Vec<i32>], want: i32) -> Vec<Vec<f64>> {
    let mut boxes = vec![color.to_vec()];
    while (boxes.len() as i32) < want {
        let mut pick: i32 = 0;
        let mut axis: i32 = 0;
        let mut wide: i32 = -1;
        for k in 0..boxes.len() as i32 {
            for d in 0..2 {
                let mut lo = 1_000_000_000;
                let mut hi = -1_000_000_000;
                for p in &boxes[k as usize] {
                    lo = lo.min(p[d as usize]);
                    hi = hi.max(p[d as usize]);
                }
                if hi - lo > wide {
                    wide = hi - lo;
                    pick = k;
                    axis = d;
                }
            }
        }
        let mut b = boxes[pick as usize].clone();
        b.sort_by_key(|p| p[axis as usize]);
        let half = b.len() as i32 / 2;
        boxes[pick as usize] = b[0..half as usize].to_vec();
        boxes.push(b[half as usize..(b.len() as i32) as usize].to_vec());
    }
    let mut out: Vec<Vec<f64>> = vec![];
    for b in &boxes {
        let mut x: i32 = 0;
        let mut y: i32 = 0;
        for p in b {
            x += p[0];
            y += p[1];
        }
        out.push(vec![x as f64 / (b.len() as i32) as f64, y as f64 / (b.len() as i32) as f64]);
    }
    out
}
```

```csharp
static List<List<double>> MedianCut(List<List<int>> color, int want)
{
    var boxes = new List<List<List<int>>> { color };
    while (boxes.Count < want)
    {
        int pick = 0;
        int axis = 0;
        int wide = -1;
        for (int k = 0; k < boxes.Count; k++)
        {
            for (int d = 0; d < 2; d++)
            {
                int lo = 1_000_000_000;
                int hi = -1_000_000_000;
                foreach (List<int> p in boxes[k])
                {
                    lo = Math.Min(lo, p[d]);
                    hi = Math.Max(hi, p[d]);
                }
                if (hi - lo > wide)
                {
                    wide = hi - lo;
                    pick = k;
                    axis = d;
                }
            }
        }
        var b = new List<List<int>>(boxes[pick]);
        b = b.OrderBy(p => p[axis]).ToList();
        int half = b.Count / 2;
        boxes[pick] = b.GetRange(0, half - 0);
        boxes.Add(b.GetRange(half, b.Count - half));
    }
    var @out = new List<List<double>>();
    foreach (List<List<int>> b in boxes)
    {
        int x = 0;
        int y = 0;
        foreach (List<int> p in b)
        {
            x += p[0];
            y += p[1];
        }
        @out.Add(new List<double> { (double)x / b.Count, (double)y / b.Count });
    }
    return @out;
}
```
