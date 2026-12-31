---
name: 点から多角形を作る
category: 計算幾何
subcategory: 凸包・多角形
complexity: O(n log n)
summary: ばらばらの点を、自分と交わらない 1 つの多角形につなぐ。
---

## 概要

点を適当な順につなぐと、線が交わってしまう。いちばん下の点から見た角度の順に並べてつなげば、辺は扇のように広がるだけなので、決して交わらない。グラハムスキャンの最初の準備と同じ。

## 仕組み

1. いちばん下(同じなら左)の点を選ぶ
2. その点から見た角度の順に、ほかの点を並べる
3. 順につないで、最初の点に戻る

## 特性・トレードオフ

- **計算量**: 並べ替えの O(n log n)
- **角度を求めなくてよい**: 外積の符号で前後が分かる
- **別の形**: 交わらない多角形は 1 つとは限らない

## 実装例

`simplePolygon([[2,7],[5,1],[8,6],[3,4],[7,2],[6,8],[4,6],[9,4]])` の結果は `[[5,1],[7,2],[9,4],[8,6],[6,8],[4,6],[2,7],[3,4]]`(図と同じ入力)。

```python
def simple_polygon(pts: list[list[int]]) -> list[list[int]]:
    pts = [row[:] for row in pts]
    pts.sort(key=lambda p: p[1] * 1000 + p[0])
    base = pts[0]
    # 挿入ソート。外積が負なら、相手の方が角度が小さい
    for i in range(2, len(pts)):
        for j in range(i, 1, -1):
            a = pts[j - 1]
            b = pts[j]
            if (a[0] - base[0]) * (b[1] - base[1]) - (a[1] - base[1]) * (b[0] - base[0]) >= 0:
                break
            pts[j - 1], pts[j] = pts[j], pts[j - 1]
    return pts
```

```typescript
function simplePolygon(pts: number[][]): number[][] {
  pts = pts.map((row) => [...row]);
  pts.sort((x, y) => x[1] * 1000 + x[0] - (y[1] * 1000 + y[0]));
  const base = pts[0];
  // 挿入ソート。外積が負なら、相手の方が角度が小さい
  for (let i = 2; i < pts.length; i++) {
    for (let j = i; j > 1; j--) {
      const a = pts[j - 1];
      const b = pts[j];
      if ((a[0] - base[0]) * (b[1] - base[1]) - (a[1] - base[1]) * (b[0] - base[0]) >= 0) {
        break;
      }
      [pts[j - 1], pts[j]] = [pts[j], pts[j - 1]];
    }
  }
  return pts;
}
```

```cpp
#include <algorithm>
#include <utility>
#include <vector>

std::vector<std::vector<int>> simplePolygon(std::vector<std::vector<int>> pts) {
    std::stable_sort(pts.begin(), pts.end(), [&](const auto& x, const auto& y) { return x[1] * 1000 + x[0] < y[1] * 1000 + y[0]; });
    std::vector<int> base = pts[0];
    // 挿入ソート。外積が負なら、相手の方が角度が小さい
    for (int i = 2; i < (int)pts.size(); i++) {
        for (int j = i; j > 1; j--) {
            std::vector<int> a = pts[j - 1];
            std::vector<int> b = pts[j];
            if ((a[0] - base[0]) * (b[1] - base[1]) - (a[1] - base[1]) * (b[0] - base[0]) >= 0) {
                break;
            }
            std::swap(pts[j - 1], pts[j]);
        }
    }
    return pts;
}
```

```rust
fn simple_polygon(pts: &[Vec<i32>]) -> Vec<Vec<i32>> {
    let mut pts = pts.to_vec();
    pts.sort_by_key(|p| p[1] * 1000 + p[0]);
    let base = pts[0].clone();
    // 挿入ソート。外積が負なら、相手の方が角度が小さい
    for i in 2..pts.len() as i32 {
        for j in (2..=i).rev() {
            let a = pts[(j - 1) as usize].clone();
            let b = pts[j as usize].clone();
            if (a[0] - base[0]) * (b[1] - base[1]) - (a[1] - base[1]) * (b[0] - base[0]) >= 0 {
                break;
            }
            pts.swap((j - 1) as usize, j as usize);
        }
    }
    pts
}
```

```csharp
static List<List<int>> SimplePolygon(List<List<int>> pts)
{
    pts = pts.Select(row => new List<int>(row)).ToList();
    pts = pts.OrderBy(p => p[1] * 1000 + p[0]).ToList();
    List<int> @base = pts[0];
    // 挿入ソート。外積が負なら、相手の方が角度が小さい
    for (int i = 2; i < pts.Count; i++)
    {
        for (int j = i; j > 1; j--)
        {
            List<int> a = pts[j - 1];
            List<int> b = pts[j];
            if ((a[0] - @base[0]) * (b[1] - @base[1]) - (a[1] - @base[1]) * (b[0] - @base[0]) >= 0)
            {
                break;
            }
            (pts[j - 1], pts[j]) = (pts[j], pts[j - 1]);
        }
    }
    return pts;
}
```
