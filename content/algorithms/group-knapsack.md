---
name: グループナップサック
category: 動的計画法
subcategory: ナップサック・組合せ最適化
complexity: O(品物の数 × 容量)
summary: 「各グループから 1 つまで」という決まりつきのナップサック問題を解く。
---

## 概要

旅行の宿は 1 泊に 1 つ、装備は部位ごとに 1 つ。同じ仲間の品を 2 つ選ばせないために、容量のループの内側でグループの品を比べる。ループの順番を入れ替えるだけで、決まりの意味が変わる。

## 仕組み

1. グループを 1 つずつ見る
2. 容量を大きい方から順に選ぶ
3. その容量で「何も選ばない」「グループの品のどれか 1 つ」を比べる

## 特性・トレードオフ

- **計算量**: 品物の総数 × 容量
- **順番の意味**: 品物のループを外側にすると、同じグループから 2 つ選べてしまう
- **応用**: 品ごとに「強化の段階」を 1 つ選ぶ、といった設定

## 実装例

`groupKnapsack([[[2,5],[3,8]],[[1,3],[4,9]],[[2,4],[3,7]]],7)` の結果は `18`(図と同じ入力)。

```python
def group_knapsack(groups: list[list[list[int]]], cap: int) -> int:
    best = [0] * (cap + 1)
    for g in range(len(groups)):
        for c in range(cap, -1, -1):
            for w, v in groups[g]:
                if w <= c:
                    best[c] = max(best[c], best[c - w] + v)
    return best[cap]
```

```typescript
function groupKnapsack(groups: number[][][], cap: number): number {
  const best = Array<number>(cap + 1).fill(0);
  for (let g = 0; g < groups.length; g++) {
    for (let c = cap; c >= 0; c--) {
      for (const [w, v] of groups[g]) {
        if (w <= c) {
          best[c] = Math.max(best[c], best[c - w] + v);
        }
      }
    }
  }
  return best[cap];
}
```

```cpp
#include <algorithm>
#include <vector>

int groupKnapsack(const std::vector<std::vector<std::vector<int>>>& groups, int cap) {
    std::vector<int> best(cap + 1, 0);
    for (int g = 0; g < (int)groups.size(); g++) {
        for (int c = cap; c >= 0; c--) {
            for (const auto& item : groups[g]) {
                int w = item[0], v = item[1];
                if (w <= c) {
                    best[c] = std::max(best[c], best[c - w] + v);
                }
            }
        }
    }
    return best[cap];
}
```

```rust
fn group_knapsack(groups: &[Vec<Vec<i32>>], cap: i32) -> i32 {
    let mut best = vec![0; (cap + 1) as usize];
    for g in 0..groups.len() as i32 {
        for c in (0..=cap).rev() {
            for item in &groups[g as usize] {
                let (w, v) = (item[0], item[1]);
                if w <= c {
                    best[c as usize] = best[c as usize].max(best[(c - w) as usize] + v);
                }
            }
        }
    }
    best[cap as usize]
}
```

```csharp
static int GroupKnapsack(List<List<List<int>>> groups, int cap)
{
    List<int> best = Enumerable.Repeat(0, cap + 1).ToList();
    for (int g = 0; g < groups.Count; g++)
    {
        for (int c = cap; c >= 0; c--)
        {
            foreach (var item in groups[g])
            {
                int w = item[0], v = item[1];
                if (w <= c)
                {
                    best[c] = Math.Max(best[c], best[c - w] + v);
                }
            }
        }
    }
    return best[cap];
}
```
