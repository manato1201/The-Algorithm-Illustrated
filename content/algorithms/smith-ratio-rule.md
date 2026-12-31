---
name: スミスの比の規則
category: 貪欲法
subcategory: 基本貪欲法
complexity: O(n log n)
summary: 仕事の重要さと長さの比で順番を決め、重み付きの待ち時間の合計を最小にする。
---

## 概要

短い仕事を先にすると待ち時間は減る。でも大事な仕事を後回しにもしたくない。隣り合う 2 つを入れ替えたときの損得を式にすると、「重要さ ÷ 長さ」の大きい順が最適だと分かる。1956 年に示された、交換して考える証明の手本。

## 仕組み

1. 仕事ごとに、重要さ ÷ 長さを計算する
2. 比の大きい順に並べる
3. 順に行い、終わる時刻 × 重要さを足していく

## 特性・トレードオフ

- **計算量**: 並べ替えの O(n log n)
- **重要さが全部同じなら**: 短い順(SPT 規則)になる
- **証明**: 隣どうしの交換で、合計が減らないことを示す

## 実装例

`smithRule([[3,6],[1,5],[4,4],[2,7],[5,9]])` の結果は `221`(図と同じ入力)。

```python
def smith_rule(jobs: list[list[int]]) -> int:
    jobs = [row[:] for row in jobs]
    # 長さ × 重要さの比は小数になるので、大きな数を掛けて比べる
    jobs.sort(key=lambda x: -(x[1] * 1000) / x[0])
    now = 0
    total = 0
    for len_, weight in jobs:
        now += len_
        total += now * weight
    return total
```

```typescript
function smithRule(jobs: number[][]): number {
  jobs = jobs.map((row) => [...row]);
  // 長さ × 重要さの比は小数になるので、大きな数を掛けて比べる
  jobs.sort((x, y) => -(x[1] * 1000) / x[0] - -(y[1] * 1000) / y[0]);
  let now = 0;
  let total = 0;
  for (const [len, weight] of jobs) {
    now += len;
    total += now * weight;
  }
  return total;
}
```

```cpp
#include <algorithm>
#include <vector>

int smithRule(std::vector<std::vector<int>> jobs) {
    // 長さ × 重要さの比は小数になるので、大きな数を掛けて比べる
    std::stable_sort(jobs.begin(), jobs.end(), [&](const auto& x, const auto& y) { return (double)(-(x[1] * 1000)) / x[0] < (double)(-(y[1] * 1000)) / y[0]; });
    int now = 0;
    int total = 0;
    for (const auto& item : jobs) {
        int len = item[0], weight = item[1];
        now += len;
        total += now * weight;
    }
    return total;
}
```

```rust
fn smith_rule(jobs: &[Vec<i32>]) -> i32 {
    let mut jobs = jobs.to_vec();
    // 長さ × 重要さの比は小数になるので、大きな数を掛けて比べる
    jobs.sort_by(|x, y| (-(x[1] * 1000) as f64 / x[0] as f64).partial_cmp(&(-(y[1] * 1000) as f64 / y[0] as f64)).unwrap());
    let mut now: i32 = 0;
    let mut total: i32 = 0;
    for item in &jobs {
        let (len, weight) = (item[0], item[1]);
        now += len;
        total += now * weight;
    }
    total
}
```

```csharp
static int SmithRule(List<List<int>> jobs)
{
    jobs = jobs.Select(row => new List<int>(row)).ToList();
    // 長さ × 重要さの比は小数になるので、大きな数を掛けて比べる
    jobs = jobs.OrderBy(x => (double)(-(x[1] * 1000)) / x[0]).ToList();
    int now = 0;
    int total = 0;
    foreach (var item in jobs)
    {
        int len = item[0], weight = item[1];
        now += len;
        total += now * weight;
    }
    return total;
}
```
