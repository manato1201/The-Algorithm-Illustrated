---
name: ヘフディング木(流れるデータの決定木)
category: 機械学習
subcategory: 教師あり学習
complexity: "1 件につき O(特徴の数)"
summary: 次々に流れてくるデータを覚えずに数だけ数え、「この分け方で間違いない」と言えるだけたまったら、枝を分ける。
---

## 概要

決定木は、全部のデータを何度も見て分け方を選ぶ。終わりのない流れには使えない。2000 年、ドミンゴスとハルテンは、何件見れば平均の見積もりが十分に正しいかを示すヘフディングの不等式を使い、1 件を 1 回見るだけで、全部を見たときとほとんど同じ木が育つことを示した。

## 仕組み

1. 特徴ごとに、当たりの数だけを数える
2. 1 番と 2 番の分け方の、良さの差を出す
3. 見積もりのずれの幅 ε = √(ln(1/δ) ÷ 2n) を出す
4. 差が ε より大きくなったら、1 番の特徴で分ける

## 特性・トレードオフ

- **δ**: 間違った分け方を選ぶ見込み。小さいほど慎重に待つ

## 実装例

`hoeffding(0.05,9,400)` の結果は `76`(図と同じ入力)。

```python
import math

def hoeffding(delta: float, seed: int, limit: int) -> int:
    # 特徴 0・1・2 が答えと合う割合は、74%・60%・50%
    rate = [74, 60, 50]
    hit = [0] * 3
    s = seed
    n = 0
    stop = -1
    while n < limit and stop < 0:
        n += 1
        for k in range(3):
            s = s * 16807 % 2147483647 * 16807 % 2147483647
            if s % 100 < rate[k]:
                hit[k] += 1
        top = max(hit[0], max(hit[1], hit[2]))
        second = hit[0] + hit[1] + hit[2] - top - min(hit[0], min(hit[1], hit[2]))
        gap = (top - second) / n
        eps = math.sqrt(math.log(1 / delta) / (2 * n))
        if gap > eps and n >= 20:
            stop = n
    return stop
```

```typescript
function hoeffding(delta: number, seed: number, limit: number): number {
  // 特徴 0・1・2 が答えと合う割合は、74%・60%・50%
  const rate = [74, 60, 50];
  const hit = Array<number>(3).fill(0);
  let s = seed;
  let n = 0;
  let stop = -1;
  while (n < limit && stop < 0) {
    n++;
    for (let k = 0; k < 3; k++) {
      s = ((s * 16807) % 2147483647 * 16807) % 2147483647;
      if (s % 100 < rate[k]) {
        hit[k]++;
      }
    }
    const top = Math.max(hit[0], Math.max(hit[1], hit[2]));
    const second = hit[0] + hit[1] + hit[2] - top - Math.min(hit[0], Math.min(hit[1], hit[2]));
    const gap = (top - second) / n;
    const eps = Math.sqrt(Math.log(1 / delta) / (2 * n));
    if (gap > eps && n >= 20) {
      stop = n;
    }
  }
  return stop;
}
```

```cpp
#include <algorithm>
#include <cmath>
#include <vector>

long long hoeffding(double delta, long long seed, long long limit) {
    // 特徴 0・1・2 が答えと合う割合は、74%・60%・50%
    std::vector<long long> rate = {74, 60, 50};
    std::vector<long long> hit(3, 0);
    long long s = seed;
    long long n = 0;
    long long stop = -1;
    while (n < limit && stop < 0) {
        n++;
        for (long long k = 0; k < 3; k++) {
            s = s * 16807 % 2147483647 * 16807 % 2147483647;
            if (s % 100 < rate[k]) {
                hit[k]++;
            }
        }
        long long top = std::max<long long>(hit[0], std::max<long long>(hit[1], hit[2]));
        long long second = hit[0] + hit[1] + hit[2] - top - std::min<long long>(hit[0], std::min<long long>(hit[1], hit[2]));
        double gap = (double)(top - second) / n;
        double eps = std::sqrt(std::log(1 / delta) / (2 * n));
        if (gap > eps && n >= 20) {
            stop = n;
        }
    }
    return stop;
}
```

```rust
fn hoeffding(delta: f64, seed: i64, limit: i64) -> i64 {
    // 特徴 0・1・2 が答えと合う割合は、74%・60%・50%
    let rate = vec![74, 60, 50];
    let mut hit = vec![0; 3];
    let mut s = seed;
    let mut n: i64 = 0;
    let mut stop: i64 = -1;
    while n < limit && stop < 0 {
        n += 1;
        for k in 0..3 {
            s = s * 16807 % 2147483647 * 16807 % 2147483647;
            if s % 100 < rate[k as usize] {
                hit[k as usize] += 1;
            }
        }
        let top = hit[0].max(hit[1].max(hit[2]));
        let second = hit[0] + hit[1] + hit[2] - top - hit[0].min(hit[1].min(hit[2]));
        let gap = (top - second) as f64 / n as f64;
        let eps = ((1.0 / delta).ln() / (2 * n) as f64).sqrt();
        if gap > eps && n >= 20 {
            stop = n;
        }
    }
    stop
}
```

```csharp
static long Hoeffding(double delta, long seed, long limit)
{
    // 特徴 0・1・2 が答えと合う割合は、74%・60%・50%
    var rate = new List<long> { 74, 60, 50 };
    List<long> hit = Enumerable.Repeat((long)0, 3).ToList();
    long s = seed;
    long n = 0;
    long stop = -1;
    while (n < limit && stop < 0)
    {
        n++;
        for (long k = 0; k < 3; k++)
        {
            s = s * 16807 % 2147483647 * 16807 % 2147483647;
            if (s % 100 < rate[(int)k])
            {
                hit[(int)k]++;
            }
        }
        long top = Math.Max(hit[0], Math.Max(hit[1], hit[2]));
        long second = hit[0] + hit[1] + hit[2] - top - Math.Min(hit[0], Math.Min(hit[1], hit[2]));
        double gap = (double)(top - second) / n;
        double eps = Math.Sqrt(Math.Log(1 / delta) / (2 * n));
        if (gap > eps && n >= 20)
        {
            stop = n;
        }
    }
    return stop;
}
```
