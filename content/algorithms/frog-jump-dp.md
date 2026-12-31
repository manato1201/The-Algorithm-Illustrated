---
name: カエルの石渡り
category: 動的計画法
subcategory: 数列・部分列
complexity: O(nk)
summary: 石の高さの差が疲れになるとき、k 個先まで跳べるカエルの疲れの最小を求める。
---

## 概要

「どこから跳んできたか」を全部比べるだけの、素直な動的計画法。答えの値だけでなく「どこから来たか」を覚えておき、最後から逆にたどって道を取り出す、という復元の練習にもなる。

## 仕組み

1. 最初の石の疲れを 0 にする
2. 石 i へは、i−1 から i−k までのどれかから跳ぶ
3. 疲れの合計が最も小さいものを選び、どこから来たかを覚える
4. 最後の石から逆にたどる

## 特性・トレードオフ

- **計算量**: 石 1 つに k 通りで O(nk)
- **復元**: 来た元を覚える配列を 1 本足すだけ
- **見方を変えると**: 石が点、跳ぶのが辺の、DAG の最短路

## 実装例

`frogJump([10,30,40,20,60,35,50],3)` の結果は `[0,3,6]`(図と同じ入力)。

```python
def frog_jump(h: list[int], k: int) -> list[int]:
    n = len(h)
    cost = [10**9] * n
    from_ = [-1] * n
    cost[0] = 0
    for i in range(1, n):
        for j in range(max(0, i - k), i):
            c = cost[j] + abs(h[i] - h[j])
            if c < cost[i]:
                cost[i] = c
                from_[i] = j
    path: list[int] = []
    v = n - 1
    while v >= 0:
        path.append(v)
        v = from_[v]
    path.reverse()
    return path
```

```typescript
function frogJump(h: number[], k: number): number[] {
  const n = h.length;
  const cost = Array<number>(n).fill(1e9);
  const from = Array<number>(n).fill(-1);
  cost[0] = 0;
  for (let i = 1; i < n; i++) {
    for (let j = Math.max(0, i - k); j < i; j++) {
      const c = cost[j] + Math.abs(h[i] - h[j]);
      if (c < cost[i]) {
        cost[i] = c;
        from[i] = j;
      }
    }
  }
  const path: number[] = [];
  let v = n - 1;
  while (v >= 0) {
    path.push(v);
    v = from[v];
  }
  path.reverse();
  return path;
}
```

```cpp
#include <algorithm>
#include <cmath>
#include <vector>

std::vector<int> frogJump(const std::vector<int>& h, int k) {
    int n = (int)h.size();
    std::vector<int> cost(n, 1000000000);
    std::vector<int> from(n, -1);
    cost[0] = 0;
    for (int i = 1; i < n; i++) {
        for (int j = std::max(0, i - k); j < i; j++) {
            int c = cost[j] + std::abs(h[i] - h[j]);
            if (c < cost[i]) {
                cost[i] = c;
                from[i] = j;
            }
        }
    }
    std::vector<int> path;
    int v = n - 1;
    while (v >= 0) {
        path.push_back(v);
        v = from[v];
    }
    std::reverse(path.begin(), path.end());
    return path;
}
```

```rust
fn frog_jump(h: &[i32], k: i32) -> Vec<i32> {
    let n = h.len() as i32;
    let mut cost = vec![1_000_000_000; n as usize];
    let mut from = vec![-1; n as usize];
    cost[0] = 0;
    for i in 1..n {
        for j in 0_i32.max(i - k)..i {
            let c = cost[j as usize] + (h[i as usize] - h[j as usize]).abs();
            if c < cost[i as usize] {
                cost[i as usize] = c;
                from[i as usize] = j;
            }
        }
    }
    let mut path: Vec<i32> = vec![];
    let mut v = n - 1;
    while v >= 0 {
        path.push(v);
        v = from[v as usize];
    }
    path.reverse();
    path
}
```

```csharp
static List<int> FrogJump(List<int> h, int k)
{
    int n = h.Count;
    List<int> cost = Enumerable.Repeat(1_000_000_000, n).ToList();
    List<int> from = Enumerable.Repeat(-1, n).ToList();
    cost[0] = 0;
    for (int i = 1; i < n; i++)
    {
        for (int j = Math.Max(0, i - k); j < i; j++)
        {
            int c = cost[j] + Math.Abs(h[i] - h[j]);
            if (c < cost[i])
            {
                cost[i] = c;
                from[i] = j;
            }
        }
    }
    var path = new List<int>();
    int v = n - 1;
    while (v >= 0)
    {
        path.Add(v);
        v = from[v];
    }
    path.Reverse();
    return path;
}
```
