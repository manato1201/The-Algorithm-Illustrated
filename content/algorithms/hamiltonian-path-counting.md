---
name: ハミルトン路の数え上げ
category: 動的計画法
subcategory: ナップサック・組合せ最適化
complexity: O(n² × 2ⁿ)
summary: 全部の点を 1 回ずつ通る道が何本あるかを、ビット DP で数える。
---

## 概要

「通った点の集まり」と「いまいる点」の 2 つが分かれば、これからの道の数は決まる。どの順番で来たかは関係ない。巡回セールスマンの問題と同じ状態で、最小を取る代わりに足し算をする。

## 仕組み

1. 状態は(通った点の集まり, いまいる点)
2. 始点だけを通った状態を 1 通りとする
3. まだ通っていない隣へ進み、通り数を足す
4. 全部通った状態の通り数を合計する

## 特性・トレードオフ

- **計算量**: n² × 2ⁿ。20 点ほどまで
- **関係**: 「最小」を取れば巡回セールスマン、「あるかどうか」なら真偽値
- **難しさ**: あるかどうかを決めるだけでも NP 完全

## 実装例

`countHamiltonian(4,[[0,1],[0,2],[1,2],[1,3],[2,3]],0)` の結果は `4`(図と同じ入力)。

```python
def count_hamiltonian(n: int, edges: list[list[int]], start: int) -> int:
    full = (1 << n) - 1
    ways = [[0] * n for _ in range(1 << n)]
    ways[1 << start][start] = 1
    for mask in range(1, full + 1):
        for v in range(n):
            if ways[mask][v] == 0:
                continue
            for a, b in edges:
                to = b if a == v else a if b == v else -1
                if to < 0 or mask >> to & 1 == 1:
                    continue
                ways[mask | 1 << to][to] += ways[mask][v]
    return sum(ways[full])
```

```typescript
function countHamiltonian(n: number, edges: number[][], start: number): number {
  const full = (1 << n) - 1;
  const ways = Array.from({ length: 1 << n }, () => Array<number>(n).fill(0));
  ways[1 << start][start] = 1;
  for (let mask = 1; mask <= full; mask++) {
    for (let v = 0; v < n; v++) {
      if (ways[mask][v] === 0) {
        continue;
      }
      for (const [a, b] of edges) {
        const to = a === v ? b : b === v ? a : -1;
        if (to < 0 || (mask >> to & 1) === 1) {
          continue;
        }
        ways[mask | 1 << to][to] += ways[mask][v];
      }
    }
  }
  return ways[full].reduce((s, x) => s + x, 0);
}
```

```cpp
#include <numeric>
#include <vector>

int countHamiltonian(int n, const std::vector<std::vector<int>>& edges, int start) {
    int full = (1 << n) - 1;
    std::vector<std::vector<int>> ways(1 << n, std::vector<int>(n, 0));
    ways[1 << start][start] = 1;
    for (int mask = 1; mask <= full; mask++) {
        for (int v = 0; v < n; v++) {
            if (ways[mask][v] == 0) {
                continue;
            }
            for (const auto& item : edges) {
                int a = item[0], b = item[1];
                int to = a == v ? b : b == v ? a : -1;
                if (to < 0 || (mask >> to & 1) == 1) {
                    continue;
                }
                ways[mask | 1 << to][to] += ways[mask][v];
            }
        }
    }
    return std::accumulate(ways[full].begin(), ways[full].end(), 0);
}
```

```rust
fn count_hamiltonian(n: i32, edges: &[Vec<i32>], start: i32) -> i32 {
    let full = (1 << n) - 1;
    let mut ways = vec![vec![0; n as usize]; (1 << n) as usize];
    ways[(1 << start) as usize][start as usize] = 1;
    for mask in 1..=full {
        for v in 0..n {
            if ways[mask as usize][v as usize] == 0 {
                continue;
            }
            for item in edges {
                let (a, b) = (item[0], item[1]);
                let to = if a == v { b } else { if b == v { a } else { -1 } };
                if to < 0 || mask >> to & 1 == 1 {
                    continue;
                }
                ways[(mask | 1 << to) as usize][to as usize] += ways[mask as usize][v as usize];
            }
        }
    }
    ways[full as usize].iter().sum::<i32>()
}
```

```csharp
static int CountHamiltonian(int n, List<List<int>> edges, int start)
{
    int full = (1 << n) - 1;
    List<List<int>> ways = Enumerable.Range(0, 1 << n).Select(_ => Enumerable.Repeat(0, n).ToList()).ToList();
    ways[1 << start][start] = 1;
    for (int mask = 1; mask <= full; mask++)
    {
        for (int v = 0; v < n; v++)
        {
            if (ways[mask][v] == 0)
            {
                continue;
            }
            foreach (var item in edges)
            {
                int a = item[0], b = item[1];
                int to = a == v ? b : b == v ? a : -1;
                if (to < 0 || (mask >> to & 1) == 1)
                {
                    continue;
                }
                ways[mask | 1 << to][to] += ways[mask][v];
            }
        }
    }
    return ways[full].Sum();
}
```
