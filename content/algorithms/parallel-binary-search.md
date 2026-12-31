---
name: 並列二分探索
category: 探索
subcategory: 配列探索
complexity: O((n + q) log n)
summary: 多くの問い合わせの二分探索を、段をそろえて一度に進める。
---

## 概要

「何回目の更新で条件を満たすか」を問い合わせごとに二分探索すると、更新のやり直しが問い合わせの数だけかかる。真ん中が同じ段の問い合わせをまとめれば、更新を 1 回通すだけで、全員の範囲が半分になる。

## 仕組み

1. 問い合わせごとに、答えの範囲(何回目か)を持つ
2. それぞれの真ん中を集め、更新を最初から 1 回通す
3. 通りかかった真ん中で判定し、範囲を半分にする
4. 全員の範囲が 1 点になるまで繰り返す

## 特性・トレードオフ

- **計算量**: 更新を通すのが log n 回だけ
- **使いどころ**: 「隕石が降って、各国が目標に届くのは何回目か」のような問題
- **別の呼び名**: 整体二分(全体二分探索)

## 実装例

`firstReach([2,1,3,2,4,1,2],[3,8,15,12])` の結果は `[2,4,7,5]`(図と同じ入力)。

```python
def first_reach(rain: list[int], goals: list[int]) -> list[int]:
    q = len(goals)
    lo = [1] * q
    hi = [len(rain)] * q
    active = True
    while active:
        active = False
        total = 0
        # 降る量を 1 回だけ通して、全員の真ん中を判定する
        mid = list(range(q))
        for k in range(q):
            mid[k] = (lo[k] + hi[k]) // 2
        for day in range(1, len(rain) + 1):
            total += rain[day - 1]
            for k in range(q):
                if lo[k] < hi[k] and mid[k] == day:
                    active = True
                    if total >= goals[k]:
                        hi[k] = day
                    else:
                        lo[k] = day + 1
    return lo
```

```typescript
function firstReach(rain: number[], goals: number[]): number[] {
  const q = goals.length;
  const lo = Array<number>(q).fill(1);
  const hi = Array<number>(q).fill(rain.length);
  let active = true;
  while (active) {
    active = false;
    let total = 0;
    // 降る量を 1 回だけ通して、全員の真ん中を判定する
    const mid = Array.from({ length: q }, (_, i) => i);
    for (let k = 0; k < q; k++) {
      mid[k] = Math.floor((lo[k] + hi[k]) / 2);
    }
    for (let day = 1; day <= rain.length; day++) {
      total += rain[day - 1];
      for (let k = 0; k < q; k++) {
        if (lo[k] < hi[k] && mid[k] === day) {
          active = true;
          if (total >= goals[k]) {
            hi[k] = day;
          } else {
            lo[k] = day + 1;
          }
        }
      }
    }
  }
  return lo;
}
```

```cpp
#include <numeric>
#include <vector>

// 0, 1, …, n-1
std::vector<int> range(int n) {
    std::vector<int> v(n);
    std::iota(v.begin(), v.end(), 0);
    return v;
}

std::vector<int> firstReach(const std::vector<int>& rain, const std::vector<int>& goals) {
    int q = (int)goals.size();
    std::vector<int> lo(q, 1);
    std::vector<int> hi(q, (int)rain.size());
    bool active = true;
    while (active) {
        active = false;
        int total = 0;
        // 降る量を 1 回だけ通して、全員の真ん中を判定する
        std::vector<int> mid = range(q);
        for (int k = 0; k < q; k++) {
            mid[k] = (lo[k] + hi[k]) / 2;
        }
        for (int day = 1; day <= (int)rain.size(); day++) {
            total += rain[day - 1];
            for (int k = 0; k < q; k++) {
                if (lo[k] < hi[k] && mid[k] == day) {
                    active = true;
                    if (total >= goals[k]) {
                        hi[k] = day;
                    } else {
                        lo[k] = day + 1;
                    }
                }
            }
        }
    }
    return lo;
}
```

```rust
fn first_reach(rain: &[i32], goals: &[i32]) -> Vec<i32> {
    let q = goals.len() as i32;
    let mut lo = vec![1; q as usize];
    let mut hi = vec![rain.len() as i32; q as usize];
    let mut active = true;
    while active {
        active = false;
        let mut total: i32 = 0;
        // 降る量を 1 回だけ通して、全員の真ん中を判定する
        let mut mid = (0..q).collect::<Vec<i32>>();
        for k in 0..q {
            mid[k as usize] = (lo[k as usize] + hi[k as usize]) / 2;
        }
        for day in 1..=rain.len() as i32 {
            total += rain[(day - 1) as usize];
            for k in 0..q {
                if lo[k as usize] < hi[k as usize] && mid[k as usize] == day {
                    active = true;
                    if total >= goals[k as usize] {
                        hi[k as usize] = day;
                    } else {
                        lo[k as usize] = day + 1;
                    }
                }
            }
        }
    }
    lo
}
```

```csharp
static List<int> FirstReach(List<int> rain, List<int> goals)
{
    int q = goals.Count;
    List<int> lo = Enumerable.Repeat(1, q).ToList();
    List<int> hi = Enumerable.Repeat(rain.Count, q).ToList();
    bool active = true;
    while (active)
    {
        active = false;
        int total = 0;
        // 降る量を 1 回だけ通して、全員の真ん中を判定する
        List<int> mid = Enumerable.Range(0, q).ToList();
        for (int k = 0; k < q; k++)
        {
            mid[k] = (lo[k] + hi[k]) / 2;
        }
        for (int day = 1; day <= rain.Count; day++)
        {
            total += rain[day - 1];
            for (int k = 0; k < q; k++)
            {
                if (lo[k] < hi[k] && mid[k] == day)
                {
                    active = true;
                    if (total >= goals[k])
                    {
                        hi[k] = day;
                    }
                    else
                    {
                        lo[k] = day + 1;
                    }
                }
            }
        }
    }
    return lo;
}
```
