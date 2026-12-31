---
name: "2 次元のピーク探索"
category: 探索
subcategory: 配列探索
complexity: O(行 · log 列)
summary: 格子の中から、上下左右のどれよりも高い場所を 1 つ見つける。
---

## 概要

1 次元の山さがしを格子に広げたもの。真ん中の列の中で最も高い場所を選び、左右の隣が高ければそちらの半分に山がある。列の最大を選ぶことが大事で、列の中の山を選ぶだけでは正しくない。

## 仕組み

1. 真ん中の列で、最も高い行を選ぶ
2. 左右の隣と比べ、高い方の半分へ進む
3. どちらより高ければ、そこが山

## 特性・トレードオフ

- **計算量**: 列を半分にするのが log 回、1 回に 1 列を見るので O(行 · log 列)
- **理由**: 進んだ先の最大は、いまの列の最大より高い。だから外へは戻らない
- **よりよい方法**: 縦と横を交互に分けると O(行 + 列) になる

## 実装例

`findPeak2D([[4,5,6,3,2,1],[3,9,7,2,8,4],[5,2,11,12,6,3],[1,4,8,13,10,5],[2,3,5,7,6,4]])` の結果は `[3,3]`(図と同じ入力)。

```python
def find_peak2_d(g: list[list[int]]) -> list[int]:
    lo = 0
    hi = len(g[0]) - 1
    while lo <= hi:
        mid = (lo + hi) // 2
        top = 0
        for r in range(1, len(g)):
            if g[r][mid] > g[top][mid]:
                top = r
        left = g[top][mid - 1] if mid > 0 else -1
        right = g[top][mid + 1] if mid + 1 < len(g[0]) else -1
        if g[top][mid] > left and g[top][mid] > right:
            return [top, mid]
        if left > g[top][mid]:
            hi = mid - 1
        else:
            lo = mid + 1
    return [-1, -1]
```

```typescript
function findPeak2D(g: number[][]): number[] {
  let lo = 0;
  let hi = g[0].length - 1;
  while (lo <= hi) {
    const mid = Math.floor((lo + hi) / 2);
    let top = 0;
    for (let r = 1; r < g.length; r++) {
      if (g[r][mid] > g[top][mid]) {
        top = r;
      }
    }
    const left = mid > 0 ? g[top][mid - 1] : -1;
    const right = mid + 1 < g[0].length ? g[top][mid + 1] : -1;
    if (g[top][mid] > left && g[top][mid] > right) {
      return [top, mid];
    }
    if (left > g[top][mid]) {
      hi = mid - 1;
    } else {
      lo = mid + 1;
    }
  }
  return [-1, -1];
}
```

```cpp
#include <vector>

std::vector<int> findPeak2D(const std::vector<std::vector<int>>& g) {
    int lo = 0;
    int hi = (int)g[0].size() - 1;
    while (lo <= hi) {
        int mid = (lo + hi) / 2;
        int top = 0;
        for (int r = 1; r < (int)g.size(); r++) {
            if (g[r][mid] > g[top][mid]) {
                top = r;
            }
        }
        int left = mid > 0 ? g[top][mid - 1] : -1;
        int right = mid + 1 < (int)g[0].size() ? g[top][mid + 1] : -1;
        if (g[top][mid] > left && g[top][mid] > right) {
            return std::vector<int>{top, mid};
        }
        if (left > g[top][mid]) {
            hi = mid - 1;
        } else {
            lo = mid + 1;
        }
    }
    return std::vector<int>{-1, -1};
}
```

```rust
fn find_peak2_d(g: &[Vec<i32>]) -> Vec<i32> {
    let mut lo: i32 = 0;
    let mut hi = g[0].len() as i32 - 1;
    while lo <= hi {
        let mid = (lo + hi) / 2;
        let mut top: i32 = 0;
        for r in 1..g.len() as i32 {
            if g[r as usize][mid as usize] > g[top as usize][mid as usize] {
                top = r;
            }
        }
        let left = if mid > 0 { g[top as usize][(mid - 1) as usize] } else { -1 };
        let right = if mid + 1 < g[0].len() as i32 { g[top as usize][(mid + 1) as usize] } else { -1 };
        if g[top as usize][mid as usize] > left && g[top as usize][mid as usize] > right {
            return vec![top, mid];
        }
        if left > g[top as usize][mid as usize] {
            hi = mid - 1;
        } else {
            lo = mid + 1;
        }
    }
    vec![-1, -1]
}
```

```csharp
static List<int> FindPeak2D(List<List<int>> g)
{
    int lo = 0;
    int hi = g[0].Count - 1;
    while (lo <= hi)
    {
        int mid = (lo + hi) / 2;
        int top = 0;
        for (int r = 1; r < g.Count; r++)
        {
            if (g[r][mid] > g[top][mid])
            {
                top = r;
            }
        }
        int left = mid > 0 ? g[top][mid - 1] : -1;
        int right = mid + 1 < g[0].Count ? g[top][mid + 1] : -1;
        if (g[top][mid] > left && g[top][mid] > right)
        {
            return new List<int> { top, mid };
        }
        if (left > g[top][mid])
        {
            hi = mid - 1;
        }
        else
        {
            lo = mid + 1;
        }
    }
    return new List<int> { -1, -1 };
}
```
