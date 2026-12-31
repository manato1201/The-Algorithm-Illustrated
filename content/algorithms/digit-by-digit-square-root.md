---
name: 開平法
category: 数論・暗号
subcategory: 高速演算
complexity: O(桁数)
summary: 平方根を、筆算のように上の桁から 1 つずつ決める。
---

## 概要

(a + b)² = a² + (2a + b)b という展開を使い、次の桁を決めるたびに残りから引いていく。割り算も小数もいらない。2 進数で行えば、比べて引くだけになるので、回路やゲーム機の小さな計算機で長く使われた。

## 仕組み

1. 2 ビットずつ、上の桁から取り出す
2. 「いままでの答えの 4 倍 + 1」が残りから引けるかを比べる
3. 引ければその桁は 1、引けなければ 0

## 特性・トレードオフ

- **計算量**: 桁の数の半分だけ、比べて引く
- **長所**: 掛け算も割り算も使わない
- **筆算**: 10 進数で行えば、学校で習う開平の筆算になる

## 実装例

`sqrtByDigits(200)` の結果は `14`(図と同じ入力)。

```python
def sqrt_by_digits(n: int) -> int:
    bit = 1
    while bit * 4 <= n:
        bit *= 4
    rest = n
    root = 0
    while bit > 0:
        fits = rest >= root + bit
        if fits:
            rest -= root + bit
            root = root // 2 + bit
        else:
            root = root // 2
        bit = bit // 4
    return root
```

```typescript
function sqrtByDigits(n: number): number {
  let bit = 1;
  while (bit * 4 <= n) {
    bit *= 4;
  }
  let rest = n;
  let root = 0;
  while (bit > 0) {
    const fits = rest >= root + bit;
    if (fits) {
      rest -= root + bit;
      root = Math.floor(root / 2) + bit;
    } else {
      root = Math.floor(root / 2);
    }
    bit = Math.floor(bit / 4);
  }
  return root;
}
```

```cpp
int sqrtByDigits(int n) {
    int bit = 1;
    while (bit * 4 <= n) {
        bit *= 4;
    }
    int rest = n;
    int root = 0;
    while (bit > 0) {
        bool fits = rest >= root + bit;
        if (fits) {
            rest -= root + bit;
            root = root / 2 + bit;
        } else {
            root = root / 2;
        }
        bit = bit / 4;
    }
    return root;
}
```

```rust
fn sqrt_by_digits(n: i32) -> i32 {
    let mut bit: i32 = 1;
    while bit * 4 <= n {
        bit *= 4;
    }
    let mut rest = n;
    let mut root: i32 = 0;
    while bit > 0 {
        let fits = rest >= root + bit;
        if fits {
            rest -= root + bit;
            root = root / 2 + bit;
        } else {
            root = root / 2;
        }
        bit = bit / 4;
    }
    root
}
```

```csharp
static int SqrtByDigits(int n)
{
    int bit = 1;
    while (bit * 4 <= n)
    {
        bit *= 4;
    }
    int rest = n;
    int root = 0;
    while (bit > 0)
    {
        bool fits = rest >= root + bit;
        if (fits)
        {
            rest -= root + bit;
            root = root / 2 + bit;
        }
        else
        {
            root = root / 2;
        }
        bit = bit / 4;
    }
    return root;
}
```
