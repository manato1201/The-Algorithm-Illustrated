---
name: 階乗と逆元の表
category: 数論・暗号
subcategory: 高速演算
complexity: 前計算 O(n)、1 回 O(1)
summary: 階乗とその逆数の表を作っておき、組み合わせの数を掛け算 2 回で答える。
---

## 概要

組み合わせの数を何万回も聞かれるとき、毎回階乗を計算していては遅い。余りの世界では割り算を逆数の掛け算に直せるので、階乗の逆数も表にしておく。逆数は、最後の 1 つだけ求めれば、あとは後ろから掛けて作れる。

## 仕組み

1. 0! から n! までの余りを順に掛けて作る
2. n! の逆数を、べき乗で 1 回だけ求める
3. 後ろから i を掛けて、(i−1)! の逆数を作る
4. C(n, k) = n! × (k! の逆数) × ((n−k)! の逆数)

## 特性・トレードオフ

- **計算量**: 準備が O(n)、答えるのは O(1)
- **条件**: 割る数が素数で、n より大きいこと
- **コツ**: 逆数を n 回求めない

## 実装例

`binomialTable(8,101,3)` の結果は `56`(図と同じ入力)。

```python
def binomial_table(n: int, p: int, k: int) -> int:
    fact = [1] * (n + 1)
    inv = [1] * (n + 1)
    for i in range(1, n + 1):
        fact[i] = fact[i - 1] * i % p
    r = 1
    b = fact[n]
    e = p - 2
    while e > 0:
        if e % 2 == 1:
            r = r * b % p
        b = b * b % p
        e = e // 2
    inv[n] = r
    for i in range(n, 0, -1):
        inv[i - 1] = inv[i] * i % p
    out = fact[n] * inv[k] % p * inv[n - k] % p
    return out
```

```typescript
function binomialTable(n: number, p: number, k: number): number {
  const fact = Array<number>(n + 1).fill(1);
  const inv = Array<number>(n + 1).fill(1);
  for (let i = 1; i <= n; i++) {
    fact[i] = fact[i - 1] * i % p;
  }
  let r = 1;
  let b = fact[n];
  let e = p - 2;
  while (e > 0) {
    if (e % 2 === 1) {
      r = r * b % p;
    }
    b = b * b % p;
    e = Math.floor(e / 2);
  }
  inv[n] = r;
  for (let i = n; i > 0; i--) {
    inv[i - 1] = inv[i] * i % p;
  }
  const out = fact[n] * inv[k] % p * inv[n - k] % p;
  return out;
}
```

```cpp
#include <vector>

int binomialTable(int n, int p, int k) {
    std::vector<int> fact(n + 1, 1);
    std::vector<int> inv(n + 1, 1);
    for (int i = 1; i <= n; i++) {
        fact[i] = fact[i - 1] * i % p;
    }
    int r = 1;
    int b = fact[n];
    int e = p - 2;
    while (e > 0) {
        if (e % 2 == 1) {
            r = r * b % p;
        }
        b = b * b % p;
        e = e / 2;
    }
    inv[n] = r;
    for (int i = n; i > 0; i--) {
        inv[i - 1] = inv[i] * i % p;
    }
    int out = fact[n] * inv[k] % p * inv[n - k] % p;
    return out;
}
```

```rust
fn binomial_table(n: i32, p: i32, k: i32) -> i32 {
    let mut fact = vec![1; (n + 1) as usize];
    let mut inv = vec![1; (n + 1) as usize];
    for i in 1..=n {
        fact[i as usize] = fact[(i - 1) as usize] * i % p;
    }
    let mut r: i32 = 1;
    let mut b = fact[n as usize];
    let mut e = p - 2;
    while e > 0 {
        if e % 2 == 1 {
            r = r * b % p;
        }
        b = b * b % p;
        e = e / 2;
    }
    inv[n as usize] = r;
    for i in (1..=n).rev() {
        inv[(i - 1) as usize] = inv[i as usize] * i % p;
    }
    let out = fact[n as usize] * inv[k as usize] % p * inv[(n - k) as usize] % p;
    out
}
```

```csharp
static int BinomialTable(int n, int p, int k)
{
    List<int> fact = Enumerable.Repeat(1, n + 1).ToList();
    List<int> inv = Enumerable.Repeat(1, n + 1).ToList();
    for (int i = 1; i <= n; i++)
    {
        fact[i] = fact[i - 1] * i % p;
    }
    int r = 1;
    int b = fact[n];
    int e = p - 2;
    while (e > 0)
    {
        if (e % 2 == 1)
        {
            r = r * b % p;
        }
        b = b * b % p;
        e = e / 2;
    }
    inv[n] = r;
    for (int i = n; i > 0; i--)
    {
        inv[i - 1] = inv[i] * i % p;
    }
    int @out = fact[n] * inv[k] % p * inv[n - k] % p;
    return @out;
}
```
