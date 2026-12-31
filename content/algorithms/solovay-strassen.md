---
name: ソロベイ・シュトラッセン判定法
category: 数論・暗号
subcategory: 素数判定・素因数分解
complexity: O(k log³ n)
summary: オイラーの基準とヤコビ記号が食い違うかを調べる、確率的な素数判定。
---

## 概要

フェルマーの判定には、合成数なのに必ず通ってしまう数(カーマイケル数)がある。「a の (n−1)/2 乗」とヤコビ記号の両方を比べると、合成数なら底の半分以上で食い違う。1977 年、確率的な判定が実用になるきっかけになった。

## 仕組み

1. 底 a を選び、a の (n−1)/2 乗を n で割った余りを求める
2. ヤコビ記号 (a/n) を、相互法則で計算する
3. 2 つが違えば合成数。同じなら底を替えて繰り返す

## 特性・トレードオフ

- **間違える確率**: 1 回で 1/2 以下。20 回で約 100 万分の 1
- **いま**: 同じ手間でもっと確実なミラー・ラビン法が使われる
- **意義**: 後の公開鍵暗号で、大きな素数を探せるようになった

## 実装例

`solovayStrassen(561,[50,101,2,5,7])` の結果は `false`(図と同じ入力)。

```python
def power(a: int, e: int, n: int) -> int:
    r = 1
    b = a % n
    k = e
    while k > 0:
        if k % 2 == 1:
            r = r * b % n
        b = b * b % n
        k = k // 2
    return r


def jacobi(a: int, n: int) -> int:
    x = a % n
    m = n
    sign = 1
    while x != 0:
        while x % 2 == 0:
            x = x // 2
            if m % 8 == 3 or m % 8 == 5:
                sign = -sign
        x, m = m, x
        if x % 4 == 3 and m % 4 == 3:
            sign = -sign
        x %= m
    return sign if m == 1 else 0


def solovay_strassen(n: int, bases: list[int]) -> bool:
    for i in range(len(bases)):
        p = power(bases[i], (n - 1) // 2, n)
        j = jacobi(bases[i], n)
        same = j != 0 and j % n == p
        if not same:
            return False
    return True
```

```typescript
function power(a: number, e: number, n: number): number {
  let r = 1;
  let b = a % n;
  let k = e;
  while (k > 0) {
    if (k % 2 === 1) {
      r = r * b % n;
    }
    b = b * b % n;
    k = Math.floor(k / 2);
  }
  return r;
}

function jacobi(a: number, n: number): number {
  let x = a % n;
  let m = n;
  let sign = 1;
  while (x !== 0) {
    while (x % 2 === 0) {
      x = Math.floor(x / 2);
      if (m % 8 === 3 || m % 8 === 5) {
        sign = -sign;
      }
    }
    [x, m] = [m, x];
    if (x % 4 === 3 && m % 4 === 3) {
      sign = -sign;
    }
    x %= m;
  }
  return m === 1 ? sign : 0;
}

function solovayStrassen(n: number, bases: number[]): boolean {
  for (let i = 0; i < bases.length; i++) {
    const p = power(bases[i], Math.floor((n - 1) / 2), n);
    const j = jacobi(bases[i], n);
    const same = j !== 0 && ((j % n) + n) % n === p;
    if (!same) {
      return false;
    }
  }
  return true;
}
```

```cpp
#include <utility>
#include <vector>

int power(int a, int e, int n) {
    int r = 1;
    int b = a % n;
    int k = e;
    while (k > 0) {
        if (k % 2 == 1) {
            r = r * b % n;
        }
        b = b * b % n;
        k = k / 2;
    }
    return r;
}

int jacobi(int a, int n) {
    int x = a % n;
    int m = n;
    int sign = 1;
    while (x != 0) {
        while (x % 2 == 0) {
            x = x / 2;
            if (m % 8 == 3 || m % 8 == 5) {
                sign = -sign;
            }
        }
        std::swap(x, m);
        if (x % 4 == 3 && m % 4 == 3) {
            sign = -sign;
        }
        x %= m;
    }
    return m == 1 ? sign : 0;
}

bool solovayStrassen(int n, const std::vector<int>& bases) {
    for (int i = 0; i < (int)bases.size(); i++) {
        int p = power(bases[i], (n - 1) / 2, n);
        int j = jacobi(bases[i], n);
        bool same = j != 0 && (j % n + n) % n == p;
        if (!same) {
            return false;
        }
    }
    return true;
}
```

```rust
fn power(a: i32, e: i32, n: i32) -> i32 {
    let mut r: i32 = 1;
    let mut b = a % n;
    let mut k = e;
    while k > 0 {
        if k % 2 == 1 {
            r = r * b % n;
        }
        b = b * b % n;
        k = k / 2;
    }
    r
}

fn jacobi(a: i32, n: i32) -> i32 {
    let mut x = a % n;
    let mut m = n;
    let mut sign: i32 = 1;
    while x != 0 {
        while x % 2 == 0 {
            x = x / 2;
            if m % 8 == 3 || m % 8 == 5 {
                sign = -sign;
            }
        }
        std::mem::swap(&mut x, &mut m);
        if x % 4 == 3 && m % 4 == 3 {
            sign = -sign;
        }
        x %= m;
    }
    if m == 1 { sign } else { 0 }
}

fn solovay_strassen(n: i32, bases: &[i32]) -> bool {
    for i in 0..bases.len() as i32 {
        let p = power(bases[i as usize], (n - 1) / 2, n);
        let j = jacobi(bases[i as usize], n);
        let same = j != 0 && j.rem_euclid(n) == p;
        if !same {
            return false;
        }
    }
    true
}
```

```csharp
static int Power(int a, int e, int n)
{
    int r = 1;
    int b = a % n;
    int k = e;
    while (k > 0)
    {
        if (k % 2 == 1)
        {
            r = r * b % n;
        }
        b = b * b % n;
        k = k / 2;
    }
    return r;
}

static int Jacobi(int a, int n)
{
    int x = a % n;
    int m = n;
    int sign = 1;
    while (x != 0)
    {
        while (x % 2 == 0)
        {
            x = x / 2;
            if (m % 8 == 3 || m % 8 == 5)
            {
                sign = -sign;
            }
        }
        (x, m) = (m, x);
        if (x % 4 == 3 && m % 4 == 3)
        {
            sign = -sign;
        }
        x %= m;
    }
    return m == 1 ? sign : 0;
}

static bool SolovayStrassen(int n, List<int> bases)
{
    for (int i = 0; i < bases.Count; i++)
    {
        int p = Power(bases[i], (n - 1) / 2, n);
        int j = Jacobi(bases[i], n);
        bool same = j != 0 && (j % n + n) % n == p;
        if (!same)
        {
            return false;
        }
    }
    return true;
}
```
