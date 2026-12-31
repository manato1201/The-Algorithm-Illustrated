---
name: 共形予測(外れにくい幅を付ける)
category: 機械学習
subcategory: 教師あり学習
complexity: O(取り置いたデータ × log)
summary: どんな予想にも、「9 割の場面で正しい答えが入る幅」を、取り置いたデータのずれを並べるだけで付ける。
---

## 概要

予想が 1 つの数だけでは、どれくらい信じてよいか分からない。1990 年代末から、ヴォフクたちは、データの散らばり方に何の仮定も置かず、並べ方の順番だけを使って幅を保証する考えを育てた。どんな複雑な予想の上にも後から付けられるので、医療や工場で注目されている。

## 仕組み

1. 予想に使っていないデータを取り置く
2. そのデータで、予想と答えのずれを測る
3. ずれを小さい順に並べ、(n + 1) × 0.9 番目を取る
4. 新しい予想に、その幅を足し引きする

## 特性・トレードオフ

- **条件**: 取り置いたデータと新しいデータが、同じように集められていること

## 実装例

`conformal(19,200,80,17)` の結果は `[1.2738,0.885]`(図と同じ入力)。

```python
import math

def conformal(hold: int, tests: int, keep: int, seed: int) -> list[float]:
    # 予想は 1 + 0.5x、本当の値はそれに揺れが加わった物
    s = seed
    miss: list[float] = []
    for i in range(hold + tests):
        s = s * 16807 % 2147483647 * 16807 % 2147483647
        x = s % 1000 / 100
        s = s * 16807 % 2147483647 * 16807 % 2147483647
        a = s % 1000 / 1000
        s = s * 16807 % 2147483647 * 16807 % 2147483647
        e = (a + s % 1000 / 1000 - 1) * 2.2
        if i < hold:
            miss.append(abs(e))
            if i == hold - 1:
                miss.sort()
            continue
        q = miss[math.ceil((hold + 1) * keep / 100) - 1]
    # もう一度同じ順にたどり、入った割合を数える
    r = seed
    inside = 0
    wide = miss[math.ceil((hold + 1) * keep / 100) - 1]
    for i in range(hold + tests):
        r = r * 16807 % 2147483647 * 16807 % 2147483647
        r = r * 16807 % 2147483647 * 16807 % 2147483647
        a = r % 1000 / 1000
        r = r * 16807 % 2147483647 * 16807 % 2147483647
        if i >= hold and abs((a + r % 1000 / 1000 - 1) * 2.2) <= wide:
            inside += 1
    return [wide, inside / tests]
```

```typescript
function conformal(hold: number, tests: number, keep: number, seed: number): number[] {
  // 予想は 1 + 0.5x、本当の値はそれに揺れが加わった物
  let s = seed;
  const miss: number[] = [];
  for (let i = 0; i < hold + tests; i++) {
    s = ((s * 16807) % 2147483647 * 16807) % 2147483647;
    const x = s % 1000 / 100;
    s = ((s * 16807) % 2147483647 * 16807) % 2147483647;
    const a = s % 1000 / 1000;
    s = ((s * 16807) % 2147483647 * 16807) % 2147483647;
    const e = (a + s % 1000 / 1000 - 1) * 2.2;
    if (i < hold) {
      miss.push(Math.abs(e));
      if (i === hold - 1) {
        miss.sort((x, y) => x - y);
      }
      continue;
    }
    const q = miss[Math.ceil((hold + 1) * keep / 100) - 1];
  }
  // もう一度同じ順にたどり、入った割合を数える
  let r = seed;
  let inside = 0;
  const wide = miss[Math.ceil((hold + 1) * keep / 100) - 1];
  for (let i = 0; i < hold + tests; i++) {
    r = ((r * 16807) % 2147483647 * 16807) % 2147483647;
    r = ((r * 16807) % 2147483647 * 16807) % 2147483647;
    const a = r % 1000 / 1000;
    r = ((r * 16807) % 2147483647 * 16807) % 2147483647;
    if (i >= hold && Math.abs((a + r % 1000 / 1000 - 1) * 2.2) <= wide) {
      inside++;
    }
  }
  return [wide, inside / tests];
}
```

