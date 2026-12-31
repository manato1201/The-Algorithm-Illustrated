---
name: 線形カウンティング
category: データ構造
subcategory: 確率的・キャッシュ構造
complexity: O(件数)
summary: 番号を小さなビットの表に当て、「まだ 0 のままのマスの割合」だけから、何種類あったかを見積もる。
---

## 概要

重なりのある大量の番号が何種類かを、番号を覚えずに知りたい。1990 年、ワンたちは、当たったマスの数を数えるのではなく、「空いているマスの割合」から逆算すれば、ぶつかった分まで補えることを示した。種類が少ないときは、いまも高度な方法の中で一緒に使われている。

## 仕組み

1. 番号からマスを決め、1 にする
2. 0 のマスの割合 V を数える
3. −(マスの数) × log V が、種類の見積もり

## 特性・トレードオフ

- **得意**: 種類がマスの数の数倍までのとき
- **多すぎると**: 0 のマスがなくなり、計算できない

## 実装例

`countDistinct([3,17,3,42,8,25,17,61,9,33,8,54,71,25,88,90,14,3,66,29,37,42],32)` の結果は `13.4788`(図と同じ入力)。

```python
import math

def count_distinct(ids: list[int], m: int) -> float:
    on = [0] * m
    guess: list[float] = []
    for v in ids:
        h = v * 16807 % 2147483647 * 16807 % 2147483647 // 8 % m
        on[h] = 1
        zero = 0
        for b in on:
            if b == 0:
                zero += 1
        guess.append(-m * math.log(zero / m))
    return guess[len(guess) - 1]
```

```typescript
function countDistinct(ids: number[], m: number): number {
  const on = Array<number>(m).fill(0);
  const guess: number[] = [];
  for (const v of ids) {
    const h = Math.floor(((v * 16807) % 2147483647 * 16807) % 2147483647 / 8) % m;
    on[h] = 1;
    let zero = 0;
    for (const b of on) {
      if (b === 0) {
        zero++;
      }
    }
    guess.push(-m * Math.log(zero / m));
  }
  return guess[guess.length - 1];
}
```

```cpp
#include <cmath>
#include <vector>

double countDistinct(const std::vector<long long>& ids, long long m) {
    std::vector<long long> on(m, 0);
    std::vector<double> guess;
    for (long long v : ids) {
        long long h = v * 16807 % 2147483647 * 16807 % 2147483647 / 8 % m;
        on[h] = 1;
        long long zero = 0;
        for (long long b : on) {
            if (b == 0) {
                zero++;
            }
        }
        guess.push_back(-m * std::log((double)zero / m));
    }
    return guess[(long long)guess.size() - 1];
}
```

```rust
fn count_distinct(ids: &[i64], m: i64) -> f64 {
    let mut on = vec![0; m as usize];
    let mut guess: Vec<f64> = vec![];
    for &v in ids {
        let h = v * 16807 % 2147483647 * 16807 % 2147483647 / 8 % m;
        on[h as usize] = 1;
        let mut zero: i64 = 0;
        for &b in &on {
            if b == 0 {
                zero += 1;
            }
        }
        guess.push(-m as f64 * (zero as f64 / m as f64).ln());
    }
    guess[(guess.len() as i64 - 1) as usize]
}
```

```csharp
static double CountDistinct(List<long> ids, long m)
{
    List<long> on = Enumerable.Repeat((long)0, (int)m).ToList();
    var guess = new List<double>();
    foreach (long v in ids)
    {
        long h = v * 16807 % 2147483647 * 16807 % 2147483647 / 8 % m;
        on[(int)h] = 1;
        long zero = 0;
        foreach (long b in on)
        {
            if (b == 0)
            {
                zero++;
            }
        }
        guess.Add(-m * Math.Log((double)zero / m));
    }
    return guess[(int)(guess.Count - 1)];
}
```
