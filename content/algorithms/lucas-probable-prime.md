---
name: リュカ擬素数判定
category: 数論・暗号
subcategory: 素数判定・素因数分解
complexity: O(log n)
summary: リュカ数列を n で割った余りで計算し、決まった番目が 0 になるかで素数らしさを調べる。
---

## 概要

フェルマー系の判定とは違う種類の数列を使うので、間違える数が重ならない。底 2 のミラー・ラビン法と組み合わせた BPSW 判定では、間違えた例が 1 つも見つかっておらず、多くの数学ソフトの標準になっている。

## 仕組み

1. ヤコビ記号が −1 になる D を 5, −7, 9, … の順に探す
2. P = 1、Q = (1 − D) / 4 として数列 U, V を決める
3. 番号を倍にする式で、U の n+1 番目を計算する
4. 0 なら素数らしい、違えば合成数

## 特性・トレードオフ

- **番号を倍にする式**: U₂ₖ = UₖVₖ、V₂ₖ = Vₖ² − 2Qᵏ
- **フィボナッチとの関係**: P = 1、Q = −1 のときの U がフィボナッチ数

## 実装例

`lucasTest(43)` の結果は `true`(図と同じ入力)。

```python
def kronecker(a: int, n: int) -> int:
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


def lucas_test(n: int) -> bool:
    d = 5
    while kronecker(d, n) != -1:
        d = -(d + 2) if d > 0 else -d + 2
    q = (1 - d) // 4
    bits: list[int] = []
    k = n + 1
    while k > 0:
        bits.append(k % 2)
        k = k // 2
    bits.reverse()
    u = 1
    v = 1
    qk = q % n
    at = 1
    half = (n + 1) // 2
    for i in range(1, len(bits)):
        u = u * v % n
        v = (v * v - 2 * qk) % n
        qk = qk * qk % n
        at *= 2
        if bits[i] == 1:
            nu = (u + v) * half % n
            nv = (d * u + v) * half % n
            u = nu
            v = nv
            qk = qk * q % n
            at += 1
    return u == 0
```

```typescript
function kronecker(a: number, n: number): number {
  let x = ((a % n) + n) % n;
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

function lucasTest(n: number): boolean {
  let d = 5;
  while (kronecker(d, n) !== -1) {
    d = d > 0 ? -(d + 2) : -d + 2;
  }
  const q = Math.floor((1 - d) / 4);
  const bits: number[] = [];
  let k = n + 1;
  while (k > 0) {
    bits.push(k % 2);
    k = Math.floor(k / 2);
  }
  bits.reverse();
  let u = 1;
  let v = 1;
  let qk = ((q % n) + n) % n;
  let at = 1;
  const half = Math.floor((n + 1) / 2);
  for (let i = 1; i < bits.length; i++) {
    u = u * v % n;
    v = (((v * v - 2 * qk) % n) + n) % n;
    qk = qk * qk % n;
    at *= 2;
    if (bits[i] === 1) {
      const nu = (((u + v) * half % n) + n) % n;
      const nv = (((d * u + v) * half % n) + n) % n;
      u = nu;
      v = nv;
      qk = ((qk * q % n) + n) % n;
      at++;
    }
  }
  return u === 0;
}
```

```cpp
#include <algorithm>
#include <utility>
#include <vector>

int kronecker(int a, int n) {
    int x = (a % n + n) % n;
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

bool lucasTest(int n) {
    int d = 5;
    while (kronecker(d, n) != -1) {
        d = d > 0 ? -(d + 2) : -d + 2;
    }
    int q = (1 - d) / 4;
    std::vector<int> bits;
    int k = n + 1;
    while (k > 0) {
        bits.push_back(k % 2);
        k = k / 2;
    }
    std::reverse(bits.begin(), bits.end());
    int u = 1;
    int v = 1;
    int qk = (q % n + n) % n;
    int at = 1;
    int half = (n + 1) / 2;
    for (int i = 1; i < (int)bits.size(); i++) {
        u = u * v % n;
        v = ((v * v - 2 * qk) % n + n) % n;
        qk = qk * qk % n;
        at *= 2;
        if (bits[i] == 1) {
            int nu = ((u + v) * half % n + n) % n;
            int nv = ((d * u + v) * half % n + n) % n;
            u = nu;
            v = nv;
            qk = (qk * q % n + n) % n;
            at++;
        }
    }
    return u == 0;
}
```

```rust
fn kronecker(a: i32, n: i32) -> i32 {
    let mut x = a.rem_euclid(n);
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

fn lucas_test(n: i32) -> bool {
    let mut d: i32 = 5;
    while kronecker(d, n) != -1 {
        d = if d > 0 { -(d + 2) } else { -d + 2 };
    }
    let q = (1 - d) / 4;
    let mut bits: Vec<i32> = vec![];
    let mut k = n + 1;
    while k > 0 {
        bits.push(k % 2);
        k = k / 2;
    }
    bits.reverse();
    let mut u: i32 = 1;
    let mut v: i32 = 1;
    let mut qk = q.rem_euclid(n);
    let mut at: i32 = 1;
    let half = (n + 1) / 2;
    for i in 1..bits.len() as i32 {
        u = u * v % n;
        v = (v * v - 2 * qk).rem_euclid(n);
        qk = qk * qk % n;
        at *= 2;
        if bits[i as usize] == 1 {
            let nu = ((u + v) * half).rem_euclid(n);
            let nv = ((d * u + v) * half).rem_euclid(n);
            u = nu;
            v = nv;
            qk = (qk * q).rem_euclid(n);
            at += 1;
        }
    }
    u == 0
}
```

```csharp
static int Kronecker(int a, int n)
{
    int x = (a % n + n) % n;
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

static bool LucasTest(int n)
{
    int d = 5;
    while (Kronecker(d, n) != -1)
    {
        d = d > 0 ? -(d + 2) : -d + 2;
    }
    int q = (1 - d) / 4;
    var bits = new List<int>();
    int k = n + 1;
    while (k > 0)
    {
        bits.Add(k % 2);
        k = k / 2;
    }
    bits.Reverse();
    int u = 1;
    int v = 1;
    int qk = (q % n + n) % n;
    int at = 1;
    int half = (n + 1) / 2;
    for (int i = 1; i < bits.Count; i++)
    {
        u = u * v % n;
        v = ((v * v - 2 * qk) % n + n) % n;
        qk = qk * qk % n;
        at *= 2;
        if (bits[i] == 1)
        {
            int nu = ((u + v) * half % n + n) % n;
            int nv = ((d * u + v) * half % n + n) % n;
            u = nu;
            v = nv;
            qk = (qk * q % n + n) % n;
            at++;
        }
    }
    return u == 0;
}
```
