---
name: きれいな累乗かどうかを調べる
category: 数論・暗号
subcategory: 素数判定・素因数分解
complexity: O(log² n) 回の掛け算
summary: n が a の b 乗の形かどうかを、b を 2 から順に試し、それぞれの a を二分探索で求めて確かめる。
---

## 概要

素因数分解の速い方法の多くは、n が 1 つの素数の累乗だと、うまく動かない。だから先に「きれいな累乗か」を調べて除いておく。指数 b は n の 2 進数の桁数より大きくならないので、試す数はわずか。2002 年に見つかった、素数を確実に見分ける AKS 法でも、最初の 1 歩になっている。

## 仕組み

1. 指数 b を 2 から、2^b ≤ n の間だけ試す
2. a を二分探索で決める: a^b が n より小さければ上げる
3. ちょうど n になれば見つかり
4. どの b でもだめなら、累乗ではない

## 特性・トレードオフ

- **割り切り**: b は素数だけ試せば十分

## 実装例

`perfectPower(823543)` の結果は `[7,7]`(図と同じ入力)。

```python
import math

def perfect_power(n: int) -> list[int]:
    b = 2
    while 1 << b <= n:
        lo = 2
        hi = 1
        while math.pow(1.0 * hi, b) <= n:
            hi *= 2
        a = -1
        tries = 0
        while lo <= hi:
            mid = (lo + hi) // 2
            v = 1
            for k in range(b):
                v *= mid
                if v > n:
                    break
            tries += 1
            if v == n:
                a = mid
                break
            if v < n:
                lo = mid + 1
            else:
                hi = mid - 1
        if a > 0:
            return [a, b]
        b += 1
    return [n, 1]
```

```typescript
function perfectPower(n: number): number[] {
  for (let b = 2; 1 << b <= n; b++) {
    let lo = 2;
    let hi = 1;
    while (Math.pow(1.0 * hi, b) <= n) {
      hi *= 2;
    }
    let a = -1;
    let tries = 0;
    while (lo <= hi) {
      const mid = Math.floor((lo + hi) / 2);
      let v = 1;
      for (let k = 0; k < b; k++) {
        v *= mid;
        if (v > n) {
          break;
        }
      }
      tries++;
      if (v === n) {
        a = mid;
        break;
      }
      if (v < n) {
        lo = mid + 1;
      } else {
        hi = mid - 1;
      }
    }
    if (a > 0) {
      return [a, b];
    }
  }
  return [n, 1];
}
```

```cpp
#include <cmath>
#include <vector>

std::vector<int> perfectPower(int n) {
    for (int b = 2; 1 << b <= n; b++) {
        int lo = 2;
        int hi = 1;
        while (std::pow(1.0 * hi, b) <= n) {
            hi *= 2;
        }
        int a = -1;
        int tries = 0;
        while (lo <= hi) {
            int mid = (lo + hi) / 2;
            int v = 1;
            for (int k = 0; k < b; k++) {
                v *= mid;
                if (v > n) {
                    break;
                }
            }
            tries++;
            if (v == n) {
                a = mid;
                break;
            }
            if (v < n) {
                lo = mid + 1;
            } else {
                hi = mid - 1;
            }
        }
        if (a > 0) {
            return std::vector<int>{a, b};
        }
    }
    return std::vector<int>{n, 1};
}
```

```rust
fn perfect_power(n: i32) -> Vec<i32> {
    let mut b: i32 = 2;
    while 1 << b <= n {
        let mut lo: i32 = 2;
        let mut hi: i32 = 1;
        while (1.0 * hi as f64).powf(b as f64) <= n as f64 {
            hi *= 2;
        }
        let mut a: i32 = -1;
        let mut tries: i32 = 0;
        while lo <= hi {
            let mid = (lo + hi) / 2;
            let mut v: i32 = 1;
            for k in 0..b {
                v *= mid;
                if v > n {
                    break;
                }
            }
            tries += 1;
            if v == n {
                a = mid;
                break;
            }
            if v < n {
                lo = mid + 1;
            } else {
                hi = mid - 1;
            }
        }
        if a > 0 {
            return vec![a, b];
        }
        b += 1;
    }
    vec![n, 1]
}
```

```csharp
static List<int> PerfectPower(int n)
{
    for (int b = 2; 1 << b <= n; b++)
    {
        int lo = 2;
        int hi = 1;
        while (Math.Pow(1.0 * hi, b) <= n)
        {
            hi *= 2;
        }
        int a = -1;
        int tries = 0;
        while (lo <= hi)
        {
            int mid = (lo + hi) / 2;
            int v = 1;
            for (int k = 0; k < b; k++)
            {
                v *= mid;
                if (v > n)
                {
                    break;
                }
            }
            tries++;
            if (v == n)
            {
                a = mid;
                break;
            }
            if (v < n)
            {
                lo = mid + 1;
            }
            else
            {
                hi = mid - 1;
            }
        }
        if (a > 0)
        {
            return new List<int> { a, b };
        }
    }
    return new List<int> { n, 1 };
}
```
