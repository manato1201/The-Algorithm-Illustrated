---
name: 行列木定理
category: グラフ
subcategory: 最小全域木
complexity: O(V³)
summary: グラフの全域木が何通りあるかを、行列式 1 つで数える。
---

## 概要

全域木を 1 つずつ数えると、点が増えたとたんに手に負えない。1847 年にキルヒホッフが電気回路の研究で見つけた定理では、「次数を対角に、つながりを −1 に」並べた行列から 1 行 1 列を除いた行列式が、ちょうど全域木の数になる。

## 仕組み

1. 対角に各点の辺の数、つながる所に −1 を置く(ラプラシアン行列)
2. どれか 1 つの点の行と列を取り除く
3. 掃き出し法で三角の形にして、対角を掛け合わせる

## 特性・トレードオフ

- **計算量**: 行列式の O(V³) だけ
- **確かめ**: n 点がすべてつながるグラフでは n の n−2 乗になる
- **応用**: ランダムな全域木の確率、回路の抵抗の計算

## 実装例

`countSpanningTrees(5,[[0,1],[0,2],[1,2],[1,3],[2,3],[3,4],[2,4]])` の結果は `21`(図と同じ入力)。

```python
def count_spanning_trees(n: int, edges: list[list[int]]) -> float:
    lap = [[0.0] * n for _ in range(n)]
    for a, b in edges:
        lap[a][a] += 1
        lap[b][b] += 1
        lap[a][b] -= 1
        lap[b][a] -= 1
    m = n - 1
    det = 1.0
    for k in range(m):
        det *= lap[k][k]
        for r in range(k + 1, m):
            q = lap[r][k] / lap[k][k]
            for c in range(k, m):
                lap[r][c] -= q * lap[k][c]
    return det
```

```typescript
function countSpanningTrees(n: number, edges: number[][]): number {
  const lap: number[][] = Array.from({ length: n }, () => Array<number>(n).fill(0.0));
  for (const [a, b] of edges) {
    lap[a][a] += 1;
    lap[b][b] += 1;
    lap[a][b] -= 1;
    lap[b][a] -= 1;
  }
  const m = n - 1;
  let det = 1.0;
  for (let k = 0; k < m; k++) {
    det *= lap[k][k];
    for (let r = k + 1; r < m; r++) {
      const q = lap[r][k] / lap[k][k];
      for (let c = k; c < m; c++) {
        lap[r][c] -= q * lap[k][c];
      }
    }
  }
  return det;
}
```

```cpp
#include <vector>

double countSpanningTrees(int n, const std::vector<std::vector<int>>& edges) {
    std::vector<std::vector<double>> lap(n, std::vector<double>(n, 0.0));
    for (const auto& item : edges) {
        int a = item[0], b = item[1];
        lap[a][a] += 1.0;
        lap[b][b] += 1.0;
        lap[a][b] -= 1.0;
        lap[b][a] -= 1.0;
    }
    int m = n - 1;
    double det = 1.0;
    for (int k = 0; k < m; k++) {
        det *= lap[k][k];
        for (int r = k + 1; r < m; r++) {
            double q = lap[r][k] / lap[k][k];
            for (int c = k; c < m; c++) {
                lap[r][c] -= q * lap[k][c];
            }
        }
    }
    return det;
}
```

```rust
fn count_spanning_trees(n: i32, edges: &[Vec<i32>]) -> f64 {
    let mut lap = vec![vec![0.0_f64; n as usize]; n as usize];
    for item in edges {
        let (a, b) = (item[0], item[1]);
        lap[a as usize][a as usize] += 1.0;
        lap[b as usize][b as usize] += 1.0;
        lap[a as usize][b as usize] -= 1.0;
        lap[b as usize][a as usize] -= 1.0;
    }
    let m = n - 1;
    let mut det: f64 = 1.0;
    for k in 0..m {
        det *= lap[k as usize][k as usize];
        for r in k + 1..m {
            let q = lap[r as usize][k as usize] / lap[k as usize][k as usize];
            for c in k..m {
                lap[r as usize][c as usize] -= q * lap[k as usize][c as usize];
            }
        }
    }
    det
}
```

```csharp
static double CountSpanningTrees(int n, List<List<int>> edges)
{
    List<List<double>> lap = Enumerable.Range(0, n).Select(_ => Enumerable.Repeat(0.0, n).ToList()).ToList();
    foreach (var item in edges)
    {
        int a = item[0], b = item[1];
        lap[a][a] += 1.0;
        lap[b][b] += 1.0;
        lap[a][b] -= 1.0;
        lap[b][a] -= 1.0;
    }
    int m = n - 1;
    double det = 1.0;
    for (int k = 0; k < m; k++)
    {
        det *= lap[k][k];
        for (int r = k + 1; r < m; r++)
        {
            double q = lap[r][k] / lap[k][k];
            for (int c = k; c < m; c++)
            {
                lap[r][c] -= q * lap[k][c];
            }
        }
    }
    return det;
}
```
