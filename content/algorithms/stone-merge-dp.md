---
name: 石の山の合併
category: 動的計画法
subcategory: 区間分割DP
complexity: O(n³)
summary: 隣り合う山だけを合わせられるとき、全部を 1 つにする費用の最小を求める。
---

## 概要

合わせる費用は、2 つの山の石の数の和。隣でなくてもよければ、小さい順に合わせるハフマンの方法で済む。隣だけだと欲張りでは決まらず、「最後にどこで分かれていたか」を全部比べることになる。

## 仕組み

1. 区間 [i, j] の答えを、短い区間から順に求める
2. 最後の合併で分かれる場所 k を全部試す
3. 左の答え + 右の答え + 区間の合計、の最小を取る

## 特性・トレードオフ

- **計算量**: O(n³)。クヌースの工夫で O(n²) に減らせる
- **区間の合計**: 累積和で O(1)
- **仲間**: 行列の掛け算の順番、最適な二分探索木

## 実装例

`mergeStones([4,1,3,2,5])` の結果は `34`(図と同じ入力)。

```python
def merge_stones(a: list[int]) -> int:
    n = len(a)
    cost = [[0] * n for _ in range(n)]
    prefix = [0]
    for x in a:
        prefix.append(prefix[len(prefix) - 1] + x)
    for len_ in range(2, n + 1):
        for i in range(n - len_ + 1):
            j = i + len_ - 1
            total = prefix[j + 1] - prefix[i]
            best = 10**9
            cut = i
            for k in range(i, j):
                c = cost[i][k] + cost[k + 1][j] + total
                if c < best:
                    best = c
                    cut = k
            cost[i][j] = best
    return cost[0][n - 1]
```

```typescript
function mergeStones(a: number[]): number {
  const n = a.length;
  const cost = Array.from({ length: n }, () => Array<number>(n).fill(0));
  const prefix: number[] = [0];
  for (const x of a) {
    prefix.push(prefix[prefix.length - 1] + x);
  }
  for (let len = 2; len <= n; len++) {
    for (let i = 0; i <= n - len; i++) {
      const j = i + len - 1;
      const total = prefix[j + 1] - prefix[i];
      let best = 1e9;
      let cut = i;
      for (let k = i; k < j; k++) {
        const c = cost[i][k] + cost[k + 1][j] + total;
        if (c < best) {
          best = c;
          cut = k;
        }
      }
      cost[i][j] = best;
    }
  }
  return cost[0][n - 1];
}
```

```cpp
#include <vector>

int mergeStones(const std::vector<int>& a) {
    int n = (int)a.size();
    std::vector<std::vector<int>> cost(n, std::vector<int>(n, 0));
    std::vector<int> prefix = {0};
    for (int x : a) {
        prefix.push_back(prefix[(int)prefix.size() - 1] + x);
    }
    for (int len = 2; len <= n; len++) {
        for (int i = 0; i <= n - len; i++) {
            int j = i + len - 1;
            int total = prefix[j + 1] - prefix[i];
            int best = 1000000000;
            int cut = i;
            for (int k = i; k < j; k++) {
                int c = cost[i][k] + cost[k + 1][j] + total;
                if (c < best) {
                    best = c;
                    cut = k;
                }
            }
            cost[i][j] = best;
        }
    }
    return cost[0][n - 1];
}
```

```rust
fn merge_stones(a: &[i32]) -> i32 {
    let n = a.len() as i32;
    let mut cost = vec![vec![0; n as usize]; n as usize];
    let mut prefix = vec![0];
    for &x in a {
        prefix.push(prefix[(prefix.len() as i32 - 1) as usize] + x);
    }
    for len in 2..=n {
        for i in 0..=n - len {
            let j = i + len - 1;
            let total = prefix[(j + 1) as usize] - prefix[i as usize];
            let mut best = 1_000_000_000;
            let mut cut = i;
            for k in i..j {
                let c = cost[i as usize][k as usize] + cost[(k + 1) as usize][j as usize] + total;
                if c < best {
                    best = c;
                    cut = k;
                }
            }
            cost[i as usize][j as usize] = best;
        }
    }
    cost[0][(n - 1) as usize]
}
```

```csharp
static int MergeStones(List<int> a)
{
    int n = a.Count;
    List<List<int>> cost = Enumerable.Range(0, n).Select(_ => Enumerable.Repeat(0, n).ToList()).ToList();
    var prefix = new List<int> { 0 };
    foreach (int x in a)
    {
        prefix.Add(prefix[prefix.Count - 1] + x);
    }
    for (int len = 2; len <= n; len++)
    {
        for (int i = 0; i <= n - len; i++)
        {
            int j = i + len - 1;
            int total = prefix[j + 1] - prefix[i];
            int best = 1_000_000_000;
            int cut = i;
            for (int k = i; k < j; k++)
            {
                int c = cost[i][k] + cost[k + 1][j] + total;
                if (c < best)
                {
                    best = c;
                    cut = k;
                }
            }
            cost[i][j] = best;
        }
    }
    return cost[0][n - 1];
}
```
