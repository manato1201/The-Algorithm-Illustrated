---
name: 有界ナップサック問題
category: 動的計画法
subcategory: ナップサック・組合せ最適化
complexity: O(n・W・C)
summary: 各品物に個数上限がある詰め込みで、容量内で価値を最大化する組み合わせを表で求める。
---

## 概要

0-1ナップサックでは各品物は1個だけ、無制限ナップサックでは何個でも入れられる。現実の在庫や部品のように「種類ごとに在庫数が決まっている」場合はその中間になり、これが有界(bounded)ナップサックである。個数上限を無視すると存在しない組み合わせを数えてしまい、逆に1個ずつ別品物として展開すると表が膨らむため、上限を漸化式に組み込む工夫が必要になる。

## 仕組み

1. `dp[c]` を「容量c以内で得られる最大価値」とし、品物の種類ごとに表を更新する。
2. 種類i(重さw、価値v、在庫k個)については、入れる個数t=0..kをすべて試し、`dp[c] = max(dp[c], dp[c-t・w] + t・v)` とする。
3. 容量を大きい方から小さい方へ更新すれば、`dp[c-t・w]` はまだ今回の種類で更新されていない古い値なので、同じ種類を上限以上に使う事故が起きない。
4. 全種類を処理した後の `dp[W]` が答えになる。

## 特性・トレードオフ

- **計算量**: O(n・W・C)(n=種類数、W=容量、C=在庫数の最大)。容量に対して疑似多項式時間である点は0-1版と同じ。
- **二進分割**: 在庫k個を1,2,4,…個の束に分けて0-1品物として扱うと、種類あたり O(log k) 束で済み全体が O(n・W・log C) になる。
- **メモリ**: 1次元配列 O(W) で足りる。ただし「どの品物を何個入れたか」の復元には履歴が別途必要。

## 使うときの注意

容量を小さい方から更新すると同じ種類を無制限に使える無制限ナップサックになってしまう。更新方向が個数上限を守る要である。

## 実装例

```python
def bounded_knapsack(weights: list[int], values: list[int],
                     counts: list[int], capacity: int) -> int:
    dp = [0] * (capacity + 1)
    for w, v, cnt in zip(weights, values, counts):
        # 容量を降順に更新し、同じ種類の再利用を防ぐ
        for c in range(capacity, -1, -1):
            for t in range(1, cnt + 1):
                if t * w <= c:
                    dp[c] = max(dp[c], dp[c - t * w] + t * v)
    return dp[capacity]
```

```typescript
function boundedKnapsack(weights: number[], values: number[],
                         counts: number[], capacity: number): number {
  const dp = new Array<number>(capacity + 1).fill(0);
  for (let i = 0; i < weights.length; i++) {
    const [w, v, cnt] = [weights[i], values[i], counts[i]];
    // 容量を降順に更新し、同じ種類の再利用を防ぐ
    for (let c = capacity; c >= 0; c--) {
      for (let t = 1; t <= cnt; t++) {
        if (t * w <= c) dp[c] = Math.max(dp[c], dp[c - t * w] + t * v);
      }
    }
  }
  return dp[capacity];
}
```

```cpp
#include <vector>
#include <algorithm>

int boundedKnapsack(const std::vector<int>& weights,
                    const std::vector<int>& values,
                    const std::vector<int>& counts, int capacity) {
    std::vector<int> dp(capacity + 1, 0);
    for (size_t i = 0; i < weights.size(); i++) {
        int w = weights[i], v = values[i], cnt = counts[i];
        // 容量を降順に更新し、同じ種類の再利用を防ぐ
        for (int c = capacity; c >= 0; c--) {
            for (int t = 1; t <= cnt; t++) {
                if (t * w <= c) dp[c] = std::max(dp[c], dp[c - t * w] + t * v);
            }
        }
    }
    return dp[capacity];
}
```

```rust
fn bounded_knapsack(weights: &[i32], values: &[i32],
                    counts: &[i32], capacity: usize) -> i32 {
    let mut dp = vec![0i32; capacity + 1];
    for i in 0..weights.len() {
        let (w, v, cnt) = (weights[i] as usize, values[i], counts[i]);
        // 容量を降順に更新し、同じ種類の再利用を防ぐ
        for c in (0..=capacity).rev() {
            for t in 1..=cnt as usize {
                if t * w <= c {
                    dp[c] = dp[c].max(dp[c - t * w] + t as i32 * v);
                }
            }
        }
    }
    dp[capacity]
}
```

```csharp
static int BoundedKnapsack(int[] weights, int[] values,
                           int[] counts, int capacity)
{
    var dp = new int[capacity + 1];
    for (int i = 0; i < weights.Length; i++)
    {
        int w = weights[i], v = values[i], cnt = counts[i];
        // 容量を降順に更新し、同じ種類の再利用を防ぐ
        for (int c = capacity; c >= 0; c--)
        {
            for (int t = 1; t <= cnt; t++)
            {
                if (t * w <= c) dp[c] = Math.Max(dp[c], dp[c - t * w] + t * v);
            }
        }
    }
    return dp[capacity];
}
```
