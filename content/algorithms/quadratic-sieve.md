---
name: 二次ふるい法
category: 数論・暗号
subcategory: 素数判定・素因数分解
complexity: e^√(ln n ln ln n)
summary: "2 乗して n を引いた数が小さい素数だけに割れる物を集め、掛け合わせて両辺を平方数にし、最大公約数で約数を取り出す。"
---

## 概要

1981 年にポメランスが考え、1994 年には、10 年以上解かれなかった 129 桁の RSA の懸賞問題を、世界中の 1600 台ほどの計算機で解いた。「きれいに割れる数」を 1 つずつ試さず、ふるいで見つけるのが要点。100 桁くらいまでは、いまも最も速い方法の 1 つ。

## 仕組み

1. √n より少し大きい x について、x² − n を計算する
2. 小さい素数だけで割り切れる物を残す
3. 指数の偶数・奇数だけの表を作り、合わせると全部偶数になる組を探す
4. x の積と、平方根の積の差と n の最大公約数を取る

## 特性・トレードオフ

- **ふるい**: 素数 p で割れる x は、p おきに並んでいる

## 実装例

`quadraticSieve(15347,[2,17,23,29])` の結果は `103`(図と同じ入力)。

```python
import math

def quadratic_sieve(n: int, primes: list[int]) -> int:
    xs: list[int] = []
    ys: list[int] = []
    odd: list[int] = []
    x = 1
    while x * x < n:
        x += 1
    while len(xs) < len(primes) + 2:
        y = x * x - n
        r = y
        mask = 0
        for k in range(len(primes)):
            while r % primes[k] == 0:
                r = r // primes[k]
                mask ^= 1 << k
        if r == 1:
            xs.append(x)
            ys.append(y)
            odd.append(mask)
        x += 1
    out = 1
    for s in range(1, 1 << len(xs)):
        m = 0
        a = 1
        b2 = 1.0
        for k in range(len(xs)):
            if s >> k & 1 == 0:
                continue
            m ^= odd[k]
            a = a * xs[k] % n
            b2 *= ys[k]
        if m != 0:
            continue
        b = math.floor(math.sqrt(b2) + 0.5) % n
        p = abs(a - b)
        q = n
        while q > 0:
            t = p % q
            p = q
            q = t
        if p > 1 and p < n:
            out = p
            break
    return out
```

```typescript
function quadraticSieve(n: number, primes: number[]): number {
  const xs: number[] = [];
  const ys: number[] = [];
  const odd: number[] = [];
  let x = 1;
  while (x * x < n) {
    x++;
  }
  while (xs.length < primes.length + 2) {
    const y = x * x - n;
    let r = y;
    let mask = 0;
    for (let k = 0; k < primes.length; k++) {
      while (r % primes[k] === 0) {
        r = Math.floor(r / primes[k]);
        mask ^= 1 << k;
      }
    }
    if (r === 1) {
      xs.push(x);
      ys.push(y);
      odd.push(mask);
    }
    x++;
  }
  let out = 1;
  for (let s = 1; s < 1 << xs.length; s++) {
    let m = 0;
    let a = 1;
    let b2 = 1.0;
    for (let k = 0; k < xs.length; k++) {
      if ((s >> k & 1) === 0) {
        continue;
      }
      m ^= odd[k];
      a = a * xs[k] % n;
      b2 *= ys[k];
    }
    if (m !== 0) {
      continue;
    }
    const b = Math.round(Math.sqrt(b2)) % n;
    let p = Math.abs(a - b);
    let q = n;
    while (q > 0) {
      const t = p % q;
      p = q;
      q = t;
    }
    if (p > 1 && p < n) {
      out = p;
      break;
    }
  }
  return out;
}
```

