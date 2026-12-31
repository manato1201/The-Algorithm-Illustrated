---
name: バークレーの時刻合わせ
category: 分散システム
subcategory: 障害検出・選出
complexity: "1 回が O(台数)"
summary: 正しい時計が 1 台もないとき、まとめ役が全員の時刻を集め、外れた時計を除いた平均に、全員で寄せる。
---

## 概要

1989 年、グゼラとザッティは、正確な時計を持つサーバーがない大学の機械どうしで時刻をそろえる方法を作った。大切なのは本当の時刻ではなく「互いにずれていないこと」。平均の時刻ではなく「何秒進めるか」を送るので、知らせが遅れてもずれが増えない。

## 仕組み

1. まとめ役が、全員に時刻を聞く
2. 大きく外れた時計を除いて、平均を出す
3. それぞれに「何秒進める(遅らせる)か」を送る

## 特性・トレードオフ

- **長所**: 正しい時計がなくても、互いにそろう
- **注意**: 時計を急に戻すと困るので、進み方を遅くして合わせる

## 実装例

`berkeley([180,185,172,260,179],30)` の結果は `[179,179,179,179,179]`(図と同じ入力)。

```python
def berkeley(clock: list[int], limit: int) -> list[int]:
    n = len(clock)
    sorted_: list[int] = []
    for v in clock:
        sorted_.append(v)
    sorted_.sort()
    mid = sorted_[n // 2]
    total = 0
    many = 0
    for i in range(n):
        if abs(clock[i] - mid) > limit:
            pass
        else:
            total += clock[i]
            many += 1
    mean = total // many
    out: list[int] = []
    for i in range(n):
        out.append(clock[i] + (mean - clock[i]))
    return out
```

```typescript
function berkeley(clock: number[], limit: number): number[] {
  const n = clock.length;
  const sorted: number[] = [];
  for (const v of clock) {
    sorted.push(v);
  }
  sorted.sort((x, y) => x - y);
  const mid = sorted[Math.floor(n / 2)];
  let total = 0;
  let many = 0;
  for (let i = 0; i < n; i++) {
    if (Math.abs(clock[i] - mid) > limit) {
    } else {
      total += clock[i];
      many++;
    }
  }
  const mean = Math.floor(total / many);
  const out: number[] = [];
  for (let i = 0; i < n; i++) {
    out.push(clock[i] + (mean - clock[i]));
  }
  return out;
}
```

```cpp
#include <algorithm>
#include <cmath>
#include <vector>

std::vector<int> berkeley(const std::vector<int>& clock, int limit) {
    int n = (int)clock.size();
    std::vector<int> sorted;
    for (int v : clock) {
        sorted.push_back(v);
    }
    std::sort(sorted.begin(), sorted.end());
    int mid = sorted[n / 2];
    int total = 0;
    int many = 0;
    for (int i = 0; i < n; i++) {
        if (std::abs(clock[i] - mid) > limit) {
        } else {
            total += clock[i];
            many++;
        }
    }
    int mean = total / many;
    std::vector<int> out;
    for (int i = 0; i < n; i++) {
        out.push_back(clock[i] + (mean - clock[i]));
    }
    return out;
}
```

```rust
fn berkeley(clock: &[i32], limit: i32) -> Vec<i32> {
    let n = clock.len() as i32;
    let mut sorted: Vec<i32> = vec![];
    for &v in clock {
        sorted.push(v);
    }
    sorted.sort();
    let mid = sorted[(n / 2) as usize];
    let mut total: i32 = 0;
    let mut many: i32 = 0;
    for i in 0..n {
        if (clock[i as usize] - mid).abs() > limit {
        } else {
            total += clock[i as usize];
            many += 1;
        }
    }
    let mean = total / many;
    let mut out: Vec<i32> = vec![];
    for i in 0..n {
        out.push(clock[i as usize] + (mean - clock[i as usize]));
    }
    out
}
```

```csharp
static List<int> Berkeley(List<int> clock, int limit)
{
    int n = clock.Count;
    var sorted = new List<int>();
    foreach (int v in clock)
    {
        sorted.Add(v);
    }
    sorted.Sort();
    int mid = sorted[n / 2];
    int total = 0;
    int many = 0;
    for (int i = 0; i < n; i++)
    {
        if (Math.Abs(clock[i] - mid) > limit)
        {
        }
        else
        {
            total += clock[i];
            many++;
        }
    }
    int mean = total / many;
    var @out = new List<int>();
    for (int i = 0; i < n; i++)
    {
        @out.Add(clock[i] + (mean - clock[i]));
    }
    return @out;
}
```
