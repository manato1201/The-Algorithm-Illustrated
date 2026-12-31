---
name: 人数と利益の組み合わせ
category: 動的計画法
subcategory: ナップサック・組合せ最適化
complexity: O(仕事 × 人数 × 利益)
summary: 使える人数の中で、利益が目標以上になる仕事の選び方の数を数える。
---

## 概要

「目標以上」という条件は、そのまま軸にすると利益が際限なく大きくなる。目標を超えた分は「目標ちょうど」と同じ扱いにしてまとめれば、軸の長さを目標までに抑えられる。上限で切りそろえる工夫。

## 仕組み

1. 表[人数][利益] を、その選び方の数とする
2. 仕事ごとに、大きい方から「選んだ場合」を足す
3. 利益が目標を超えたら、目標のマスに足し込む

## 特性・トレードオフ

- **計算量**: 仕事の数 × 人数 × 目標の利益
- **考え方**: 区別しなくてよい状態を 1 つにまとめる
- **余り**: 数が大きくなるので、ふつうは余りを取る

## 実装例

`schemes(5,3,[[2,1],[2,2],[3,3],[1,1]])` の結果は `7`(図と同じ入力)。

```python
def schemes(people: int, goal: int, jobs: list[list[int]]) -> int:
    ways = [[0] * (goal + 1) for _ in range(people + 1)]
    ways[0][0] = 1
    for need, gain in jobs:
        for p in range(people, need - 1, -1):
            for g in range(goal, -1, -1):
                to = min(goal, g + gain)
                ways[p][to] += ways[p - need][g]
    total = 0
    for p in range(people + 1):
        total += ways[p][goal]
    return total
```

```typescript
function schemes(people: number, goal: number, jobs: number[][]): number {
  const ways = Array.from({ length: people + 1 }, () => Array<number>(goal + 1).fill(0));
  ways[0][0] = 1;
  for (const [need, gain] of jobs) {
    for (let p = people; p >= need; p--) {
      for (let g = goal; g >= 0; g--) {
        const to = Math.min(goal, g + gain);
        ways[p][to] += ways[p - need][g];
      }
    }
  }
  let total = 0;
  for (let p = 0; p <= people; p++) {
    total += ways[p][goal];
  }
  return total;
}
```

```cpp
#include <algorithm>
#include <vector>

int schemes(int people, int goal, const std::vector<std::vector<int>>& jobs) {
    std::vector<std::vector<int>> ways(people + 1, std::vector<int>(goal + 1, 0));
    ways[0][0] = 1;
    for (const auto& item : jobs) {
        int need = item[0], gain = item[1];
        for (int p = people; p >= need; p--) {
            for (int g = goal; g >= 0; g--) {
                int to = std::min(goal, g + gain);
                ways[p][to] += ways[p - need][g];
            }
        }
    }
    int total = 0;
    for (int p = 0; p <= people; p++) {
        total += ways[p][goal];
    }
    return total;
}
```

```rust
fn schemes(people: i32, goal: i32, jobs: &[Vec<i32>]) -> i32 {
    let mut ways = vec![vec![0; (goal + 1) as usize]; (people + 1) as usize];
    ways[0][0] = 1;
    for item in jobs {
        let (need, gain) = (item[0], item[1]);
        for p in (need..=people).rev() {
            for g in (0..=goal).rev() {
                let to = goal.min(g + gain);
                ways[p as usize][to as usize] += ways[(p - need) as usize][g as usize];
            }
        }
    }
    let mut total: i32 = 0;
    for p in 0..=people {
        total += ways[p as usize][goal as usize];
    }
    total
}
```

```csharp
static int Schemes(int people, int goal, List<List<int>> jobs)
{
    List<List<int>> ways = Enumerable.Range(0, people + 1).Select(_ => Enumerable.Repeat(0, goal + 1).ToList()).ToList();
    ways[0][0] = 1;
    foreach (var item in jobs)
    {
        int need = item[0], gain = item[1];
        for (int p = people; p >= need; p--)
        {
            for (int g = goal; g >= 0; g--)
            {
                int to = Math.Min(goal, g + gain);
                ways[p][to] += ways[p - need][g];
            }
        }
    }
    int total = 0;
    for (int p = 0; p <= people; p++)
    {
        total += ways[p][goal];
    }
    return total;
}
```