```cpp
#include <algorithm>
#include <cmath>
#include <vector>

std::vector<double> conformal(long long hold, long long tests, long long keep, long long seed) {
    // 予想は 1 + 0.5x、本当の値はそれに揺れが加わった物
    long long s = seed;
    std::vector<double> miss;
    for (long long i = 0; i < hold + tests; i++) {
        s = s * 16807 % 2147483647 * 16807 % 2147483647;
        double x = s % 1000 / 100.0;
        s = s * 16807 % 2147483647 * 16807 % 2147483647;
        double a = s % 1000 / 1000.0;
        s = s * 16807 % 2147483647 * 16807 % 2147483647;
        double e = (a + s % 1000 / 1000.0 - 1) * 2.2;
        if (i < hold) {
            miss.push_back(std::abs(e));
            if (i == hold - 1) {
                std::sort(miss.begin(), miss.end());
            }
            continue;
        }
        double q = miss[(long long)std::ceil((hold + 1) * keep / 100.0) - 1];
    }
    // もう一度同じ順にたどり、入った割合を数える
    long long r = seed;
    long long inside = 0;
    double wide = miss[(long long)std::ceil((hold + 1) * keep / 100.0) - 1];
    for (long long i = 0; i < hold + tests; i++) {
        r = r * 16807 % 2147483647 * 16807 % 2147483647;
        r = r * 16807 % 2147483647 * 16807 % 2147483647;
        double a = r % 1000 / 1000.0;
        r = r * 16807 % 2147483647 * 16807 % 2147483647;
        if (i >= hold && std::abs((a + r % 1000 / 1000.0 - 1) * 2.2) <= wide) {
            inside++;
        }
    }
    return std::vector<double>{wide, (double)inside / tests};
}
```

```rust
fn conformal(hold: i64, tests: i64, keep: i64, seed: i64) -> Vec<f64> {
    // 予想は 1 + 0.5x、本当の値はそれに揺れが加わった物
    let mut s = seed;
    let mut miss: Vec<f64> = vec![];
    for i in 0..hold + tests {
        s = s * 16807 % 2147483647 * 16807 % 2147483647;
        let x = (s % 1000) as f64 / 100.0;
        s = s * 16807 % 2147483647 * 16807 % 2147483647;
        let a = (s % 1000) as f64 / 1000.0;
        s = s * 16807 % 2147483647 * 16807 % 2147483647;
        let e = (a + (s % 1000) as f64 / 1000.0 - 1.0) * 2.2;
        if i < hold {
            miss.push(e.abs());
            if i == hold - 1 {
                miss.sort_by(|x, y| x.partial_cmp(y).unwrap());
            }
            continue;
        }
        let q = miss[((((hold + 1) * keep) as f64 / 100.0).ceil() as i64 - 1) as usize];
    }
    // もう一度同じ順にたどり、入った割合を数える
    let mut r = seed;
    let mut inside: i64 = 0;
    let wide = miss[((((hold + 1) * keep) as f64 / 100.0).ceil() as i64 - 1) as usize];
    for i in 0..hold + tests {
        r = r * 16807 % 2147483647 * 16807 % 2147483647;
        r = r * 16807 % 2147483647 * 16807 % 2147483647;
        let a = (r % 1000) as f64 / 1000.0;
        r = r * 16807 % 2147483647 * 16807 % 2147483647;
        if i >= hold && ((a + (r % 1000) as f64 / 1000.0 - 1.0) * 2.2).abs() <= wide {
            inside += 1;
        }
    }
    vec![wide, inside as f64 / tests as f64]
}
```

```csharp
static List<double> Conformal(long hold, long tests, long keep, long seed)
{
    // 予想は 1 + 0.5x、本当の値はそれに揺れが加わった物
    long s = seed;
    var miss = new List<double>();
    for (long i = 0; i < hold + tests; i++)
    {
        s = s * 16807 % 2147483647 * 16807 % 2147483647;
        double x = s % 1000 / 100.0;
        s = s * 16807 % 2147483647 * 16807 % 2147483647;
        double a = s % 1000 / 1000.0;
        s = s * 16807 % 2147483647 * 16807 % 2147483647;
        double e = (a + s % 1000 / 1000.0 - 1) * 2.2;
        if (i < hold)
        {
            miss.Add(Math.Abs(e));
            if (i == hold - 1)
            {
                miss.Sort();
            }
            continue;
        }
        double q = miss[(int)((long)Math.Ceiling((hold + 1) * keep / 100.0) - 1)];
    }
    // もう一度同じ順にたどり、入った割合を数える
    long r = seed;
    long inside = 0;
    double wide = miss[(int)((long)Math.Ceiling((hold + 1) * keep / 100.0) - 1)];
    for (long i = 0; i < hold + tests; i++)
    {
        r = r * 16807 % 2147483647 * 16807 % 2147483647;
        r = r * 16807 % 2147483647 * 16807 % 2147483647;
        double a = r % 1000 / 1000.0;
        r = r * 16807 % 2147483647 * 16807 % 2147483647;
        if (i >= hold && Math.Abs((a + r % 1000 / 1000.0 - 1) * 2.2) <= wide)
        {
            inside++;
        }
    }
    return new List<double> { wide, (double)inside / tests };
}
```
