---
name: "1 次合同式"
category: 数論・暗号
subcategory: 合同算術・剰余系
complexity: O(log m)
summary: ax を m で割った余りが b になる x を、拡張ユークリッドの互除法で求める。
---

## 概要

「7 日ごとに回ってくる当番が、水曜に当たるのは何回目か」。割り算はできないが、a の逆数にあたる数があれば掛け算で解ける。a と m に共通の約数があるときは、先に割っておく。

## 仕組み

1. a と m の最大公約数 g を求める。b が g で割れなければ解はない
2. 全体を g で割る
3. a の逆数を求めて b に掛ける
4. m/g ずつずらした g 個が、すべての解

## 特性・トレードオフ

- **解の数**: g 個、または 0 個
- **逆数**: 拡張ユークリッドの互除法で O(log m)
- **組み合わせ**: 式が何本もあれば、中国剰余定理でまとめる

## 実装例

`linearCongruence(14,30,100)` の結果は `[45,95]`(図と同じ入力)。

```python
def linear_congruence(a: int, b: int, m: int) -> list[int]:
    r0 = a
    r1 = m
    x0 = 1
    x1 = 0
    while r1 != 0:
        q = r0 // r1
        r = r0 - q * r1
        x = x0 - q * x1
        r0 = r1
        r1 = r
        x0 = x1
        x1 = x
    out: list[int] = []
    if b % r0 != 0:
        return out
    step = m // r0
    first = x0 * (b // r0) % step
    for i in range(r0):
        out.append(first + i * step)
    return out
```

```typescript
function linearCongruence(a: number, b: number, m: number): number[] {
  let r0 = a;
  let r1 = m;
  let x0 = 1;
  let x1 = 0;
  while (r1 !== 0) {
    const q = Math.floor(r0 / r1);
    const r = r0 - q * r1;
    const x = x0 - q * x1;
    r0 = r1;
    r1 = r;
    x0 = x1;
    x1 = x;
  }
  const out: number[] = [];
  if (b % r0 !== 0) {
    return out;
  }
  const step = Math.floor(m / r0);
  const first = ((x0 * Math.floor(b / r0) % step) + step) % step;
  for (let i = 0; i < r0; i++) {
    out.push(first + i * step);
  }
  return out;
}
```

```cpp
#include <vector>

std::vector<int> linearCongruence(int a, int b, int m) {
    int r0 = a;
    int r1 = m;
    int x0 = 1;
    int x1 = 0;
    while (r1 != 0) {
        int q = r0 / r1;
        int r = r0 - q * r1;
        int x = x0 - q * x1;
        r0 = r1;
        r1 = r;
        x0 = x1;
        x1 = x;
    }
    std::vector<int> out;
    if (b % r0 != 0) {
        return out;
    }
    int step = m / r0;
    int first = (x0 * (b / r0) % step + step) % step;
    for (int i = 0; i < r0; i++) {
        out.push_back(first + i * step);
    }
    return out;
}
```

```rust
fn linear_congruence(a: i32, b: i32, m: i32) -> Vec<i32> {
    let mut r0 = a;
    let mut r1 = m;
    let mut x0: i32 = 1;
    let mut x1: i32 = 0;
    while r1 != 0 {
        let q = r0 / r1;
        let r = r0 - q * r1;
        let x = x0 - q * x1;
        r0 = r1;
        r1 = r;
        x0 = x1;
        x1 = x;
    }
    let mut out: Vec<i32> = vec![];
    if b % r0 != 0 {
        return out;
    }
    let step = m / r0;
    let first = (x0 * (b / r0)).rem_euclid(step);
    for i in 0..r0 {
        out.push(first + i * step);
    }
    out
}
```

```csharp
static List<int> LinearCongruence(int a, int b, int m)
{
    int r0 = a;
    int r1 = m;
    int x0 = 1;
    int x1 = 0;
    while (r1 != 0)
    {
        int q = r0 / r1;
        int r = r0 - q * r1;
        int x = x0 - q * x1;
        r0 = r1;
        r1 = r;
        x0 = x1;
        x1 = x;
    }
    var @out = new List<int>();
    if (b % r0 != 0)
    {
        return @out;
    }
    int step = m / r0;
    int first = (x0 * (b / r0) % step + step) % step;
    for (int i = 0; i < r0; i++)
    {
        @out.Add(first + i * step);
    }
    return @out;
}
```
