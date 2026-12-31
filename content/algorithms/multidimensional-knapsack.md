---
name: "2 次元の費用のナップサック"
category: 動的計画法
subcategory: ナップサック・組合せ最適化
complexity: O(n × 重さ × 体積)
summary: 重さと体積のように、制限が 2 つあるナップサック問題を解く。
---

## 概要

荷物には重さだけでなくかさもある。制限が増えても「入れる・入れない」の 2 択は同じで、表の軸を 1 本増やせばよい。軸を後ろから見れば、品物の軸は省いて表 1 枚で済む。

## 仕組み

1. 表[w][v] を、重さ w・体積 v までで得られる価値の最大とする
2. 品物ごとに、大きい w・v から順に「入れた場合」と比べる
3. 最後のマスが答え

## 特性・トレードオフ

- **計算量**: 品物の数 × 重さの上限 × 体積の上限
- **後ろから見る理由**: 前から見ると、同じ品物を 2 回入れてしまう
- **限界**: 制限の種類が増えるたびに、表が掛け算で大きくなる

## 実装例

`knapsack2([[2,1,6],[1,3,7],[3,2,9],[2,2,8]],5,4)` の結果は `17`(図と同じ入力)。

```python
def knapsack2(items: list[list[int]], max_w: int, max_v: int) -> int:
    best = [[0] * (max_v + 1) for _ in range(max_w + 1)]
    for w, v, gain in items:
        for i in range(max_w, w - 1, -1):
            for j in range(max_v, v - 1, -1):
                if best[i - w][j - v] + gain > best[i][j]:
                    best[i][j] = best[i - w][j - v] + gain
    return best[max_w][max_v]
```

```typescript
function knapsack2(items: number[][], maxW: number, maxV: number): number {
  const best = Array.from({ length: maxW + 1 }, () => Array<number>(maxV + 1).fill(0));
  for (const [w, v, gain] of items) {
    for (let i = maxW; i >= w; i--) {
      for (let j = maxV; j >= v; j--) {
        if (best[i - w][j - v] + gain > best[i][j]) {
          best[i][j] = best[i - w][j - v] + gain;
        }
      }
    }
  }
  return best[maxW][maxV];
}
```

```cpp
#include <vector>

int knapsack2(const std::vector<std::vector<int>>& items, int maxW, int maxV) {
    std::vector<std::vector<int>> best(maxW + 1, std::vector<int>(maxV + 1, 0));
    for (const auto& item : items) {
        int w = item[0], v = item[1], gain = item[2];
        for (int i = maxW; i >= w; i--) {
            for (int j = maxV; j >= v; j--) {
                if (best[i - w][j - v] + gain > best[i][j]) {
                    best[i][j] = best[i - w][j - v] + gain;
                }
            }
        }
    }
    return best[maxW][maxV];
}
```

```rust
fn knapsack2(items: &[Vec<i32>], max_w: i32, max_v: i32) -> i32 {
    let mut best = vec![vec![0; (max_v + 1) as usize]; (max_w + 1) as usize];
    for item in items {
        let (w, v, gain) = (item[0], item[1], item[2]);
        for i in (w..=max_w).rev() {
            for j in (v..=max_v).rev() {
                if best[(i - w) as usize][(j - v) as usize] + gain > best[i as usize][j as usize] {
                    best[i as usize][j as usize] = best[(i - w) as usize][(j - v) as usize] + gain;
                }
            }
        }
    }
    best[max_w as usize][max_v as usize]
}
```

```csharp
static int Knapsack2(List<List<int>> items, int maxW, int maxV)
{
    List<List<int>> best = Enumerable.Range(0, maxW + 1).Select(_ => Enumerable.Repeat(0, maxV + 1).ToList()).ToList();
    foreach (var item in items)
    {
        int w = item[0], v = item[1], gain = item[2];
        for (int i = maxW; i >= w; i--)
        {
            for (int j = maxV; j >= v; j--)
            {
                if (best[i - w][j - v] + gain > best[i][j])
                {
                    best[i][j] = best[i - w][j - v] + gain;
                }
            }
        }
    }
    return best[maxW][maxV];
}
```
