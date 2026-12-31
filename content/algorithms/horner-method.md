---
name: ホーナー法
category: 数論・暗号
subcategory: 高速演算
complexity: O(n)
summary: 多項式の値を、掛け算 n 回だけで計算する。
---

## 概要

そのまま計算すると x の 2 乗、3 乗、…を別々に作ることになる。x でくくり続ければ、「掛けて足す」を係数の数だけ繰り返すだけで済む。19 世紀のホーナーの名が付くが、ずっと前から中国などで知られていた。

## 仕組み

1. いちばん上の係数から始める
2. いまの値に x を掛け、次の係数を足す
3. 最後の係数まで足せば答え

## 特性・トレードオフ

- **計算量**: 掛け算と足し算が n 回ずつ。これより少なくはできない
- **おまけ**: 途中の値は、x − a で割った商の係数になる
- **使いどころ**: 数字の文字列を数に直すのも同じ計算

## 実装例

`horner([2,-6,2,-1],3)` の結果は `5`(図と同じ入力)。

```python
def horner(a: list[int], x: int) -> int:
    v = 0
    for c in a:
        v = v * x + c
    return v
```

```typescript
function horner(a: number[], x: number): number {
  let v = 0;
  for (const c of a) {
    v = v * x + c;
  }
  return v;
}
```

```cpp
#include <vector>

int horner(const std::vector<int>& a, int x) {
    int v = 0;
    for (int c : a) {
        v = v * x + c;
    }
    return v;
}
```

```rust
fn horner(a: &[i32], x: i32) -> i32 {
    let mut v: i32 = 0;
    for &c in a {
        v = v * x + c;
    }
    v
}
```

```csharp
static int Horner(List<int> a, int x)
{
    int v = 0;
    foreach (int c in a)
    {
        v = v * x + c;
    }
    return v;
}
```
