---
name: ポーリヒ・ヘルマン法
category: 数論・暗号
subcategory: 合同算術・剰余系
complexity: O(Σ √q)
summary: 位数が小さい素数の積なら、離散対数を小さい問題に分けて解く。
---

## 概要

「g を何乗すると h になるか」は難しい問題で、鍵交換の安全さの根拠になっている。ところが位数が小さい素数の積だと、素数ごとの余りを別々に求めて合わせられる。だから鍵交換では、大きな素因数を持つ素数を選ばなければならない。

## 仕組み

1. 位数 p−1 を素因数 q に分ける
2. 両辺を (p−1)/q 乗し、位数 q の小さい世界で答えの余りを求める
3. 余りを中国剰余定理で合わせる

## 特性・トレードオフ

- **計算量**: 最も大きい素因数の平方根ほど
- **守り方**: p−1 が 2 × 大きな素数になる「安全素数」を使う

## 実装例

`pohligHellman(31,3,17)` の結果は `7`(図と同じ入力)。

```python
def pow_mod(a: int, e: int, p: int) -> int:
    r = 1
    for i in range(e):
        r = r * a % p
    return r


def pohlig_hellman(p: int, g: int, h: int) -> int:
    # p - 1 = 30 = 2 × 3 × 5 のように、違う素数の積の場合
    rest = p - 1
    x = 0
    step = 1
    q = 2
    while q <= rest:
        if rest % q != 0:
            q += 1
            continue
        rest = rest // q
        e = (p - 1) // q
        gq = pow_mod(g, e, p)
        hq = pow_mod(h, e, p)
        r = 0
        while pow_mod(gq, r, p) != hq:
            r += 1
        while x % q != r:
            x += step
        step *= q
        q += 1
    return x
```

```typescript
function powMod(a: number, e: number, p: number): number {
  let r = 1;
  for (let i = 0; i < e; i++) {
    r = r * a % p;
  }
  return r;
}

function pohligHellman(p: number, g: number, h: number): number {
  // p - 1 = 30 = 2 × 3 × 5 のように、違う素数の積の場合
  let rest = p - 1;
  let x = 0;
  let step = 1;
  for (let q = 2; q <= rest; q++) {
    if (rest % q !== 0) {
      continue;
    }
    rest = Math.floor(rest / q);
    const e = Math.floor((p - 1) / q);
    const gq = powMod(g, e, p);
    const hq = powMod(h, e, p);
    let r = 0;
    while (powMod(gq, r, p) !== hq) {
      r++;
    }
    while (x % q !== r) {
      x += step;
    }
    step *= q;
  }
  return x;
}
```

```cpp
int powMod(int a, int e, int p) {
    int r = 1;
    for (int i = 0; i < e; i++) {
        r = r * a % p;
    }
    return r;
}

int pohligHellman(int p, int g, int h) {
    // p - 1 = 30 = 2 × 3 × 5 のように、違う素数の積の場合
    int rest = p - 1;
    int x = 0;
    int step = 1;
    for (int q = 2; q <= rest; q++) {
        if (rest % q != 0) {
            continue;
        }
        rest = rest / q;
        int e = (p - 1) / q;
        int gq = powMod(g, e, p);
        int hq = powMod(h, e, p);
        int r = 0;
        while (powMod(gq, r, p) != hq) {
            r++;
        }
        while (x % q != r) {
            x += step;
        }
        step *= q;
    }
    return x;
}
```

```rust
fn pow_mod(a: i32, e: i32, p: i32) -> i32 {
    let mut r: i32 = 1;
    for i in 0..e {
        r = r * a % p;
    }
    r
}

fn pohlig_hellman(p: i32, g: i32, h: i32) -> i32 {
    // p - 1 = 30 = 2 × 3 × 5 のように、違う素数の積の場合
    let mut rest = p - 1;
    let mut x: i32 = 0;
    let mut step: i32 = 1;
    let mut q: i32 = 2;
    while q <= rest {
        if rest % q != 0 {
            q += 1;
            continue;
        }
        rest = rest / q;
        let e = (p - 1) / q;
        let gq = pow_mod(g, e, p);
        let hq = pow_mod(h, e, p);
        let mut r: i32 = 0;
        while pow_mod(gq, r, p) != hq {
            r += 1;
        }
        while x % q != r {
            x += step;
        }
        step *= q;
        q += 1;
    }
    x
}
```

```csharp
static int PowMod(int a, int e, int p)
{
    int r = 1;
    for (int i = 0; i < e; i++)
    {
        r = r * a % p;
    }
    return r;
}

static int PohligHellman(int p, int g, int h)
{
    // p - 1 = 30 = 2 × 3 × 5 のように、違う素数の積の場合
    int rest = p - 1;
    int x = 0;
    int step = 1;
    for (int q = 2; q <= rest; q++)
    {
        if (rest % q != 0)
        {
            continue;
        }
        rest = rest / q;
        int e = (p - 1) / q;
        int gq = PowMod(g, e, p);
        int hq = PowMod(h, e, p);
        int r = 0;
        while (PowMod(gq, r, p) != hq)
        {
            r++;
        }
        while (x % q != r)
        {
            x += step;
        }
        step *= q;
    }
    return x;
}
```
