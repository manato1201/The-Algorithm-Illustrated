---
name: 多点スタート山登り法
category: 最適化・確率的手法
subcategory: 局所探索
complexity: 回数 × 山登り
summary: いろいろな場所から山登りを何度もやり直し、いちばん高い頂上を取る。
---

## 概要

山登り法は、最初に登り始めた山の頂上で止まる。その山が一番高いとは限らない。なら、違う場所から何度も登ればよい。いちばん高い山のふもとに 1 回でも落ちればよいので、単純だが、とても強い。

## 仕組み

1. でたらめな場所から始める
2. となりの方が高ければ移る。頂上に着いたら止まる
3. 場所を変えてやり直し、いちばん高い頂上を覚える

## 特性・トレードオフ

- **当たる確率**: いちばん高い山のふもとの広さ × 回数
- **長所**: 何台もの計算機で同時にできる

## 実装例

`restart([3,5,8,6,4,2,5,9,12,15,13,10,6,3,7,11,9,4],5,9)` の結果は `15`(図と同じ入力)。

```python
def restart(h: list[int], tries: int, seed: int) -> int:
    s = seed
    best = 0
    for t in range(tries):
        s = s * 16807 % 2147483647
        at = s % len(h)
        while True:
            next_ = at
            if at > 0 and h[at - 1] > h[next_]:
                next_ = at - 1
            if at + 1 < len(h) and h[at + 1] > h[next_]:
                next_ = at + 1
            if next_ == at:
                break
            at = next_
        best = max(best, h[at])
    return best
```

```typescript
function restart(h: number[], tries: number, seed: number): number {
  let s = seed;
  let best = 0;
  for (let t = 0; t < tries; t++) {
    s = (s * 16807) % 2147483647;
    let at = s % h.length;
    while (true) {
      let next = at;
      if (at > 0 && h[at - 1] > h[next]) {
        next = at - 1;
      }
      if (at + 1 < h.length && h[at + 1] > h[next]) {
        next = at + 1;
      }
      if (next === at) {
        break;
      }
      at = next;
    }
    best = Math.max(best, h[at]);
  }
  return best;
}
```

```cpp
#include <algorithm>
#include <vector>

long long restart(const std::vector<long long>& h, long long tries, long long seed) {
    long long s = seed;
    long long best = 0;
    for (long long t = 0; t < tries; t++) {
        s = s * 16807 % 2147483647;
        long long at = s % (long long)h.size();
        while (true) {
            long long next = at;
            if (at > 0 && h[at - 1] > h[next]) {
                next = at - 1;
            }
            if (at + 1 < (long long)h.size() && h[at + 1] > h[next]) {
                next = at + 1;
            }
            if (next == at) {
                break;
            }
            at = next;
        }
        best = std::max<long long>(best, h[at]);
    }
    return best;
}
```

```rust
fn restart(h: &[i64], tries: i64, seed: i64) -> i64 {
    let mut s = seed;
    let mut best: i64 = 0;
    for t in 0..tries {
        s = s * 16807 % 2147483647;
        let mut at = s % h.len() as i64;
        loop {
            let mut next = at;
            if at > 0 && h[(at - 1) as usize] > h[next as usize] {
                next = at - 1;
            }
            if at + 1 < h.len() as i64 && h[(at + 1) as usize] > h[next as usize] {
                next = at + 1;
            }
            if next == at {
                break;
            }
            at = next;
        }
        best = best.max(h[at as usize]);
    }
    best
}
```

```csharp
static long Restart(List<long> h, long tries, long seed)
{
    long s = seed;
    long best = 0;
    for (long t = 0; t < tries; t++)
    {
        s = s * 16807 % 2147483647;
        long at = s % h.Count;
        while (true)
        {
            long next = at;
            if (at > 0 && h[(int)(at - 1)] > h[(int)next])
            {
                next = at - 1;
            }
            if (at + 1 < h.Count && h[(int)(at + 1)] > h[(int)next])
            {
                next = at + 1;
            }
            if (next == at)
            {
                break;
            }
            at = next;
        }
        best = Math.Max(best, h[(int)at]);
    }
    return best;
}
```
