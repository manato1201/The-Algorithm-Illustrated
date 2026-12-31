---
name: 累積和で速くする DP
category: 動的計画法
subcategory: 数列・部分列
complexity: O(n × m)
summary: となりの差が決まった幅に収まる数の列が何通りあるかを、足す範囲の合計を累積和で一度に出して数える。
---

## 概要

「前の数から ±2 以内」の数の列を数えるとき、1 か所ごとに 5 つの数を足せばよい。幅が大きくなると、足す回数がふくれ上がる。先に左から足しておけば、どんな幅でも引き算 1 回で済む。動的計画法を速くする、いちばん基本の工夫。

## 仕組み

1. 前の行の累積和を作る
2. 範囲の右端までの和から、左端の手前までの和を引く
3. それが、いまの所の通り数
4. 長さの分だけくり返す

## 特性・トレードオフ

- **手間の違い**: 幅 w のとき、w 回の足し算が 1 回の引き算になる
- **仲間**: 和ではなく最大なら、単調な列を使う

## 実装例

`countSeq(5,8,2)` の結果は `2986`(図と同じ入力)。

```python
def count_seq(len_: int, m: int, w: int) -> int:
    ways = [1] * m
    for t in range(1, len_):
        pre = [0] * (m + 1)
        now = [0] * m
        for i in range(m):
            pre[i + 1] = pre[i] + ways[i]
        for i in range(m):
            lo = max(0, i - w)
            hi = min(m, i + w + 1)
            now[i] = pre[hi] - pre[lo]
        ways = now
    return sum(ways)
```

```typescript
function countSeq(len: number, m: number, w: number): number {
  let ways = Array<number>(m).fill(1);
  for (let t = 1; t < len; t++) {
    const pre = Array<number>(m + 1).fill(0);
    const now = Array<number>(m).fill(0);
    for (let i = 0; i < m; i++) {
      pre[i + 1] = pre[i] + ways[i];
    }
    for (let i = 0; i < m; i++) {
      const lo = Math.max(0, i - w);
      const hi = Math.min(m, i + w + 1);
      now[i] = pre[hi] - pre[lo];
    }
    ways = now;
  }
  return ways.reduce((s, x) => s + x, 0);
}
```

```cpp
#include <algorithm>
#include <numeric>
#include <vector>

int countSeq(int len, int m, int w) {
    std::vector<int> ways(m, 1);
    for (int t = 1; t < len; t++) {
        std::vector<int> pre(m + 1, 0);
        std::vector<int> now(m, 0);
        for (int i = 0; i < m; i++) {
            pre[i + 1] = pre[i] + ways[i];
        }
        for (int i = 0; i < m; i++) {
            int lo = std::max(0, i - w);
            int hi = std::min(m, i + w + 1);
            now[i] = pre[hi] - pre[lo];
        }
        ways = now;
    }
    return std::accumulate(ways.begin(), ways.end(), 0);
}
```

```rust
fn count_seq(len: i32, m: i32, w: i32) -> i32 {
    let mut ways = vec![1; m as usize];
    for t in 1..len {
        let mut pre = vec![0; (m + 1) as usize];
        let mut now = vec![0; m as usize];
        for i in 0..m {
            pre[(i + 1) as usize] = pre[i as usize] + ways[i as usize];
        }
        for i in 0..m {
            let lo = 0_i32.max(i - w);
            let hi = m.min(i + w + 1);
            now[i as usize] = pre[hi as usize] - pre[lo as usize];
        }
        ways = now.clone();
    }
    ways.iter().sum::<i32>()
}
```

```csharp
static int CountSeq(int len, int m, int w)
{
    List<int> ways = Enumerable.Repeat(1, m).ToList();
    for (int t = 1; t < len; t++)
    {
        List<int> pre = Enumerable.Repeat(0, m + 1).ToList();
        List<int> now = Enumerable.Repeat(0, m).ToList();
        for (int i = 0; i < m; i++)
        {
            pre[i + 1] = pre[i] + ways[i];
        }
        for (int i = 0; i < m; i++)
        {
            int lo = Math.Max(0, i - w);
            int hi = Math.Min(m, i + w + 1);
            now[i] = pre[hi] - pre[lo];
        }
        ways = now;
    }
    return ways.Sum();
}
```
