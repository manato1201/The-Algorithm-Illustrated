---
name: 商でまとめる(平方分割の数え上げ)
category: ゲーム/競技プログラミング
subcategory: 競技プログラミング典型
complexity: O(√n)
summary: n ÷ i の商が同じになる i をまとめて数え、n までの和を √n ほどの回数で求める。
---

## 概要

約数の個数を 1 から n まで足すと、Σ ⌊n ÷ i⌋ になる。n が 1 兆だと 1 つずつは無理だが、商の種類は 2√n 個しかない。同じ商が続く範囲の右端は「n ÷ 商」で一瞬で分かる。1849 年のディリクレの計算にさかのぼる、整数の和の基本の手。

## 仕組み

1. いまの i で、商 q = n ÷ i を求める
2. 同じ商が続く右端は、n ÷ q
3. 商 × 個数をまとめて足し、右端の次へ飛ぶ

## 特性・トレードオフ

- **計算量**: 商の種類だけなので O(√n)
- **応用**: 約数の和、最大公約数の数え上げ

## 実装例

`sumOfQuotients(30)` の結果は `111`(図と同じ入力)。

```python
def sum_of_quotients(n: int) -> int:
    i = 1
    out = 0
    while i <= n:
        q = n // i
        end = n // q
        out += q * (end - i + 1)
        i = end + 1
    return out
```

```typescript
function sumOfQuotients(n: number): number {
  let i = 1;
  let out = 0;
  while (i <= n) {
    const q = Math.floor(n / i);
    const end = Math.floor(n / q);
    out += q * (end - i + 1);
    i = end + 1;
  }
  return out;
}
```

```cpp
int sumOfQuotients(int n) {
    int i = 1;
    int out = 0;
    while (i <= n) {
        int q = n / i;
        int end = n / q;
        out += q * (end - i + 1);
        i = end + 1;
    }
    return out;
}
```

```rust
fn sum_of_quotients(n: i32) -> i32 {
    let mut i: i32 = 1;
    let mut out: i32 = 0;
    while i <= n {
        let q = n / i;
        let end = n / q;
        out += q * (end - i + 1);
        i = end + 1;
    }
    out
}
```

```csharp
static int SumOfQuotients(int n)
{
    int i = 1;
    int @out = 0;
    while (i <= n)
    {
        int q = n / i;
        int end = n / q;
        @out += q * (end - i + 1);
        i = end + 1;
    }
    return @out;
}
```
