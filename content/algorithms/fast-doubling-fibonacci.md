---
name: フィボナッチ数の倍加法
category: 数論・暗号
subcategory: 高速演算
complexity: O(log n)
summary: n 番目のフィボナッチ数を、番号を倍にする式で一気に求める。
---

## 概要

1 つずつ足すと n 回かかる。「2k 番目」と「2k+1 番目」を、k 番目と k+1 番目から作る式があるので、n の 2 進数の桁の数だけで済む。行列のべき乗でも同じ速さになるが、無駄な掛け算が少ない。

## 仕組み

1. n を 2 進数で上の桁から読む
2. 毎回、番号を倍にする: F(2k) = F(k)(2F(k+1) − F(k))、F(2k+1) = F(k)² + F(k+1)²
3. 桁が 1 なら、番号を 1 つ進める

## 特性・トレードオフ

- **計算量**: 掛け算は桁の数の 3 倍ほど
- **もとの式**: 行列 [[1,1],[1,0]] のべき乗を整理したもの

## 実装例

`fibonacci(50)` の結果は `12586269025`(図と同じ入力)。

```python
def fibonacci(n: int) -> int:
    bits: list[int] = []
    k = n
    while k > 0:
        bits.append(k % 2)
        k = k // 2
    bits.reverse()
    a = 0
    b = 1
    at = 0
    for i in range(len(bits)):
        even = a * (2 * b - a)
        odd = a * a + b * b
        at = 2 * at + bits[i]
        if bits[i] == 1:
            a = odd
            b = even + odd
        else:
            a = even
            b = odd
    return a
```

```typescript
function fibonacci(n: number): number {
  const bits: number[] = [];
  let k = n;
  while (k > 0) {
    bits.push(k % 2);
    k = Math.floor(k / 2);
  }
  bits.reverse();
  let a = 0;
  let b = 1;
  let at = 0;
  for (let i = 0; i < bits.length; i++) {
    const even = a * (2 * b - a);
    const odd = a * a + b * b;
    at = 2 * at + bits[i];
    if (bits[i] === 1) {
      a = odd;
      b = even + odd;
    } else {
      a = even;
      b = odd;
    }
  }
  return a;
}
```

```cpp
#include <algorithm>
#include <vector>

long long fibonacci(long long n) {
    std::vector<long long> bits;
    long long k = n;
    while (k > 0) {
        bits.push_back(k % 2);
        k = k / 2;
    }
    std::reverse(bits.begin(), bits.end());
    long long a = 0;
    long long b = 1;
    long long at = 0;
    for (long long i = 0; i < (long long)bits.size(); i++) {
        long long even = a * (2 * b - a);
        long long odd = a * a + b * b;
        at = 2 * at + bits[i];
        if (bits[i] == 1) {
            a = odd;
            b = even + odd;
        } else {
            a = even;
            b = odd;
        }
    }
    return a;
}
```

```rust
fn fibonacci(n: i64) -> i64 {
    let mut bits: Vec<i64> = vec![];
    let mut k = n;
    while k > 0 {
        bits.push(k % 2);
        k = k / 2;
    }
    bits.reverse();
    let mut a: i64 = 0;
    let mut b: i64 = 1;
    let mut at: i64 = 0;
    for i in 0..bits.len() as i64 {
        let even = a * (2 * b - a);
        let odd = a * a + b * b;
        at = 2 * at + bits[i as usize];
        if bits[i as usize] == 1 {
            a = odd;
            b = even + odd;
        } else {
            a = even;
            b = odd;
        }
    }
    a
}
```

```csharp
static long Fibonacci(long n)
{
    var bits = new List<long>();
    long k = n;
    while (k > 0)
    {
        bits.Add(k % 2);
        k = k / 2;
    }
    bits.Reverse();
    long a = 0;
    long b = 1;
    long at = 0;
    for (long i = 0; i < bits.Count; i++)
    {
        long even = a * (2 * b - a);
        long odd = a * a + b * b;
        at = 2 * at + bits[(int)i];
        if (bits[(int)i] == 1)
        {
            a = odd;
            b = even + odd;
        }
        else
        {
            a = even;
            b = odd;
        }
    }
    return a;
}
```
