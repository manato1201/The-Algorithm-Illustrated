---
name: 連分数展開
category: 数論・暗号
subcategory: 合同算術・剰余系
complexity: O(log 分母)
summary: 分数を「整数 + 1/(整数 + 1/(…))」の形に開き、よい近似の分数を作る。
---

## 概要

415/93 のような半端な分数を、少ない桁で言い表したい。ユークリッドの互除法の商を並べると連分数になり、途中で切った分数は、同じ大きさの分母の中で最も近い近似になる。円周率の 22/7 や 355/113 もこうして出る。

## 仕組み

1. 整数の部分を取り出し、残りをひっくり返す
2. 割り切れるまで続ける(互除法の商の列と同じ)
3. 係数を前から使い、途中の分数を作る

## 特性・トレードオフ

- **近さ**: 途中の分数 p/q の誤差は 1/q² より小さい
- **使いどころ**: 歯車の比、暦のうるう年、RSA への攻撃(ウィーナーの攻撃)

## 実装例

`continuedFraction(415,93)` の結果は `[4,2,6,7]`(図と同じ入力)。

```python
def continued_fraction(p: int, q: int) -> list[int]:
    out: list[int] = []
    a = p
    b = q
    h0 = 0
    h1 = 1
    k0 = 1
    k1 = 0
    while b != 0:
        c = a // b
        r = a - c * b
        out.append(c)
        h = c * h1 + h0
        k = c * k1 + k0
        h0 = h1
        h1 = h
        k0 = k1
        k1 = k
        a = b
        b = r
    return out
```

```typescript
function continuedFraction(p: number, q: number): number[] {
  const out: number[] = [];
  let a = p;
  let b = q;
  let h0 = 0;
  let h1 = 1;
  let k0 = 1;
  let k1 = 0;
  while (b !== 0) {
    const c = Math.floor(a / b);
    const r = a - c * b;
    out.push(c);
    const h = c * h1 + h0;
    const k = c * k1 + k0;
    h0 = h1;
    h1 = h;
    k0 = k1;
    k1 = k;
    a = b;
    b = r;
  }
  return out;
}
```

```cpp
#include <vector>

std::vector<int> continuedFraction(int p, int q) {
    std::vector<int> out;
    int a = p;
    int b = q;
    int h0 = 0;
    int h1 = 1;
    int k0 = 1;
    int k1 = 0;
    while (b != 0) {
        int c = a / b;
        int r = a - c * b;
        out.push_back(c);
        int h = c * h1 + h0;
        int k = c * k1 + k0;
        h0 = h1;
        h1 = h;
        k0 = k1;
        k1 = k;
        a = b;
        b = r;
    }
    return out;
}
```

```rust
fn continued_fraction(p: i32, q: i32) -> Vec<i32> {
    let mut out: Vec<i32> = vec![];
    let mut a = p;
    let mut b = q;
    let mut h0: i32 = 0;
    let mut h1: i32 = 1;
    let mut k0: i32 = 1;
    let mut k1: i32 = 0;
    while b != 0 {
        let c = a / b;
        let r = a - c * b;
        out.push(c);
        let h = c * h1 + h0;
        let k = c * k1 + k0;
        h0 = h1;
        h1 = h;
        k0 = k1;
        k1 = k;
        a = b;
        b = r;
    }
    out
}
```

```csharp
static List<int> ContinuedFraction(int p, int q)
{
    var @out = new List<int>();
    int a = p;
    int b = q;
    int h0 = 0;
    int h1 = 1;
    int k0 = 1;
    int k1 = 0;
    while (b != 0)
    {
        int c = a / b;
        int r = a - c * b;
        @out.Add(c);
        int h = c * h1 + h0;
        int k = c * k1 + k0;
        h0 = h1;
        h1 = h;
        k0 = k1;
        k1 = k;
        a = b;
        b = r;
    }
    return @out;
}
```
