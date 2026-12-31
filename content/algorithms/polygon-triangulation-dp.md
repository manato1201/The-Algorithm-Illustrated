---
name: 多角形の最小三角形分割
category: 動的計画法
subcategory: 区間分割DP
complexity: O(n³)
summary: 凸多角形を対角線で三角形に分けるとき、費用の合計を最小にする。
---

## 概要

どの対角線から引くかを考えると順番に悩むが、「辺 i−j を含む三角形の、残りの頂点はどこか」を考えると、多角形が左右 2 つに分かれる。行列の掛け算の順番と、式がまったく同じになる。

## 仕組み

1. 辺 (i, j) を底辺とする三角形の頂点 k を選ぶ
2. 左の多角形 (i..k) と右の多角形 (k..j) の答えに、三角形の費用を足す
3. k を全部試して最小を取る

## 特性・トレードオフ

- **費用の例**: 3 つの頂点の数の積、周の長さなど
- **計算量**: O(n³)
- **関係**: 行列の連鎖積は、頂点の数の積を費用にしたものと同じ

## 実装例

`triangulate([3,1,4,2,5,3])` の結果は `42`(図と同じ入力)。

```python
def triangulate(v: list[int]) -> int:
    n = len(v)
    cost = [[0] * n for _ in range(n)]
    pick = [[-1] * n for _ in range(n)]
    for len_ in range(2, n):
        for i in range(n - len_):
            j = i + len_
            cost[i][j] = 10**9
            for k in range(i + 1, j):
                c = cost[i][k] + cost[k][j] + v[i] * v[k] * v[j]
                if c < cost[i][j]:
                    cost[i][j] = c
                    pick[i][j] = k
    return cost[0][n - 1]
```

```typescript
function triangulate(v: number[]): number {
  const n = v.length;
  const cost = Array.from({ length: n }, () => Array<number>(n).fill(0));
  const pick = Array.from({ length: n }, () => Array<number>(n).fill(-1));
  for (let len = 2; len < n; len++) {
    for (let i = 0; i < n - len; i++) {
      const j = i + len;
      cost[i][j] = 1e9;
      for (let k = i + 1; k < j; k++) {
        const c = cost[i][k] + cost[k][j] + v[i] * v[k] * v[j];
        if (c < cost[i][j]) {
          cost[i][j] = c;
          pick[i][j] = k;
        }
      }
    }
  }
  return cost[0][n - 1];
}
```

```cpp
#include <vector>

int triangulate(const std::vector<int>& v) {
    int n = (int)v.size();
    std::vector<std::vector<int>> cost(n, std::vector<int>(n, 0));
    std::vector<std::vector<int>> pick(n, std::vector<int>(n, -1));
    for (int len = 2; len < n; len++) {
        for (int i = 0; i < n - len; i++) {
            int j = i + len;
            cost[i][j] = 1000000000;
            for (int k = i + 1; k < j; k++) {
                int c = cost[i][k] + cost[k][j] + v[i] * v[k] * v[j];
                if (c < cost[i][j]) {
                    cost[i][j] = c;
                    pick[i][j] = k;
                }
            }
        }
    }
    return cost[0][n - 1];
}
```

```rust
fn triangulate(v: &[i32]) -> i32 {
    let n = v.len() as i32;
    let mut cost = vec![vec![0; n as usize]; n as usize];
    let mut pick = vec![vec![-1; n as usize]; n as usize];
    for len in 2..n {
        for i in 0..n - len {
            let j = i + len;
            cost[i as usize][j as usize] = 1_000_000_000;
            for k in i + 1..j {
                let c = cost[i as usize][k as usize] + cost[k as usize][j as usize] + v[i as usize] * v[k as usize] * v[j as usize];
                if c < cost[i as usize][j as usize] {
                    cost[i as usize][j as usize] = c;
                    pick[i as usize][j as usize] = k;
                }
            }
        }
    }
    cost[0][(n - 1) as usize]
}
```

```csharp
static int Triangulate(List<int> v)
{
    int n = v.Count;
    List<List<int>> cost = Enumerable.Range(0, n).Select(_ => Enumerable.Repeat(0, n).ToList()).ToList();
    List<List<int>> pick = Enumerable.Range(0, n).Select(_ => Enumerable.Repeat(-1, n).ToList()).ToList();
    for (int len = 2; len < n; len++)
    {
        for (int i = 0; i < n - len; i++)
        {
            int j = i + len;
            cost[i][j] = 1_000_000_000;
            for (int k = i + 1; k < j; k++)
            {
                int c = cost[i][k] + cost[k][j] + v[i] * v[k] * v[j];
                if (c < cost[i][j])
                {
                    cost[i][j] = c;
                    pick[i][j] = k;
                }
            }
        }
    }
    return cost[0][n - 1];
}
```
