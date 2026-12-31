---
name: ディクソン法
category: 数論・暗号
subcategory: 素数判定・素因数分解
complexity: 準指数時間
summary: "2 乗の余りが小さい素数だけに分かれる数を集め、掛け合わせて平方数の組を作る。"
---

## 概要

x² と y² の余りが等しいのに x と y が違えば、x − y と n の最大公約数が因数になる。そんな組をねらって探すのは難しいが、小さい素数だけに分かれる余りを集めれば、指数の偶奇をそろえるだけで平方数を作れる。2 次ふるい法や数体ふるい法のもとになった考え。

## 仕組み

1. x² を n で割った余りを、小さい素数だけに分ける
2. 分けられたものを集め、指数の偶奇を書く
3. 掛けると指数が全部偶数になる組を探す
4. x の積と平方根の差から、最大公約数で因数を取り出す

## 特性・トレードオフ

- **なぜ集めるか**: 素数の種類より多く集めれば、必ず偶数になる組がある
- **発展**: 余りの小さい数をふるいで一気に探すのが 2 次ふるい法

## 実装例

`dixon(1649,[2,5])` の結果は `17`(図と同じ入力)。

```python
import math

def gcd(a: int, b: int) -> int:
    return a if b == 0 else gcd(b, a % b)


def dixon(n: int, base: list[int]) -> int:
    xs: list[int] = []
    rest: list[int] = []
    odd: list[int] = []
    x = math.floor(math.sqrt(n))
    while True:
        x += 1
        r = x * x % n
        left = r
        bits = 0
        for i in range(len(base)):
            while left > 0 and left % base[i] == 0:
                left = left // base[i]
                bits ^= 1 << i
        if left != 1:
            continue
        for i in range(len(xs)):
            # 指数の偶奇が同じ 2 つを掛けると、全部偶数になる
            if odd[i] == bits:
                y = math.floor(math.sqrt(r * rest[i]) + 0.5)
                a = x * xs[i]
                g = gcd(abs(a - y), n)
                if g > 1 and g < n:
                    return g
        xs.append(x)
        rest.append(r)
        odd.append(bits)
    return 1
```

```typescript
function gcd(a: number, b: number): number {
  return b === 0 ? a : gcd(b, a % b);
}

function dixon(n: number, base: number[]): number {
  const xs: number[] = [];
  const rest: number[] = [];
  const odd: number[] = [];
  let x = Math.floor(Math.sqrt(n));
  while (true) {
    x++;
    const r = x * x % n;
    let left = r;
    let bits = 0;
    for (let i = 0; i < base.length; i++) {
      while (left > 0 && left % base[i] === 0) {
        left = Math.floor(left / base[i]);
        bits ^= 1 << i;
      }
    }
    if (left !== 1) {
      continue;
    }
    for (let i = 0; i < xs.length; i++) {
      // 指数の偶奇が同じ 2 つを掛けると、全部偶数になる
      if (odd[i] === bits) {
        const y = Math.round(Math.sqrt(r * rest[i]));
        const a = x * xs[i];
        const g = gcd(Math.abs(a - y), n);
        if (g > 1 && g < n) {
          return g;
        }
      }
    }
    xs.push(x);
    rest.push(r);
    odd.push(bits);
  }
  return 1;
}
```

```cpp
#include <cmath>
#include <vector>

int gcd(int a, int b) {
    return b == 0 ? a : gcd(b, a % b);
}

int dixon(int n, const std::vector<int>& base) {
    std::vector<int> xs;
    std::vector<int> rest;
    std::vector<int> odd;
    int x = (int)std::floor(std::sqrt(n));
    while (true) {
        x++;
        int r = x * x % n;
        int left = r;
        int bits = 0;
        for (int i = 0; i < (int)base.size(); i++) {
            while (left > 0 && left % base[i] == 0) {
                left = left / base[i];
                bits ^= 1 << i;
            }
        }
        if (left != 1) {
            continue;
        }
        for (int i = 0; i < (int)xs.size(); i++) {
            // 指数の偶奇が同じ 2 つを掛けると、全部偶数になる
            if (odd[i] == bits) {
                int y = (int)std::floor(std::sqrt(r * rest[i]) + 0.5);
                int a = x * xs[i];
                int g = gcd(std::abs(a - y), n);
                if (g > 1 && g < n) {
                    return g;
                }
            }
        }
        xs.push_back(x);
        rest.push_back(r);
        odd.push_back(bits);
    }
    return 1;
}
```

```rust
fn gcd(a: i32, b: i32) -> i32 {
    if b == 0 { a } else { gcd(b, a % b) }
}

fn dixon(n: i32, base: &[i32]) -> i32 {
    let mut xs: Vec<i32> = vec![];
    let mut rest: Vec<i32> = vec![];
    let mut odd: Vec<i32> = vec![];
    let mut x = (n as f64).sqrt().floor() as i32;
    loop {
        x += 1;
        let r = x * x % n;
        let mut left = r;
        let mut bits: i32 = 0;
        for i in 0..base.len() as i32 {
            while left > 0 && left % base[i as usize] == 0 {
                left = left / base[i as usize];
                bits ^= 1 << i;
            }
        }
        if left != 1 {
            continue;
        }
        for i in 0..xs.len() as i32 {
            // 指数の偶奇が同じ 2 つを掛けると、全部偶数になる
            if odd[i as usize] == bits {
                let y = (((r * rest[i as usize]) as f64).sqrt() + 0.5).floor() as i32;
                let a = x * xs[i as usize];
                let g = gcd((a - y).abs(), n);
                if g > 1 && g < n {
                    return g;
                }
            }
        }
        xs.push(x);
        rest.push(r);
        odd.push(bits);
    }
    1
}
```

```csharp
static int Gcd(int a, int b)
{
    return b == 0 ? a : Gcd(b, a % b);
}

static int Dixon(int n, List<int> @base)
{
    var xs = new List<int>();
    var rest = new List<int>();
    var odd = new List<int>();
    int x = (int)Math.Floor(Math.Sqrt(n));
    while (true)
    {
        x++;
        int r = x * x % n;
        int left = r;
        int bits = 0;
        for (int i = 0; i < @base.Count; i++)
        {
            while (left > 0 && left % @base[i] == 0)
            {
                left = left / @base[i];
                bits ^= 1 << i;
            }
        }
        if (left != 1)
        {
            continue;
        }
        for (int i = 0; i < xs.Count; i++)
        {
            // 指数の偶奇が同じ 2 つを掛けると、全部偶数になる
            if (odd[i] == bits)
            {
                int y = (int)Math.Floor(Math.Sqrt(r * rest[i]) + 0.5);
                int a = x * xs[i];
                int g = Gcd(Math.Abs(a - y), n);
                if (g > 1 && g < n)
                {
                    return g;
                }
            }
        }
        xs.Add(x);
        rest.Add(r);
        odd.Add(bits);
    }
    return 1;
}
```
