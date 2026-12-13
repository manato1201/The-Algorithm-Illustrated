---
name: ヒストグラム中の最大長方形
category: ゲーム/競技プログラミング
subcategory: 競技プログラミング典型
complexity: O(n)時間、O(n)追加メモリ
summary: 棒グラフの中に収まる最大の長方形の面積を、単調スタックで1回の走査で求める。
---

## 概要

幅1の棒が並んだヒストグラムの中に、棒からはみ出さずに描ける長方形の最大面積を求める問題である。長方形の高さは、その範囲で最も低い棒に合わせるしかない。したがって各棒について「自分が最小になる範囲の幅」が分かれば面積が計算できる。単調非減少スタック(等しい高さは積んだままにする)を使うと、その幅を全棒分まとめて1回の走査で求められる。

## 仕組み

1. 棒を左から見て、位置をスタックに積む(スタック内の高さは非減少列に保つ。高さは非負を前提とする)
2. 今の棒がスタック頂点より低ければ、頂点の棒は「右側の境界」が今の位置で確定するので取り出す
3. 取り出した棒について、左側の境界は新しいスタック頂点、右側の境界は今の位置。幅 = 右境界 - 左境界 - 1、面積 = 高さ × 幅
4. 末尾に高さ0の番兵を置くことで、残った棒もすべて取り出して処理する

## 特性・トレードオフ

- **計算量**: 各棒は積む・取り出すが1回ずつなのでO(n)時間。スタックにO(n)メモリ
- **考え方の核**: 「自分より低い棒が来た瞬間に、自分の担当範囲が確定する」という単調スタックの典型的な使い方
- **等しい高さの扱い**: 取り出す条件を「より大きい」にするか「以上」にするかで、等しい棒同士の範囲の分け方が変わるが、最大面積そのものはどちらでも正しく求まる
- **応用**: 2次元の最大長方形(各行を底辺とするヒストグラムに帰着)など、格子上の問題の部品になる

## 実装例

```python
def largest_rectangle_area(heights: list[int]) -> int:
    stack: list[int] = []  # 高さが単調非減少になる位置のスタック
    best = 0
    for i in range(len(heights) + 1):
        cur = heights[i] if i < len(heights) else 0  # 末尾は番兵
        while stack and heights[stack[-1]] > cur:
            idx = stack.pop()
            left_bound = stack[-1] if stack else -1
            width = i - left_bound - 1
            best = max(best, heights[idx] * width)
        stack.append(i)
    return best
```

```typescript
function largestRectangleArea(heights: number[]): number {
  const stack: number[] = []; // 高さが単調非減少になる位置のスタック
  let best = 0;
  for (let i = 0; i <= heights.length; i++) {
    const cur = i < heights.length ? heights[i] : 0; // 末尾は番兵
    while (stack.length > 0 && heights[stack[stack.length - 1]] > cur) {
      const idx = stack.pop() as number;
      const leftBound = stack.length > 0 ? stack[stack.length - 1] : -1;
      const width = i - leftBound - 1;
      best = Math.max(best, heights[idx] * width);
    }
    stack.push(i);
  }
  return best;
}
```

```cpp
#include <algorithm>
#include <vector>

int largestRectangleArea(const std::vector<int>& heights) {
    std::vector<int> stack;  // 高さが単調非減少になる位置のスタック
    int best = 0;
    int n = static_cast<int>(heights.size());
    for (int i = 0; i <= n; i++) {
        int cur = i < n ? heights[i] : 0;  // 末尾は番兵
        while (!stack.empty() && heights[stack.back()] > cur) {
            int idx = stack.back();
            stack.pop_back();
            int leftBound = stack.empty() ? -1 : stack.back();
            int width = i - leftBound - 1;
            best = std::max(best, heights[idx] * width);
        }
        stack.push_back(i);
    }
    return best;
}
```

```rust
fn largest_rectangle_area(heights: &[i32]) -> i32 {
    let mut stack: Vec<isize> = Vec::new(); // 高さが単調非減少になる位置のスタック
    let mut best = 0;
    let n = heights.len() as isize;
    for i in 0..=n {
        let cur = if i < n { heights[i as usize] } else { 0 }; // 末尾は番兵
        while let Some(&top) = stack.last() {
            if heights[top as usize] <= cur {
                break;
            }
            stack.pop();
            let left_bound = stack.last().copied().unwrap_or(-1);
            let width = i - left_bound - 1;
            best = best.max(heights[top as usize] * width as i32);
        }
        stack.push(i);
    }
    best
}
```

```csharp
using System;
using System.Collections.Generic;
using System.Linq;

static int LargestRectangleArea(int[] heights)
{
    var stack = new List<int>(); // 高さが単調非減少になる位置のスタック
    int best = 0;
    for (int i = 0; i <= heights.Length; i++)
    {
        int cur = i < heights.Length ? heights[i] : 0; // 末尾は番兵
        while (stack.Count > 0 && heights[stack[stack.Count - 1]] > cur)
        {
            int idx = stack[stack.Count - 1];
            stack.RemoveAt(stack.Count - 1);
            int leftBound = stack.Count > 0 ? stack[stack.Count - 1] : -1;
            int width = i - leftBound - 1;
            best = Math.Max(best, heights[idx] * width);
        }
        stack.Add(i);
    }
    return best;
}
```
