---
name: ガブリエルグラフ
category: 計算幾何
subcategory: 三角形分割・分割図
complexity: O(n³)
summary: "2 点を直径とする円の中に、ほかの点がなければ結ぶ。"
---

## 概要

「近い点どうし」を結びたいが、距離の基準を 1 つ決めると、混んだ所は結びすぎ、まばらな所はつながらない。2 点の間に邪魔者がいるかどうかで決めれば、混み具合に合わせてほどよく結べる。1969 年に、地域の違いの分析のために作られた。

## 仕組み

1. 2 点を選ぶ
2. 2 点を直径の両端とする円を考える
3. 円の中にほかの点がなければ結ぶ

## 特性・トレードオフ

- **計算量**: 素朴には O(n³)。ドロネー三角形分割の辺だけ調べれば O(n log n)
- **関係**: 最小全域木を必ず含み、ドロネー三角形分割に含まれる
- **使いどころ**: 無線の中継のつなぎ方、点の集まりの分析

## 実装例

`gabriel([[1,2],[4,1],[8,2],[2,6],[5,5],[9,7],[5,9]])` の結果は `[[0,1],[0,3],[0,4],[1,2],[1,4],[2,4],[2,5],[3,4],[3,6],[4,5],[4,6],[5,6]]`(図と同じ入力)。

```python
def gabriel(p: list[list[int]]) -> list[list[int]]:
    n = len(p)
    out: list[list[int]] = []
    for a in range(n):
        for b in range(a + 1, n):
            cx = (p[a][0] + p[b][0]) / 2
            cy = (p[a][1] + p[b][1]) / 2
            r = ((p[a][0] - p[b][0]) * (p[a][0] - p[b][0]) + (p[a][1] - p[b][1]) * (p[a][1] - p[b][1])) / 4
            block = -1
            for k in range(n):
                if k == a or k == b:
                    continue
                d = (p[k][0] - cx) * (p[k][0] - cx) + (p[k][1] - cy) * (p[k][1] - cy)
                if d <= r:
                    block = k
            if block < 0:
                out.append([a, b])
    return out
```

```typescript
function gabriel(p: number[][]): number[][] {
  const n = p.length;
  const out: number[][] = [];
  for (let a = 0; a < n; a++) {
    for (let b = a + 1; b < n; b++) {
      const cx = (p[a][0] + p[b][0]) / 2;
      const cy = (p[a][1] + p[b][1]) / 2;
      const r = ((p[a][0] - p[b][0]) * (p[a][0] - p[b][0]) + (p[a][1] - p[b][1]) * (p[a][1] - p[b][1])) / 4;
      let block = -1;
      for (let k = 0; k < n; k++) {
        if (k === a || k === b) {
          continue;
        }
        const d = (p[k][0] - cx) * (p[k][0] - cx) + (p[k][1] - cy) * (p[k][1] - cy);
        if (d <= r) {
          block = k;
        }
      }
      if (block < 0) {
        out.push([a, b]);
      }
    }
  }
  return out;
}
```

```cpp
#include <vector>

std::vector<std::vector<int>> gabriel(const std::vector<std::vector<int>>& p) {
    int n = (int)p.size();
    std::vector<std::vector<int>> out;
    for (int a = 0; a < n; a++) {
        for (int b = a + 1; b < n; b++) {
            double cx = (p[a][0] + p[b][0]) / 2.0;
            double cy = (p[a][1] + p[b][1]) / 2.0;
            double r = ((p[a][0] - p[b][0]) * (p[a][0] - p[b][0]) + (p[a][1] - p[b][1]) * (p[a][1] - p[b][1])) / 4.0;
            int block = -1;
            for (int k = 0; k < n; k++) {
                if (k == a || k == b) {
                    continue;
                }
                double d = (p[k][0] - cx) * (p[k][0] - cx) + (p[k][1] - cy) * (p[k][1] - cy);
                if (d <= r) {
                    block = k;
                }
            }
            if (block < 0) {
                out.push_back(std::vector<int>{a, b});
            }
        }
    }
    return out;
}
```

```rust
fn gabriel(p: &[Vec<i32>]) -> Vec<Vec<i32>> {
    let n = p.len() as i32;
    let mut out: Vec<Vec<i32>> = vec![];
    for a in 0..n {
        for b in a + 1..n {
            let cx = (p[a as usize][0] + p[b as usize][0]) as f64 / 2.0;
            let cy = (p[a as usize][1] + p[b as usize][1]) as f64 / 2.0;
            let r = ((p[a as usize][0] - p[b as usize][0]) * (p[a as usize][0] - p[b as usize][0]) + (p[a as usize][1] - p[b as usize][1]) * (p[a as usize][1] - p[b as usize][1])) as f64 / 4.0;
            let mut block: i32 = -1;
            for k in 0..n {
                if k == a || k == b {
                    continue;
                }
                let d = (p[k as usize][0] as f64 - cx) * (p[k as usize][0] as f64 - cx) + (p[k as usize][1] as f64 - cy) * (p[k as usize][1] as f64 - cy);
                if d <= r {
                    block = k;
                }
            }
            if block < 0 {
                out.push(vec![a, b]);
            }
        }
    }
    out
}
```

```csharp
static List<List<int>> Gabriel(List<List<int>> p)
{
    int n = p.Count;
    var @out = new List<List<int>>();
    for (int a = 0; a < n; a++)
    {
        for (int b = a + 1; b < n; b++)
        {
            double cx = (p[a][0] + p[b][0]) / 2.0;
            double cy = (p[a][1] + p[b][1]) / 2.0;
            double r = ((p[a][0] - p[b][0]) * (p[a][0] - p[b][0]) + (p[a][1] - p[b][1]) * (p[a][1] - p[b][1])) / 4.0;
            int block = -1;
            for (int k = 0; k < n; k++)
            {
                if (k == a || k == b)
                {
                    continue;
                }
                double d = (p[k][0] - cx) * (p[k][0] - cx) + (p[k][1] - cy) * (p[k][1] - cy);
                if (d <= r)
                {
                    block = k;
                }
            }
            if (block < 0)
            {
                @out.Add(new List<int> { a, b });
            }
        }
    }
    return @out;
}
```
