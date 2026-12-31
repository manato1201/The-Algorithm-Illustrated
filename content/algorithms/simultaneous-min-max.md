---
name: 最小と最大の同時探索
category: 探索
subcategory: 配列探索
complexity: 比較 ⌈3n/2⌉ − 2 回
summary: "2 個ずつ組にしてから比べると、最小と最大が 1.5n 回の比較で求まる。"
---

## 概要

最小と最大を別々に求めると、比較は 2n 回ほど。先に組の中で大小を決めておけば、小さい方は最小とだけ、大きい方は最大とだけ比べれば済む。2 個あたり 4 回が 3 回になる。

## 仕組み

1. 値を 2 個ずつ組にして、大小を決める
2. 小さい方を、いまの最小とだけ比べる
3. 大きい方を、いまの最大とだけ比べる

## 特性・トレードオフ

- **比較の回数**: ⌈3n/2⌉ − 2 回。これが理論の下限でもある
- **考え方**: 「もう最大になれない」と分かった値を、最大と比べない
- **実際**: 比較がとても軽いときは、分岐の少ない素直な書き方の方が速いこともある

## 実装例

`minMax([7,3,9,1,6,8,2,5])` の結果は `[1,9]`(図と同じ入力)。

```python
def min_max(a: list[int]) -> list[int]:
    lo = 10**9
    hi = -10**9
    count = 0
    for i in range(0, len(a), 2):
        j = min(i + 1, len(a) - 1)
        small = a[i] if a[i] < a[j] else a[j]
        large = a[j] if a[i] < a[j] else a[i]
        if small < lo:
            lo = small
        if large > hi:
            hi = large
        count += 3
    return [lo, hi]
```

```typescript
function minMax(a: number[]): number[] {
  let lo = 1e9;
  let hi = -1e9;
  let count = 0;
  for (let i = 0; i < a.length; i += 2) {
    const j = Math.min(i + 1, a.length - 1);
    const small = a[i] < a[j] ? a[i] : a[j];
    const large = a[i] < a[j] ? a[j] : a[i];
    if (small < lo) {
      lo = small;
    }
    if (large > hi) {
      hi = large;
    }
    count += 3;
  }
  return [lo, hi];
}
```

```cpp
#include <algorithm>
#include <vector>

std::vector<int> minMax(const std::vector<int>& a) {
    int lo = 1000000000;
    int hi = -1000000000;
    int count = 0;
    for (int i = 0; i < (int)a.size(); i += 2) {
        int j = std::min(i + 1, (int)a.size() - 1);
        int small_ = a[i] < a[j] ? a[i] : a[j];
        int large = a[i] < a[j] ? a[j] : a[i];
        if (small_ < lo) {
            lo = small_;
        }
        if (large > hi) {
            hi = large;
        }
        count += 3;
    }
    return std::vector<int>{lo, hi};
}
```

```rust
fn min_max(a: &[i32]) -> Vec<i32> {
    let mut lo = 1_000_000_000;
    let mut hi = -1_000_000_000;
    let mut count: i32 = 0;
    for i in (0..a.len() as i32).step_by(2) {
        let j = (i + 1).min(a.len() as i32 - 1);
        let small = if a[i as usize] < a[j as usize] { a[i as usize] } else { a[j as usize] };
        let large = if a[i as usize] < a[j as usize] { a[j as usize] } else { a[i as usize] };
        if small < lo {
            lo = small;
        }
        if large > hi {
            hi = large;
        }
        count += 3;
    }
    vec![lo, hi]
}
```

```csharp
static List<int> MinMax(List<int> a)
{
    int lo = 1_000_000_000;
    int hi = -1_000_000_000;
    int count = 0;
    for (int i = 0; i < a.Count; i += 2)
    {
        int j = Math.Min(i + 1, a.Count - 1);
        int small = a[i] < a[j] ? a[i] : a[j];
        int large = a[i] < a[j] ? a[j] : a[i];
        if (small < lo)
        {
            lo = small;
        }
        if (large > hi)
        {
            hi = large;
        }
        count += 3;
    }
    return new List<int> { lo, hi };
}
```
