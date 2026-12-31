---
name: ヤコビ記号
category: 数論・暗号
subcategory: 合同算術・剰余系
complexity: O(log n)
summary: 素因数分解をせずに、ルジャンドル記号を奇数全体へ広げた値を計算する。
---

## 概要

ルジャンドル記号の計算には「法が素数」という条件がいる。ガウスの相互法則を使うと、上下をひっくり返しながら互除法と同じ速さで計算でき、しかも分母を素因数に分ける必要がない。

## 仕組み

1. 上の数から 2 を取り出す。分母を 8 で割った余りが 3 か 5 なら符号を反転する
2. 上下を入れ替える。両方が 4 で割って 3 余るなら符号を反転する
3. 上を下で割った余りに置きかえ、上が 0 になるまで続ける

## 特性・トレードオフ

- **計算量**: ユークリッドの互除法と同じ
- **注意**: 1 でも平方剰余とは限らない(分母が合成数のとき)。−1 なら必ず非剰余
- **使いどころ**: ソロベイ・シュトラッセン判定法、リュカ擬素数判定

## 実装例

`jacobiSymbol(1001,9907)` の結果は `-1`(図と同じ入力)。

```python
def jacobi_symbol(a: int, n: int) -> int:
    x = a % n
    m = n
    sign = 1
    while x != 0:
        twos = 0
        while x % 2 == 0:
            x = x // 2
            twos += 1
            if m % 8 == 3 or m % 8 == 5:
                sign = -sign
        x, m = m, x
        turn = x % 4 == 3 and m % 4 == 3
        if turn:
            sign = -sign
        x %= m
    return sign if m == 1 else 0
```

```typescript
function jacobiSymbol(a: number, n: number): number {
  let x = a % n;
  let m = n;
  let sign = 1;
  while (x !== 0) {
    let twos = 0;
    while (x % 2 === 0) {
      x = Math.floor(x / 2);
      twos++;
      if (m % 8 === 3 || m % 8 === 5) {
        sign = -sign;
      }
    }
    [x, m] = [m, x];
    const turn = x % 4 === 3 && m % 4 === 3;
    if (turn) {
      sign = -sign;
    }
    x %= m;
  }
  return m === 1 ? sign : 0;
}
```

```cpp
#include <utility>

int jacobiSymbol(int a, int n) {
    int x = a % n;
    int m = n;
    int sign = 1;
    while (x != 0) {
        int twos = 0;
        while (x % 2 == 0) {
            x = x / 2;
            twos++;
            if (m % 8 == 3 || m % 8 == 5) {
                sign = -sign;
            }
        }
        std::swap(x, m);
        bool turn = x % 4 == 3 && m % 4 == 3;
        if (turn) {
            sign = -sign;
        }
        x %= m;
    }
    return m == 1 ? sign : 0;
}
```

```rust
fn jacobi_symbol(a: i32, n: i32) -> i32 {
    let mut x = a % n;
    let mut m = n;
    let mut sign: i32 = 1;
    while x != 0 {
        let mut twos: i32 = 0;
        while x % 2 == 0 {
            x = x / 2;
            twos += 1;
            if m % 8 == 3 || m % 8 == 5 {
                sign = -sign;
            }
        }
        std::mem::swap(&mut x, &mut m);
        let turn = x % 4 == 3 && m % 4 == 3;
        if turn {
            sign = -sign;
        }
        x %= m;
    }
    if m == 1 { sign } else { 0 }
}
```

```csharp
static int JacobiSymbol(int a, int n)
{
    int x = a % n;
    int m = n;
    int sign = 1;
    while (x != 0)
    {
        int twos = 0;
        while (x % 2 == 0)
        {
            x = x / 2;
            twos++;
            if (m % 8 == 3 || m % 8 == 5)
            {
                sign = -sign;
            }
        }
        (x, m) = (m, x);
        bool turn = x % 4 == 3 && m % 4 == 3;
        if (turn)
        {
            sign = -sign;
        }
        x %= m;
    }
    return m == 1 ? sign : 0;
}
```
