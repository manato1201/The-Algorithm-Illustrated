---
name: 答えで二分探索
category: 探索
subcategory: 配列探索
complexity: O(n log 答えの幅)
summary: 「答えが x なら条件を満たすか」を判定しながら、答えそのものを二分探索する。
---

## 概要

「最大を最小にせよ」という問題は、直接解くのは難しくても、「x 以下でできるか」の判定なら簡単なことが多い。できる・できないの境目は 1 か所なので、その境目を二分探索で見つける。ここでは、荷物を順番に k 日で運ぶための、船の最小の積載量を求める。

## 仕組み

1. 答えのありうる範囲を決める(最も重い荷物〜全部の合計)
2. 真ん中の積載量で、何日かかるかを数える
3. k 日以内なら減らし、超えるなら増やす
4. できる最小の値で止まる

## 特性・トレードオフ

- **条件**: 「x でできるなら x+1 でもできる」こと(単調)が必要
- **計算量**: 判定が O(n)、二分探索が log(幅) 回
- **ほかの例**: 本を読み終える速さ、牛舎の間隔、切り出せる木材の長さ

## 実装例

`smallestShip([3,2,2,4,1,4,5,3],4)` の結果は `8`(図と同じ入力)。

```python
def days_needed(weights: list[int], limit: int) -> int:
    days = 1
    load = 0
    for w in weights:
        if load + w > limit:
            days += 1
            load = 0
        load += w
    return days


def smallest_ship(weights: list[int], days: int) -> int:
    lo = max(weights)
    hi = sum(weights)
    while lo < hi:
        mid = (lo + hi) // 2
        need = days_needed(weights, mid)
        if need <= days:
            hi = mid
        else:
            lo = mid + 1
    return lo
```

```typescript
function daysNeeded(weights: number[], limit: number): number {
  let days = 1;
  let load = 0;
  for (const w of weights) {
    if (load + w > limit) {
      days++;
      load = 0;
    }
    load += w;
  }
  return days;
}

function smallestShip(weights: number[], days: number): number {
  let lo = Math.max(...weights);
  let hi = weights.reduce((s, x) => s + x, 0);
  while (lo < hi) {
    const mid = Math.floor((lo + hi) / 2);
    const need = daysNeeded(weights, mid);
    if (need <= days) {
      hi = mid;
    } else {
      lo = mid + 1;
    }
  }
  return lo;
}
```

```cpp
#include <algorithm>
#include <numeric>
#include <vector>

int daysNeeded(const std::vector<int>& weights, int limit) {
    int days = 1;
    int load = 0;
    for (int w : weights) {
        if (load + w > limit) {
            days++;
            load = 0;
        }
        load += w;
    }
    return days;
}

int smallestShip(const std::vector<int>& weights, int days) {
    int lo = *std::max_element(weights.begin(), weights.end());
    int hi = std::accumulate(weights.begin(), weights.end(), 0);
    while (lo < hi) {
        int mid = (lo + hi) / 2;
        int need = daysNeeded(weights, mid);
        if (need <= days) {
            hi = mid;
        } else {
            lo = mid + 1;
        }
    }
    return lo;
}
```

```rust
fn days_needed(weights: &[i32], limit: i32) -> i32 {
    let mut days: i32 = 1;
    let mut load: i32 = 0;
    for &w in weights {
        if load + w > limit {
            days += 1;
            load = 0;
        }
        load += w;
    }
    days
}

fn smallest_ship(weights: &[i32], days: i32) -> i32 {
    let mut lo = *weights.iter().max().unwrap();
    let mut hi = weights.iter().sum::<i32>();
    while lo < hi {
        let mid = (lo + hi) / 2;
        let need = days_needed(weights, mid);
        if need <= days {
            hi = mid;
        } else {
            lo = mid + 1;
        }
    }
    lo
}
```

```csharp
static int DaysNeeded(List<int> weights, int limit)
{
    int days = 1;
    int load = 0;
    foreach (int w in weights)
    {
        if (load + w > limit)
        {
            days++;
            load = 0;
        }
        load += w;
    }
    return days;
}

static int SmallestShip(List<int> weights, int days)
{
    int lo = weights.Max();
    int hi = weights.Sum();
    while (lo < hi)
    {
        int mid = (lo + hi) / 2;
        int need = DaysNeeded(weights, mid);
        if (need <= days)
        {
            hi = mid;
        }
        else
        {
            lo = mid + 1;
        }
    }
    return lo;
}
```