```cpp
#include <cmath>
#include <vector>

int quadraticSieve(int n, const std::vector<int>& primes) {
    std::vector<int> xs;
    std::vector<int> ys;
    std::vector<int> odd;
    int x = 1;
    while (x * x < n) {
        x++;
    }
    while ((int)xs.size() < (int)primes.size() + 2) {
        int y = x * x - n;
        int r = y;
        int mask = 0;
        for (int k = 0; k < (int)primes.size(); k++) {
            while (r % primes[k] == 0) {
                r = r / primes[k];
                mask ^= 1 << k;
            }
        }
        if (r == 1) {
            xs.push_back(x);
            ys.push_back(y);
            odd.push_back(mask);
        }
        x++;
    }
    int out = 1;
    for (int s = 1; s < 1 << (int)xs.size(); s++) {
        int m = 0;
        int a = 1;
        double b2 = 1.0;
        for (int k = 0; k < (int)xs.size(); k++) {
            if ((s >> k & 1) == 0) {
                continue;
            }
            m ^= odd[k];
            a = a * xs[k] % n;
            b2 *= ys[k];
        }
        if (m != 0) {
            continue;
        }
        int b = (int)std::floor(std::sqrt(b2) + 0.5) % n;
        int p = std::abs(a - b);
        int q = n;
        while (q > 0) {
            int t = p % q;
            p = q;
            q = t;
        }
        if (p > 1 && p < n) {
            out = p;
            break;
        }
    }
    return out;
}
```

```rust
fn quadratic_sieve(n: i32, primes: &[i32]) -> i32 {
    let mut xs: Vec<i32> = vec![];
    let mut ys: Vec<i32> = vec![];
    let mut odd: Vec<i32> = vec![];
    let mut x: i32 = 1;
    while x * x < n {
        x += 1;
    }
    while (xs.len() as i32) < primes.len() as i32 + 2 {
        let y = x * x - n;
        let mut r = y;
        let mut mask: i32 = 0;
        for k in 0..primes.len() as i32 {
            while r % primes[k as usize] == 0 {
                r = r / primes[k as usize];
                mask ^= 1 << k;
            }
        }
        if r == 1 {
            xs.push(x);
            ys.push(y);
            odd.push(mask);
        }
        x += 1;
    }
    let mut out: i32 = 1;
    for s in 1..1 << xs.len() as i32 {
        let mut m: i32 = 0;
        let mut a: i32 = 1;
        let mut b2: f64 = 1.0;
        for k in 0..xs.len() as i32 {
            if s >> k & 1 == 0 {
                continue;
            }
            m ^= odd[k as usize];
            a = a * xs[k as usize] % n;
            b2 *= ys[k as usize] as f64;
        }
        if m != 0 {
            continue;
        }
        let b = (b2.sqrt() + 0.5).floor() as i32 % n;
        let mut p = (a - b).abs();
        let mut q = n;
        while q > 0 {
            let t = p % q;
            p = q;
            q = t;
        }
        if p > 1 && p < n {
            out = p;
            break;
        }
    }
    out
}
```

```csharp
static int QuadraticSieve(int n, List<int> primes)
{
    var xs = new List<int>();
    var ys = new List<int>();
    var odd = new List<int>();
    int x = 1;
    while (x * x < n)
    {
        x++;
    }
    while (xs.Count < primes.Count + 2)
    {
        int y = x * x - n;
        int r = y;
        int mask = 0;
        for (int k = 0; k < primes.Count; k++)
        {
            while (r % primes[k] == 0)
            {
                r = r / primes[k];
                mask ^= 1 << k;
            }
        }
        if (r == 1)
        {
            xs.Add(x);
            ys.Add(y);
            odd.Add(mask);
        }
        x++;
    }
    int @out = 1;
    for (int s = 1; s < 1 << xs.Count; s++)
    {
        int m = 0;
        int a = 1;
        double b2 = 1.0;
        for (int k = 0; k < xs.Count; k++)
        {
            if ((s >> k & 1) == 0)
            {
                continue;
            }
            m ^= odd[k];
            a = a * xs[k] % n;
            b2 *= ys[k];
        }
        if (m != 0)
        {
            continue;
        }
        int b = (int)Math.Floor(Math.Sqrt(b2) + 0.5) % n;
        int p = Math.Abs(a - b);
        int q = n;
        while (q > 0)
        {
            int t = p % q;
            p = q;
            q = t;
        }
        if (p > 1 && p < n)
        {
            @out = p;
            break;
        }
    }
    return @out;
}
```
