---
name: ニュートン除算
category: 数論・暗号
subcategory: 高速演算
complexity: O(M(n))
summary: 割り算をせずに、掛け算と引き算だけで逆数を求めて割る。
---

## 概要

回路にとって割り算は掛け算よりずっと重い。逆数の近い値から始めて x を x(2 − bx) に置きかえると、正しい桁が毎回 2 倍に増える。大きな整数の割り算や、割り算の回路を持たない GPU で使われる。

## 仕組み

1. b を 0.5〜1 の大きさにそろえる
2. 1 次式で、逆数のおおよその値を作る
3. x = x(2 − bx) を数回くり返す
4. 割られる数に x を掛ける

## 特性・トレードオフ

- **計算量**: 掛け算と同じ程度
- **速さ**: 誤差が毎回 2 乗になる(桁が倍に増える)
- **別の名前**: 似た形にゴールドシュミット除算がある

## 実装例

`divide(355,113,5)` の結果は `3.1416`(図と同じ入力)。

```python
def divide(a: int, b: int, steps: int) -> float:
    scale = 1
    while scale < b:
        scale *= 2
    d = b / scale
    x = 48 / 17 - 32 / 17 * d
    for i in range(steps):
        x = x * (2 - d * x)
    return a * x / scale
```

```typescript
function divide(a: number, b: number, steps: number): number {
  let scale = 1;
  while (scale < b) {
    scale *= 2;
  }
  const d = b / scale;
  let x = 48 / 17 - 32 / 17 * d;
  for (let i = 0; i < steps; i++) {
    x = x * (2 - d * x);
  }
  return a * x / scale;
}
```

```cpp
double divide(int a, int b, int steps) {
    int scale = 1;
    while (scale < b) {
        scale *= 2;
    }
    double d = (double)b / scale;
    double x = 48 / 17.0 - 32 / 17.0 * d;
    for (int i = 0; i < steps; i++) {
        x = x * (2 - d * x);
    }
    return a * x / scale;
}
```

```rust
fn divide(a: i32, b: i32, steps: i32) -> f64 {
    let mut scale: i32 = 1;
    while scale < b {
        scale *= 2;
    }
    let d = b as f64 / scale as f64;
    let mut x = 48.0 / 17.0 - 32.0 / 17.0 * d;
    for i in 0..steps {
        x = x * (2.0 - d * x);
    }
    a as f64 * x / scale as f64
}
```

```csharp
static double Divide(int a, int b, int steps)
{
    int scale = 1;
    while (scale < b)
    {
        scale *= 2;
    }
    double d = (double)b / scale;
    double x = 48 / 17.0 - 32 / 17.0 * d;
    for (int i = 0; i < steps; i++)
    {
        x = x * (2 - d * x);
    }
    return a * x / scale;
}
```
