---
name: 木の上のナップサック
category: 動的計画法
subcategory: ナップサック・組合せ最適化
complexity: O(V × 容量²)
summary: 親を選ばないと子を選べない、という決まりつきで k 個を選び、合計を最大にする。
---

## 概要

「前の授業を取らないと次の授業を取れない」ような依存つきの選択。子の部分木ごとに「j 個選んだときの最大」の表を作り、親に集めるときに、それぞれへ何個ずつ配るかをナップサックとして合わせる。

## 仕組み

1. 点 v の表は「v を含めて j 個選んだときの最大」
2. 子の表を 1 つずつ合わせる(何個配るかを全部比べる)
3. 根の k 個の値が答え

## 特性・トレードオフ

- **計算量**: 部分木の大きさまでに抑えると、全体で O(V × k)
- **合わせ方**: 後ろの個数から埋めると、同じ子を 2 回使わない
- **応用**: スキルツリー、依存つきの買い物

## 実装例

`treeKnapsack([-1,0,0,1,1,2],[3,2,1,6,4,9],3)` の結果は `13`(図と同じ入力)。

```python
def tree_knapsack(parent: list[int], w: list[int], k: int) -> int:
    n = len(parent)
    best = [[-10**9] * (k + 1) for _ in range(n)]
    for v in range(n):
        best[v][1] = w[v]
    for v in range(n - 1, 0, -1):
        p = parent[v]
        # 子 v に j 個配るとき、親の側には i 個残す
        for total in range(k, 1, -1):
            for j in range(1, total):
                best[p][total] = max(best[p][total], best[p][total - j] + best[v][j])
    return best[0][k]
```

```typescript
function treeKnapsack(parent: number[], w: number[], k: number): number {
  const n = parent.length;
  const best = Array.from({ length: n }, () => Array<number>(k + 1).fill(-1e9));
  for (let v = 0; v < n; v++) {
    best[v][1] = w[v];
  }
  for (let v = n - 1; v > 0; v--) {
    const p = parent[v];
    // 子 v に j 個配るとき、親の側には i 個残す
    for (let total = k; total >= 2; total--) {
      for (let j = 1; j < total; j++) {
        best[p][total] = Math.max(best[p][total], best[p][total - j] + best[v][j]);
      }
    }
  }
  return best[0][k];
}
```

```cpp
#include <algorithm>
#include <vector>

int treeKnapsack(const std::vector<int>& parent, const std::vector<int>& w, int k) {
    int n = (int)parent.size();
    std::vector<std::vector<int>> best(n, std::vector<int>(k + 1, -1000000000));
    for (int v = 0; v < n; v++) {
        best[v][1] = w[v];
    }
    for (int v = n - 1; v > 0; v--) {
        int p = parent[v];
        // 子 v に j 個配るとき、親の側には i 個残す
        for (int total = k; total >= 2; total--) {
            for (int j = 1; j < total; j++) {
                best[p][total] = std::max(best[p][total], best[p][total - j] + best[v][j]);
            }
        }
    }
    return best[0][k];
}
```

```rust
fn tree_knapsack(parent: &[i32], w: &[i32], k: i32) -> i32 {
    let n = parent.len() as i32;
    let mut best = vec![vec![-1_000_000_000; (k + 1) as usize]; n as usize];
    for v in 0..n {
        best[v as usize][1] = w[v as usize];
    }
    for v in (1..=n - 1).rev() {
        let p = parent[v as usize];
        // 子 v に j 個配るとき、親の側には i 個残す
        for total in (2..=k).rev() {
            for j in 1..total {
                best[p as usize][total as usize] = best[p as usize][total as usize].max(best[p as usize][(total - j) as usize] + best[v as usize][j as usize]);
            }
        }
    }
    best[0][k as usize]
}
```

```csharp
static int TreeKnapsack(List<int> parent, List<int> w, int k)
{
    int n = parent.Count;
    List<List<int>> best = Enumerable.Range(0, n).Select(_ => Enumerable.Repeat(-1_000_000_000, k + 1).ToList()).ToList();
    for (int v = 0; v < n; v++)
    {
        best[v][1] = w[v];
    }
    for (int v = n - 1; v > 0; v--)
    {
        int p = parent[v];
        // 子 v に j 個配るとき、親の側には i 個残す
        for (int total = k; total >= 2; total--)
        {
            for (int j = 1; j < total; j++)
            {
                best[p][total] = Math.Max(best[p][total], best[p][total - j] + best[v][j]);
            }
        }
    }
    return best[0][k];
}
```
