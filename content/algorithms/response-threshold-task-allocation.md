---
name: しきい値による仕事の分担
category: シミュレーション・群知能
subcategory: 群れ行動シミュレーション
complexity: "1 歩が O(数 × 仕事の数)"
summary: 仕事のたまり具合が自分の「気になる度合い」を超えたら働く、という決まりで、命令なしに人手がそろう。
---

## 概要

ハチの巣には命令する者がいない。1996 年、ボナボーたちは、1 匹ごとに気になり始める度合いが違えば、仕事が少し増えただけなら敏感なハチだけが働き、大きく増えれば全員が働くことを示した。働き手を減らしても、残りが自然に埋め合わせる。

## 仕組み

1. 仕事は、放っておくとたまっていく
2. たまり具合² ÷ (たまり具合² + 度合い²) の確率で働き始める
3. 働いた分だけ仕事が減る。ときどき休む

## 特性・トレードオフ

- **長所**: 一部が欠けても、全体は動き続ける
- **応用**: 工場の機械や、ロボットの群れの分担

## 実装例

`allocate(12,80,5)` の結果は `13`(図と同じ入力)。

```python
def allocate(n: int, steps: int, seed: int) -> float:
    busy = [0] * n
    limit: list[int] = []
    for i in range(n):
        limit.append(4 + i * 3)
    work = 0.0
    s = seed
    for t in range(steps):
        grow = 3.0 if t < 40 else 6.0
        hands = 0
        for i in range(n):
            s = s * 16807 % 2147483647
            luck = s / 2147483647
            if busy[i] == 0:
                if luck < work * work / (work * work + limit[i] * limit[i] + 0.001):
                    busy[i] = 1
            elif luck < 0.2:
                busy[i] = 0
            hands += busy[i]
        work = max(0.0, work + grow - hands)
    return work
```

```typescript
function allocate(n: number, steps: number, seed: number): number {
  const busy = Array<number>(n).fill(0);
  const limit: number[] = [];
  for (let i = 0; i < n; i++) {
    limit.push(4 + i * 3);
  }
  let work = 0.0;
  let s = seed;
  for (let t = 0; t < steps; t++) {
    const grow = t < 40 ? 3.0 : 6.0;
    let hands = 0;
    for (let i = 0; i < n; i++) {
      s = (s * 16807) % 2147483647;
      const luck = s / 2147483647;
      if (busy[i] === 0) {
        if (luck < work * work / (work * work + limit[i] * limit[i] + 0.001)) {
          busy[i] = 1;
        }
      } else if (luck < 0.2) {
        busy[i] = 0;
      }
      hands += busy[i];
    }
    work = Math.max(0.0, work + grow - hands);
  }
  return work;
}
```

```cpp
#include <algorithm>
#include <vector>

double allocate(long long n, long long steps, long long seed) {
    std::vector<long long> busy(n, 0);
    std::vector<long long> limit;
    for (long long i = 0; i < n; i++) {
        limit.push_back(4 + i * 3);
    }
    double work = 0.0;
    long long s = seed;
    for (long long t = 0; t < steps; t++) {
        double grow = t < 40 ? 3.0 : 6.0;
        long long hands = 0;
        for (long long i = 0; i < n; i++) {
            s = s * 16807 % 2147483647;
            double luck = s / 2147483647.0;
            if (busy[i] == 0) {
                if (luck < work * work / (work * work + limit[i] * limit[i] + 0.001)) {
                    busy[i] = 1;
                }
            } else if (luck < 0.2) {
                busy[i] = 0;
            }
            hands += busy[i];
        }
        work = std::max<double>(0.0, work + grow - hands);
    }
    return work;
}
```

```rust
fn allocate(n: i64, steps: i64, seed: i64) -> f64 {
    let mut busy = vec![0; n as usize];
    let mut limit: Vec<i64> = vec![];
    for i in 0..n {
        limit.push(4 + i * 3);
    }
    let mut work: f64 = 0.0;
    let mut s = seed;
    for t in 0..steps {
        let grow = if t < 40 { 3.0 } else { 6.0 };
        let mut hands: i64 = 0;
        for i in 0..n {
            s = s * 16807 % 2147483647;
            let luck = s as f64 / 2147483647.0;
            if busy[i as usize] == 0 {
                if luck < work * work / (work * work + (limit[i as usize] * limit[i as usize]) as f64 + 0.001) {
                    busy[i as usize] = 1;
                }
            } else if luck < 0.2 {
                busy[i as usize] = 0;
            }
            hands += busy[i as usize];
        }
        work = 0.0_f64.max(work + grow - hands as f64);
    }
    work
}
```

```csharp
static double Allocate(long n, long steps, long seed)
{
    List<long> busy = Enumerable.Repeat((long)0, (int)n).ToList();
    var limit = new List<long>();
    for (long i = 0; i < n; i++)
    {
        limit.Add(4 + i * 3);
    }
    double work = 0.0;
    long s = seed;
    for (long t = 0; t < steps; t++)
    {
        double grow = t < 40 ? 3.0 : 6.0;
        long hands = 0;
        for (long i = 0; i < n; i++)
        {
            s = s * 16807 % 2147483647;
            double luck = s / 2147483647.0;
            if (busy[(int)i] == 0)
            {
                if (luck < work * work / (work * work + limit[(int)i] * limit[(int)i] + 0.001))
                {
                    busy[(int)i] = 1;
                }
            }
            else if (luck < 0.2)
            {
                busy[(int)i] = 0;
            }
            hands += busy[(int)i];
        }
        work = Math.Max(0.0, work + grow - hands);
    }
    return work;
}
```
