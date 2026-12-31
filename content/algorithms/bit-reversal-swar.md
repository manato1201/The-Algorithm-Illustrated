---
name: ビットの逆順を並べ替えで作る
category: 数論・暗号
subcategory: 高速演算
complexity: O(log 桁数)
summary: となり、2 つずつ、4 つずつと、かたまりを入れ替えるだけで、32 桁でも 5 回でビットの並びを逆さにする。
---

## 概要

高速フーリエ変換では、番号のビットを逆さにした場所へ移す計算が何度も出てくる。1 桁ずつ動かすと 32 回かかるが、「全部の組を同時に入れ替える」と考えれば、入れ替える幅を倍にしながら log 回で終わる。決まった形の数で切り抜く、ビット計算の名人芸の代表。

## 仕組み

1. となりどうしの 1 ビットを入れ替える
2. 2 ビットずつのかたまりを入れ替える
3. 4 ビットずつを入れ替える
4. 切り抜く形は 01010101、00110011、00001111

## 特性・トレードオフ

- **命令がある機械も**: 1 つの命令で済む計算機もある
- **同じ考え**: 1 の数を数える計算も、log 回でできる

## 実装例

`reverse8(180)` の結果は `45`(図と同じ入力)。

```python
def reverse8(x: int) -> int:
    mask = [85, 51, 15]
    v = x
    for i in range(3):
        w = 1 << i
        m = mask[i]
        v = v >> w & m | (v & m) << w
    return v
```

```typescript
function reverse8(x: number): number {
  const mask = [85, 51, 15];
  let v = x;
  for (let i = 0; i < 3; i++) {
    const w = 1 << i;
    const m = mask[i];
    v = v >> w & m | (v & m) << w;
  }
  return v;
}
```

```cpp
#include <vector>

int reverse8(int x) {
    std::vector<int> mask = {85, 51, 15};
    int v = x;
    for (int i = 0; i < 3; i++) {
        int w = 1 << i;
        int m = mask[i];
        v = v >> w & m | (v & m) << w;
    }
    return v;
}
```

```rust
fn reverse8(x: i32) -> i32 {
    let mask = vec![85, 51, 15];
    let mut v = x;
    for i in 0..3 {
        let w = 1 << i;
        let m = mask[i as usize];
        v = v >> w & m | (v & m) << w;
    }
    v
}
```

```csharp
static int Reverse8(int x)
{
    var mask = new List<int> { 85, 51, 15 };
    int v = x;
    for (int i = 0; i < 3; i++)
    {
        int w = 1 << i;
        int m = mask[i];
        v = v >> w & m | (v & m) << w;
    }
    return v;
}
```
