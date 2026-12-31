---
name: シュノア署名
category: 数論・暗号
subcategory: 暗号・鍵交換
complexity: O(log q)
summary: 秘密の数を見せずに、それを知っていることを文と結び付けて示す電子署名。
---

## 概要

「秘密を知っている」と示したいが、秘密は見せたくない。乱数で覆い隠した式を相手の問いに合わせて返せば、答えが合うかだけを確かめられる。問いを文のハッシュ値にすると署名になる。短くて、足し合わせられるのが特長。

## 仕組み

1. 秘密 x に対し、公開の値 y = gˣ を配っておく
2. 使い捨ての乱数 k で R = gᵏ を作る
3. 文と R のハッシュ値 e を求め、s = k + ex を計算する
4. 確かめる側は gˢ と R·yᵉ が等しいかを見る

## 特性・トレードオフ

- **安全さ**: 離散対数が難しいことによる
- **注意**: k を 2 回使うと、秘密が計算できてしまう
- **足し合わせ**: 何人分もの署名を 1 つにまとめられる

## 実装例

`schnorr(23,11,4,7,5,9)` の結果は `true`(図と同じ入力)。

```python
def pow_mod(a: int, e: int, p: int) -> int:
    r = 1
    for i in range(e):
        r = r * a % p
    return r


def schnorr(p: int, q: int, g: int, secret: int, k: int, message: int) -> bool:
    y = pow_mod(g, secret, p)
    r = pow_mod(g, k, p)
    e = (message * 5 + r) % q
    s = (k + e * secret) % q
    left = pow_mod(g, s, p)
    right = r * pow_mod(y, e, p) % p
    return left == right
```

```typescript
function powMod(a: number, e: number, p: number): number {
  let r = 1;
  for (let i = 0; i < e; i++) {
    r = r * a % p;
  }
  return r;
}

function schnorr(p: number, q: number, g: number, secret: number, k: number, message: number): boolean {
  const y = powMod(g, secret, p);
  const r = powMod(g, k, p);
  const e = (message * 5 + r) % q;
  const s = (k + e * secret) % q;
  const left = powMod(g, s, p);
  const right = r * powMod(y, e, p) % p;
  return left === right;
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

bool schnorr(int p, int q, int g, int secret, int k, int message) {
    int y = powMod(g, secret, p);
    int r = powMod(g, k, p);
    int e = (message * 5 + r) % q;
    int s = (k + e * secret) % q;
    int left = powMod(g, s, p);
    int right = r * powMod(y, e, p) % p;
    return left == right;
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

fn schnorr(p: i32, q: i32, g: i32, secret: i32, k: i32, message: i32) -> bool {
    let y = pow_mod(g, secret, p);
    let r = pow_mod(g, k, p);
    let e = (message * 5 + r) % q;
    let s = (k + e * secret) % q;
    let left = pow_mod(g, s, p);
    let right = r * pow_mod(y, e, p) % p;
    left == right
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

static bool Schnorr(int p, int q, int g, int secret, int k, int message)
{
    int y = PowMod(g, secret, p);
    int r = PowMod(g, k, p);
    int e = (message * 5 + r) % q;
    int s = (k + e * secret) % q;
    int left = PowMod(g, s, p);
    int right = r * PowMod(y, e, p) % p;
    return left == right;
}
```
