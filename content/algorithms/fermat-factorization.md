---
name: フェルマーの因数分解
category: 数論・暗号
subcategory: 素数判定・素因数分解
complexity: O(2 つの因数の差による)
summary: n を 2 つの平方数の差として表し、積の形に分ける。
---

## 概要

奇数の合成数は、必ず a² − b² = (a + b)(a − b) と書ける。√n から a を 1 ずつ増やし、a² − n が平方数になるのを待つだけ。2 つの因数が近いほど早く見つかるので、RSA の素数を近い値に選んではいけない理由になっている。

## 仕組み

1. √n を切り上げた数を a とする
2. a² − n が平方数かを調べる
3. 平方数なら b を求め、(a − b)(a + b) が答え。違えば a を 1 増やす

## 特性・トレードオフ

- **得意**: 2 つの因数が近い数。試し割りがいちばん苦手な場合
- **苦手**: 因数の大きさが離れている数
- **発展**: 2 次ふるい法は、この考えを「平方数の組を作る」形に広げたもの

## 実装例

`fermatFactor(5959)` の結果は `[59,101]`(図と同じ入力)。

```python
import math

def fermat_factor(n: int) -> list[int]:
    a = math.floor(math.sqrt(n))
    if a * a < n:
        a += 1
    while True:
        d = a * a - n
        b = math.floor(math.sqrt(d) + 0.5)
        if b * b == d:
            return [a - b, a + b]
        a += 1
    return [1, n]
```

```typescript
function fermatFactor(n: number): number[] {
  let a = Math.floor(Math.sqrt(n));
  if (a * a < n) {
    a++;
  }
  while (true) {
    const d = a * a - n;
    const b = Math.round(Math.sqrt(d));
    if (b * b === d) {
      return [a - b, a + b];
    }
    a++;
  }
  return [1, n];
}
```

```cpp
#include <cmath>
#include <vector>

std::vector<int> fermatFactor(int n) {
    int a = (int)std::floor(std::sqrt(n));
    if (a * a < n) {
        a++;
    }
    while (true) {
        int d = a * a - n;
        int b = (int)std::floor(std::sqrt(d) + 0.5);
        if (b * b == d) {
            return std::vector<int>{a - b, a + b};
        }
        a++;
    }
    return std::vector<int>{1, n};
}
```

```rust
fn fermat_factor(n: i32) -> Vec<i32> {
    let mut a = (n as f64).sqrt().floor() as i32;
    if a * a < n {
        a += 1;
    }
    loop {
        let d = a * a - n;
        let b = ((d as f64).sqrt() + 0.5).floor() as i32;
        if b * b == d {
            return vec![a - b, a + b];
        }
        a += 1;
    }
    vec![1, n]
}
```

```csharp
static List<int> FermatFactor(int n)
{
    int a = (int)Math.Floor(Math.Sqrt(n));
    if (a * a < n)
    {
        a++;
    }
    while (true)
    {
        int d = a * a - n;
        int b = (int)Math.Floor(Math.Sqrt(d) + 0.5);
        if (b * b == d)
        {
            return new List<int> { a - b, a + b };
        }
        a++;
    }
    return new List<int> { 1, n };
}
```
