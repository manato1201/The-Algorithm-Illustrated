---
name: クヌースの最適化
category: 動的計画法
subcategory: 区間分割DP
complexity: O(n²)
summary: 区間の最良の分け目が、隣の区間の分け目にはさまれることを使い、探す範囲を狭める。
---

## 概要

区間の動的計画法は、分け目を全部試すと O(n³)。費用がある性質(四角不等式)を満たすと、区間を伸ばしたとき最良の分け目は逆戻りしない。左隣と下隣の分け目の間だけを見れば、合計で O(n²) になる。1971 年に最適な二分探索木のために見つけられた。

## 仕組み

1. 短い区間から順に、答えと「最良の分け目」を両方覚える
2. 区間 [i, j] の分け目は、[i, j−1] と [i+1, j] の分け目の間だけを探す
3. 最小の値と、その分け目を書きこむ

## 特性・トレードオフ

- **なぜ減るか**: 同じ長さの区間で、探す範囲の合計が n ほどになる
- **条件**: 区間が長いほど費用が大きく、四角不等式を満たすこと
- **使える例**: 石の山の合併、最適な二分探索木

## 実装例

`knuth([4,1,3,2,5,2])` の結果は `[44,26]`(図と同じ入力)。

```python
def knuth(a: list[int]) -> list[int]:
    n = len(a)
    cost = [[0] * n for _ in range(n)]
    cut = [[0] * n for _ in range(n)]
    prefix = [0]
    for x in a:
        prefix.append(prefix[len(prefix) - 1] + x)
    for i in range(n):
        cut[i][i] = i
    tried = 0
    for len_ in range(2, n + 1):
        for i in range(n - len_ + 1):
            j = i + len_ - 1
            from_ = cut[i][j - 1]
            to = min(j - 1, cut[i + 1][j])
            cost[i][j] = 10**9
            for k in range(from_, to + 1):
                tried += 1
                c = cost[i][k] + cost[k + 1][j] + prefix[j + 1] - prefix[i]
                if c < cost[i][j]:
                    cost[i][j] = c
                    cut[i][j] = k
    return [cost[0][n - 1], tried]
```

```typescript
function knuth(a: number[]): number[] {
  const n = a.length;
  const cost = Array.from({ length: n }, () => Array<number>(n).fill(0));
  const cut = Array.from({ length: n }, () => Array<number>(n).fill(0));
  const prefix: number[] = [0];
  for (const x of a) {
    prefix.push(prefix[prefix.length - 1] + x);
  }
  for (let i = 0; i < n; i++) {
    cut[i][i] = i;
  }
  let tried = 0;
  for (let len = 2; len <= n; len++) {
    for (let i = 0; i <= n - len; i++) {
      const j = i + len - 1;
      const from = cut[i][j - 1];
      const to = Math.min(j - 1, cut[i + 1][j]);
      cost[i][j] = 1e9;
      for (let k = from; k <= to; k++) {
        tried++;
        const c = cost[i][k] + cost[k + 1][j] + prefix[j + 1] - prefix[i];
        if (c < cost[i][j]) {
          cost[i][j] = c;
          cut[i][j] = k;
        }
      }
    }
  }
  return [cost[0][n - 1], tried];
}
```

```cpp
#include <algorithm>
#include <vector>

std::vector<int> knuth(const std::vector<int>& a) {
    int n = (int)a.size();
    std::vector<std::vector<int>> cost(n, std::vector<int>(n, 0));
    std::vector<std::vector<int>> cut(n, std::vector<int>(n, 0));
    std::vector<int> prefix = {0};
    for (int x : a) {
        prefix.push_back(prefix[(int)prefix.size() - 1] + x);
    }
    for (int i = 0; i < n; i++) {
        cut[i][i] = i;
    }
    int tried = 0;
    for (int len = 2; len <= n; len++) {
        for (int i = 0; i <= n - len; i++) {
            int j = i + len - 1;
            int from = cut[i][j - 1];
            int to = std::min(j - 1, cut[i + 1][j]);
            cost[i][j] = 1000000000;
            for (int k = from; k <= to; k++) {
                tried++;
                int c = cost[i][k] + cost[k + 1][j] + prefix[j + 1] - prefix[i];
                if (c < cost[i][j]) {
                    cost[i][j] = c;
                    cut[i][j] = k;
                }
            }
        }
    }
    return std::vector<int>{cost[0][n - 1], tried};
}
```

```rust
fn knuth(a: &[i32]) -> Vec<i32> {
    let n = a.len() as i32;
    let mut cost = vec![vec![0; n as usize]; n as usize];
    let mut cut = vec![vec![0; n as usize]; n as usize];
    let mut prefix = vec![0];
    for &x in a {
        prefix.push(prefix[(prefix.len() as i32 - 1) as usize] + x);
    }
    for i in 0..n {
        cut[i as usize][i as usize] = i;
    }
    let mut tried: i32 = 0;
    for len in 2..=n {
        for i in 0..=n - len {
            let j = i + len - 1;
            let from = cut[i as usize][(j - 1) as usize];
            let to = (j - 1).min(cut[(i + 1) as usize][j as usize]);
            cost[i as usize][j as usize] = 1_000_000_000;
            for k in from..=to {
                tried += 1;
                let c = cost[i as usize][k as usize] + cost[(k + 1) as usize][j as usize] + prefix[(j + 1) as usize] - prefix[i as usize];
                if c < cost[i as usize][j as usize] {
                    cost[i as usize][j as usize] = c;
                    cut[i as usize][j as usize] = k;
                }
            }
        }
    }
    vec![cost[0][(n - 1) as usize], tried]
}
```

```csharp
static List<int> Knuth(List<int> a)
{
    int n = a.Count;
    List<List<int>> cost = Enumerable.Range(0, n).Select(_ => Enumerable.Repeat(0, n).ToList()).ToList();
    List<List<int>> cut = Enumerable.Range(0, n).Select(_ => Enumerable.Repeat(0, n).ToList()).ToList();
    var prefix = new List<int> { 0 };
    foreach (int x in a)
    {
        prefix.Add(prefix[prefix.Count - 1] + x);
    }
    for (int i = 0; i < n; i++)
    {
        cut[i][i] = i;
    }
    int tried = 0;
    for (int len = 2; len <= n; len++)
    {
        for (int i = 0; i <= n - len; i++)
        {
            int j = i + len - 1;
            int from = cut[i][j - 1];
            int to = Math.Min(j - 1, cut[i + 1][j]);
            cost[i][j] = 1_000_000_000;
            for (int k = from; k <= to; k++)
            {
                tried++;
                int c = cost[i][k] + cost[k + 1][j] + prefix[j + 1] - prefix[i];
                if (c < cost[i][j])
                {
                    cost[i][j] = c;
                    cut[i][j] = k;
                }
            }
        }
    }
    return new List<int> { cost[0][n - 1], tried };
}
```
