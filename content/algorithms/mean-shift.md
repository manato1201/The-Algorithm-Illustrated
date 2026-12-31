---
name: 平均値シフト法
category: 機械学習
subcategory: 教師なし学習
complexity: 回数 × n²
summary: 各点を、近所の平均の方へ何度も動かし、密な所に集まった点を 1 つの組にする。
---

## 概要

k-means は、組の数を先に決めなければならない。「まわりのデータの重心へ動く」ことをくり返せば、どの点もいちばん混んだ山の頂上へ登っていき、頂上の数が組の数になる。1975 年に示され、画像の領域分けに使われて広まった。

## 仕組み

1. 各点について、半径 r の中にあるデータの平均を求める
2. 点をその平均へ動かす
3. 動かなくなったら、同じ場所に集まった点を 1 つの組にする

## 特性・トレードオフ

- **決めるもの**: 組の数ではなく、半径
- **弱点**: 計算が重い。変数が多いと、混み具合が分かりにくい

## 実装例

`meanShift([[5,5],[0,3],[3,3],[1,3],[8,4],[5,3],[3,1],[7,7],[3,2],[1,0],[8,7],[1,1],[0,4],[2,9]],3)` の結果は `[[1.5,2.125],[1.5,2.125],[1.5,2.125],[1.5,2.125],[7,5.75],[1.5,2.125],[1.5,2.125],[7,5.75],[1.5,2.125],[1.5,2.125],[7,5.75],[1.5,2.125],[1.5,2.125],[2,9]]`(図と同じ入力)。

```python
def mean_shift(data: list[list[int]], r: int) -> list[list[float]]:
    cur: list[list[float]] = []
    for p in data:
        cur.append([p[0] + 0.0, p[1] + 0.0])
    moved = 1.0
    while moved > 0.001:
        moved = 0
        next_: list[list[float]] = []
        for c in cur:
            x = 0.0
            y = 0.0
            k = 0
            for p in data:
                if (p[0] - c[0]) * (p[0] - c[0]) + (p[1] - c[1]) * (p[1] - c[1]) > r * r:
                    continue
                x += p[0]
                y += p[1]
                k += 1
            next_.append([x / k, y / k])
            moved = max(moved, abs(x / k - c[0]) + abs(y / k - c[1]))
        cur = next_
    return cur
```

```typescript
function meanShift(data: number[][], r: number): number[][] {
  let cur: number[][] = [];
  for (const p of data) {
    cur.push([p[0] + 0.0, p[1] + 0.0]);
  }
  let moved = 1.0;
  while (moved > 0.001) {
    moved = 0;
    const next: number[][] = [];
    for (const c of cur) {
      let x = 0.0;
      let y = 0.0;
      let k = 0;
      for (const p of data) {
        if ((p[0] - c[0]) * (p[0] - c[0]) + (p[1] - c[1]) * (p[1] - c[1]) > r * r) {
          continue;
        }
        x += p[0];
        y += p[1];
        k++;
      }
      next.push([x / k, y / k]);
      moved = Math.max(moved, Math.abs(x / k - c[0]) + Math.abs(y / k - c[1]));
    }
    cur = next;
  }
  return cur;
}
```

```cpp
#include <algorithm>
#include <cmath>
#include <vector>

std::vector<std::vector<double>> meanShift(const std::vector<std::vector<int>>& data, int r) {
    std::vector<std::vector<double>> cur;
    for (const std::vector<int>& p : data) {
        cur.push_back(std::vector<double>{p[0] + 0.0, p[1] + 0.0});
    }
    double moved = 1.0;
    while (moved > 0.001) {
        moved = 0.0;
        std::vector<std::vector<double>> next;
        for (const std::vector<double>& c : cur) {
            double x = 0.0;
            double y = 0.0;
            int k = 0;
            for (const std::vector<int>& p : data) {
                if ((p[0] - c[0]) * (p[0] - c[0]) + (p[1] - c[1]) * (p[1] - c[1]) > r * r) {
                    continue;
                }
                x += p[0];
                y += p[1];
                k++;
            }
            next.push_back(std::vector<double>{x / k, y / k});
            moved = std::max(moved, std::abs(x / k - c[0]) + std::abs(y / k - c[1]));
        }
        cur = next;
    }
    return cur;
}
```

```rust
fn mean_shift(data: &[Vec<i32>], r: i32) -> Vec<Vec<f64>> {
    let mut cur: Vec<Vec<f64>> = vec![];
    for p in data {
        cur.push(vec![p[0] as f64 + 0.0, p[1] as f64 + 0.0]);
    }
    let mut moved: f64 = 1.0;
    while moved > 0.001 {
        moved = 0.0;
        let mut next: Vec<Vec<f64>> = vec![];
        for c in &cur {
            let mut x: f64 = 0.0;
            let mut y: f64 = 0.0;
            let mut k: i32 = 0;
            for p in data {
                if (p[0] as f64 - c[0]) * (p[0] as f64 - c[0]) + (p[1] as f64 - c[1]) * (p[1] as f64 - c[1]) > (r * r) as f64 {
                    continue;
                }
                x += p[0] as f64;
                y += p[1] as f64;
                k += 1;
            }
            next.push(vec![x / k as f64, y / k as f64]);
            moved = moved.max((x / k as f64 - c[0]).abs() + (y / k as f64 - c[1]).abs());
        }
        cur = next.clone();
    }
    cur
}
```

```csharp
static List<List<double>> MeanShift(List<List<int>> data, int r)
{
    var cur = new List<List<double>>();
    foreach (List<int> p in data)
    {
        cur.Add(new List<double> { p[0] + 0.0, p[1] + 0.0 });
    }
    double moved = 1.0;
    while (moved > 0.001)
    {
        moved = 0.0;
        var next = new List<List<double>>();
        foreach (List<double> c in cur)
        {
            double x = 0.0;
            double y = 0.0;
            int k = 0;
            foreach (List<int> p in data)
            {
                if ((p[0] - c[0]) * (p[0] - c[0]) + (p[1] - c[1]) * (p[1] - c[1]) > r * r)
                {
                    continue;
                }
                x += p[0];
                y += p[1];
                k++;
            }
            next.Add(new List<double> { x / k, y / k });
            moved = Math.Max(moved, Math.Abs(x / k - c[0]) + Math.Abs(y / k - c[1]));
        }
        cur = next;
    }
    return cur;
}
```
