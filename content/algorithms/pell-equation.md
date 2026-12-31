---
name: ペル方程式
category: 数論・暗号
subcategory: 合同算術・剰余系
complexity: O(連分数の周期)
summary: x² − Dy² = 1 の整数の解を、√D の連分数から求める。
---

## 概要

式は簡単なのに、D = 61 の最小の解は x が 17 億を超える。しらみつぶしでは見つからない。√D を連分数に開くと、途中の分数の中に必ず解が現れる。7 世紀のインドで、すでに解き方が知られていた。

## 仕組み

1. √D を連分数に開き、係数を 1 つずつ求める
2. 係数から分数 x/y を順に作る
3. x² − Dy² が 1 になったら終わり

## 特性・トレードオフ

- **続きの解**: 最小の解から、掛け算でいくらでも作れる
- **条件**: D が平方数でないこと
- **おまけ**: 途中の x/y は √D のとてもよい近似になる

## 実装例

`pell(13)` の結果は `[649,180]`(図と同じ入力)。

```python
import math

def pell(D: int) -> list[int]:
    root = math.floor(math.sqrt(D))
    m = 0
    d = 1
    a = root
    x0 = 1
    x1 = root
    y0 = 0
    y1 = 1
    while True:
        v = x1 * x1 - D * y1 * y1
        if v == 1:
            return [x1, y1]
        m = d * a - m
        d = (D - m * m) // d
        a = (root + m) // d
        x = a * x1 + x0
        y = a * y1 + y0
        x0 = x1
        x1 = x
        y0 = y1
        y1 = y
    return [0, 0]
```

```typescript
function pell(D: number): number[] {
  const root = Math.floor(Math.sqrt(D));
  let m = 0;
  let d = 1;
  let a = root;
  let x0 = 1;
  let x1 = root;
  let y0 = 0;
  let y1 = 1;
  while (true) {
    const v = x1 * x1 - D * y1 * y1;
    if (v === 1) {
      return [x1, y1];
    }
    m = d * a - m;
    d = Math.floor((D - m * m) / d);
    a = Math.floor((root + m) / d);
    const x = a * x1 + x0;
    const y = a * y1 + y0;
    x0 = x1;
    x1 = x;
    y0 = y1;
    y1 = y;
  }
  return [0, 0];
}
```

```cpp
#include <cmath>
#include <vector>

std::vector<long long> pell(long long D) {
    long long root = (long long)std::floor(std::sqrt(D));
    long long m = 0;
    long long d = 1;
    long long a = root;
    long long x0 = 1;
    long long x1 = root;
    long long y0_ = 0;
    long long y1_ = 1;
    while (true) {
        long long v = x1 * x1 - D * y1_ * y1_;
        if (v == 1) {
            return std::vector<long long>{x1, y1_};
        }
        m = d * a - m;
        d = (D - m * m) / d;
        a = (root + m) / d;
        long long x = a * x1 + x0;
        long long y = a * y1_ + y0_;
        x0 = x1;
        x1 = x;
        y0_ = y1_;
        y1_ = y;
    }
    return std::vector<long long>{0, 0};
}
```

```rust
fn pell(D: i64) -> Vec<i64> {
    let root = (D as f64).sqrt().floor() as i64;
    let mut m: i64 = 0;
    let mut d: i64 = 1;
    let mut a = root;
    let mut x0: i64 = 1;
    let mut x1 = root;
    let mut y0: i64 = 0;
    let mut y1: i64 = 1;
    loop {
        let v = x1 * x1 - D * y1 * y1;
        if v == 1 {
            return vec![x1, y1];
        }
        m = d * a - m;
        d = (D - m * m) / d;
        a = (root + m) / d;
        let x = a * x1 + x0;
        let y = a * y1 + y0;
        x0 = x1;
        x1 = x;
        y0 = y1;
        y1 = y;
    }
    vec![0, 0]
}
```

```csharp
static List<long> Pell(long D)
{
    long root = (long)Math.Floor(Math.Sqrt(D));
    long m = 0;
    long d = 1;
    long a = root;
    long x0 = 1;
    long x1 = root;
    long y0 = 0;
    long y1 = 1;
    while (true)
    {
        long v = x1 * x1 - D * y1 * y1;
        if (v == 1)
        {
            return new List<long> { x1, y1 };
        }
        m = d * a - m;
        d = (D - m * m) / d;
        a = (root + m) / d;
        long x = a * x1 + x0;
        long y = a * y1 + y0;
        x0 = x1;
        x1 = x;
        y0 = y1;
        y1 = y;
    }
    return new List<long> { 0, 0 };
}
```
