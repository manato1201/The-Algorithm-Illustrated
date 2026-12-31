---
name: ブースの乗算
category: 数論・暗号
subcategory: 高速演算
complexity: O(桁数)
summary: "1 が続く部分を「1 回引いて 1 回足す」に置きかえ、足し算の回数を減らす掛け算。"
---

## 概要

7 を掛けるとき、「1 + 2 + 4 倍」ではなく「8 倍から 1 倍を引く」と考えると 2 回で済む。1950 年、机の上の計算機がずらすのは速いが足すのは遅かったことから考えられた。負の数も同じ手順で正しく計算できる。

## 仕組み

1. 掛ける数のビットを、下から 2 つずつ(前の桁といっしょに)見る
2. 1 の並びの始まり(前が 0・いま 1)なら引く
3. 1 の並びの終わり(前が 1・いま 0)なら足す

## 特性・トレードオフ

- **計算量**: 桁の数だけずらす。足し引きは並びの数の 2 倍
- **負の数**: 2 の補数のまま正しい答えになる
- **いま**: 2 桁ずつ見る改良版が、CPU の掛け算回路で使われる

## 実装例

`booth(13,-10,6)` の結果は `-130`(図と同じ入力)。

```python
def booth(a: int, b: int, bits: int) -> int:
    total = 0
    prev = 0
    for i in range(bits):
        cur = b >> i & 1
        if cur == 1 and prev == 0:
            total -= a * (1 << i)
        if cur == 0 and prev == 1:
            total += a * (1 << i)
        prev = cur
    return total
```

```typescript
function booth(a: number, b: number, bits: number): number {
  let total = 0;
  let prev = 0;
  for (let i = 0; i < bits; i++) {
    const cur = b >> i & 1;
    if (cur === 1 && prev === 0) {
      total -= a * (1 << i);
    }
    if (cur === 0 && prev === 1) {
      total += a * (1 << i);
    }
    prev = cur;
  }
  return total;
}
```

```cpp
int booth(int a, int b, int bits) {
    int total = 0;
    int prev = 0;
    for (int i = 0; i < bits; i++) {
        int cur = b >> i & 1;
        if (cur == 1 && prev == 0) {
            total -= a * (1 << i);
        }
        if (cur == 0 && prev == 1) {
            total += a * (1 << i);
        }
        prev = cur;
    }
    return total;
}
```

```rust
fn booth(a: i32, b: i32, bits: i32) -> i32 {
    let mut total: i32 = 0;
    let mut prev: i32 = 0;
    for i in 0..bits {
        let cur = b >> i & 1;
        if cur == 1 && prev == 0 {
            total -= a * (1 << i);
        }
        if cur == 0 && prev == 1 {
            total += a * (1 << i);
        }
        prev = cur;
    }
    total
}
```

```csharp
static int Booth(int a, int b, int bits)
{
    int total = 0;
    int prev = 0;
    for (int i = 0; i < bits; i++)
    {
        int cur = b >> i & 1;
        if (cur == 1 && prev == 0)
        {
            total -= a * (1 << i);
        }
        if (cur == 0 && prev == 1)
        {
            total += a * (1 << i);
        }
        prev = cur;
    }
    return total;
}
```
