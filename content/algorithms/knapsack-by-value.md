---
name: 価値を軸にしたナップサック
category: 動的計画法
subcategory: ナップサック・組合せ最適化
complexity: O(n × 価値の合計)
summary: 容量がとても大きいとき、「価値 v を得る最小の重さ」の表に裏返して解く。
---

## 概要

容量が 10 億もあると、容量を軸にした表は作れない。価値の合計が小さければ、表の軸と中身を入れ替えて「価値 v ちょうどにする最小の重さ」を求めればよい。軸と値の入れ替えは、動的計画法でよく効く工夫。

## 仕組み

1. 表[v] を、価値がちょうど v になる最小の重さとする(初めは無限大)
2. 品物ごとに、大きい v から「入れた場合の重さ」と比べる
3. 重さが容量以下になる、最も大きい v が答え

## 特性・トレードオフ

- **計算量**: 容量に関係しない
- **使い分け**: 容量と価値の合計の、小さい方を軸にする
- **発展**: 価値を粗く丸めると、好きな精度の近似解が速く求まる

## 実装例

`knapsackByValue([[900,3],[700,4],[1200,5],[400,2]],2000)` の結果は `9`(図と同じ入力)。

```python
def knapsack_by_value(items: list[list[int]], cap: int) -> int:
    total = 0
    for x in items:
        total += x[1]
    light = [10**9] * (total + 1)
    light[0] = 0
    for w, v in items:
        for t in range(total, v - 1, -1):
            light[t] = min(light[t], light[t - v] + w)
    best = 0
    for t in range(total + 1):
        if light[t] <= cap:
            best = t
    return best
```

```typescript
function knapsackByValue(items: number[][], cap: number): number {
  let total = 0;
  for (const x of items) {
    total += x[1];
  }
  const light = Array<number>(total + 1).fill(1e9);
  light[0] = 0;
  for (const [w, v] of items) {
    for (let t = total; t >= v; t--) {
      light[t] = Math.min(light[t], light[t - v] + w);
    }
  }
  let best = 0;
  for (let t = 0; t <= total; t++) {
    if (light[t] <= cap) {
      best = t;
    }
  }
  return best;
}
```

```cpp
#include <algorithm>
#include <vector>

int knapsackByValue(const std::vector<std::vector<int>>& items, int cap) {
    int total = 0;
    for (const std::vector<int>& x : items) {
        total += x[1];
    }
    std::vector<int> light(total + 1, 1000000000);
    light[0] = 0;
    for (const auto& item : items) {
        int w = item[0], v = item[1];
        for (int t = total; t >= v; t--) {
            light[t] = std::min(light[t], light[t - v] + w);
        }
    }
    int best = 0;
    for (int t = 0; t <= total; t++) {
        if (light[t] <= cap) {
            best = t;
        }
    }
    return best;
}
```

```rust
fn knapsack_by_value(items: &[Vec<i32>], cap: i32) -> i32 {
    let mut total: i32 = 0;
    for x in items {
        total += x[1];
    }
    let mut light = vec![1_000_000_000; (total + 1) as usize];
    light[0] = 0;
    for item in items {
        let (w, v) = (item[0], item[1]);
        for t in (v..=total).rev() {
            light[t as usize] = light[t as usize].min(light[(t - v) as usize] + w);
        }
    }
    let mut best: i32 = 0;
    for t in 0..=total {
        if light[t as usize] <= cap {
            best = t;
        }
    }
    best
}
```

```csharp
static int KnapsackByValue(List<List<int>> items, int cap)
{
    int total = 0;
    foreach (List<int> x in items)
    {
        total += x[1];
    }
    List<int> light = Enumerable.Repeat(1_000_000_000, total + 1).ToList();
    light[0] = 0;
    foreach (var item in items)
    {
        int w = item[0], v = item[1];
        for (int t = total; t >= v; t--)
        {
            light[t] = Math.Min(light[t], light[t - v] + w);
        }
    }
    int best = 0;
    for (int t = 0; t <= total; t++)
    {
        if (light[t] <= cap)
        {
            best = t;
        }
    }
    return best;
}
```
