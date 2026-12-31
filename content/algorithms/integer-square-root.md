---
name: 整数の平方根
category: 数論・暗号
subcategory: 高速演算
complexity: O(log n)
summary: ニュートン法を整数だけで行い、√n の切り捨てを求める。
---

## 概要

小数の平方根を切り捨てると、大きな数では丸めの誤差で 1 ずれることがある。整数の割り算だけのニュートン法なら、正確な答えに上から近づき、減らなくなったところが必ず答えになる。

## 仕組み

1. 答えより大きい値から始める
2. x を (x + n/x) / 2 に置きかえる(割り算は切り捨て)
3. 減らなくなったら、いまの x が答え

## 特性・トレードオフ

- **計算量**: 近づくほど正しい桁が倍に増える
- **止まり方**: 上から近づくので、増えに転じたら終わり
- **別の方法**: 二分探索、2 進数の桁ごとに決める方法

## 実装例

`isqrt(2026)` の結果は `45`(図と同じ入力)。

```python
def isqrt(n: int) -> int:
    x = n
    while True:
        next_ = (x + n // x) // 2
        if next_ >= x:
            break
        x = next_
    return x
```

```typescript
function isqrt(n: number): number {
  let x = n;
  while (true) {
    const next = Math.floor((x + Math.floor(n / x)) / 2);
    if (next >= x) {
      break;
    }
    x = next;
  }
  return x;
}
```

```cpp
int isqrt(int n) {
    int x = n;
    while (true) {
        int next = (x + n / x) / 2;
        if (next >= x) {
            break;
        }
        x = next;
    }
    return x;
}
```

```rust
fn isqrt(n: i32) -> i32 {
    let mut x = n;
    loop {
        let next = (x + n / x) / 2;
        if next >= x {
            break;
        }
        x = next;
    }
    x
}
```

```csharp
static int Isqrt(int n)
{
    int x = n;
    while (true)
    {
        int next = (x + n / x) / 2;
        if (next >= x)
        {
            break;
        }
        x = next;
    }
    return x;
}
```
