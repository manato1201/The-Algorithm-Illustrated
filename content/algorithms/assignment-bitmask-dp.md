---
name: 割り当てのビット DP
category: 動的計画法
subcategory: ナップサック・組合せ最適化
complexity: O(n × 2ⁿ)
summary: 誰がどの仕事をするかを、「もう埋まった仕事の集まり」を状態にして解く。
---

## 概要

n 人の割り当ては n! 通り。しかし「先頭の k 人まで決めた」とき、これからに影響するのは、どの仕事が埋まったかだけで、誰がどれを取ったかは関係ない。集まりを 1 つの整数のビットで表すと、2ⁿ 個の状態で済む。

## 仕組み

1. 状態は、埋まった仕事の集まり(ビット)
2. 立っているビットの数が、次に決める人の番号になる
3. 空いている仕事を 1 つ選び、費用を足して次の状態へ

## 特性・トレードオフ

- **計算量**: 12 人なら 4.8 億通りが、約 5 万の計算になる
- **コツ**: 人の番号はビットの数で分かるので、状態に入れなくてよい
- **もっと大きいとき**: ハンガリアン法なら O(n³)

## 実装例

`assignJobs([[9,2,7],[6,4,3],[5,8,1]])` の結果は `9`(図と同じ入力)。

```python
def assign_jobs(cost: list[list[int]]) -> int:
    n = len(cost)
    best = [10**9] * (1 << n)
    best[0] = 0
    for mask in range((1 << n) - 1):
        person = bin(mask).count("1")
        for j in range(n):
            if mask >> j & 1 == 1:
                continue
            next_ = mask | 1 << j
            if best[mask] + cost[person][j] < best[next_]:
                best[next_] = best[mask] + cost[person][j]
    return best[(1 << n) - 1]
```

```typescript
/** 1 のビットの数 */
function popcount(x: number): number {
  let n = 0;
  for (let v = x; v > 0; v = Math.floor(v / 2)) n += v % 2;
  return n;
}

function assignJobs(cost: number[][]): number {
  const n = cost.length;
  const best = Array<number>(1 << n).fill(1e9);
  best[0] = 0;
  for (let mask = 0; mask < (1 << n) - 1; mask++) {
    const person = popcount(mask);
    for (let j = 0; j < n; j++) {
      if ((mask >> j & 1) === 1) {
        continue;
      }
      const next = mask | 1 << j;
      if (best[mask] + cost[person][j] < best[next]) {
        best[next] = best[mask] + cost[person][j];
      }
    }
  }
  return best[(1 << n) - 1];
}
```

```cpp
#include <bit>
#include <vector>

int assignJobs(const std::vector<std::vector<int>>& cost) {
    int n = (int)cost.size();
    std::vector<int> best(1 << n, 1000000000);
    best[0] = 0;
    for (int mask = 0; mask < (1 << n) - 1; mask++) {
        int person = std::popcount((unsigned long long)mask);
        for (int j = 0; j < n; j++) {
            if ((mask >> j & 1) == 1) {
                continue;
            }
            int next = mask | 1 << j;
            if (best[mask] + cost[person][j] < best[next]) {
                best[next] = best[mask] + cost[person][j];
            }
        }
    }
    return best[(1 << n) - 1];
}
```

```rust
fn assign_jobs(cost: &[Vec<i32>]) -> i32 {
    let n = cost.len() as i32;
    let mut best = vec![1_000_000_000; (1 << n) as usize];
    best[0] = 0;
    for mask in 0..(1 << n) - 1 {
        let person = (mask as u32).count_ones() as i32;
        for j in 0..n {
            if mask >> j & 1 == 1 {
                continue;
            }
            let next = mask | 1 << j;
            if best[mask as usize] + cost[person as usize][j as usize] < best[next as usize] {
                best[next as usize] = best[mask as usize] + cost[person as usize][j as usize];
            }
        }
    }
    best[((1 << n) - 1) as usize]
}
```

```csharp
static int AssignJobs(List<List<int>> cost)
{
    int n = cost.Count;
    List<int> best = Enumerable.Repeat(1_000_000_000, 1 << n).ToList();
    best[0] = 0;
    for (int mask = 0; mask < (1 << n) - 1; mask++)
    {
        int person = System.Numerics.BitOperations.PopCount((ulong)mask);
        for (int j = 0; j < n; j++)
        {
            if ((mask >> j & 1) == 1)
            {
                continue;
            }
            int next = mask | 1 << j;
            if (best[mask] + cost[person][j] < best[next])
            {
                best[next] = best[mask] + cost[person][j];
            }
        }
    }
    return best[(1 << n) - 1];
}
```
