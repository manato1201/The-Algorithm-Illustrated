---
name: "1 のビットを並べて数える"
category: 数論・暗号
subcategory: 高速演算
complexity: O(log 桁数)
summary: "2 桁ずつ、4 桁ずつ、8 桁ずつと、小さな足し算を 1 つの数の中で同時に行い、1 の数を数える。"
---

## 概要

1 の数は、集合の大きさや、2 つの指紋の違いを測るのに使われ、暗号の仕事にも欠かせなかった。1 桁ずつ見ると桁の数だけかかる。1 つの数を小さな箱に区切り、となりの箱どうしを一度に足していけば、32 桁でも 5 回で済む。

## 仕組み

1. 1 桁ずつの箱を、となりどうし足す(2 桁の箱になる)
2. 2 桁の箱を、となりどうし足す
3. 4 桁の箱を足せば、8 桁の答え
4. あふれないように、足す前に切り抜く

## 特性・トレードオフ

- **別の方法**: x & (x − 1) で、いちばん下の 1 を消しながら数える
- **いまの計算機**: 数える命令を持つ物も多い

## 実装例

`countBits(219)` の結果は `6`(図と同じ入力)。

```python
def count_bits(x: int) -> int:
    mask = [85, 51, 15]
    v = x
    for i in range(3):
        w = 1 << i
        m = mask[i]
        v = (v & m) + (v >> w & m)
    return v
```

```typescript
function countBits(x: number): number {
  const mask = [85, 51, 15];
  let v = x;
  for (let i = 0; i < 3; i++) {
    const w = 1 << i;
    const m = mask[i];
    v = (v & m) + (v >> w & m);
  }
  return v;
}
```

```cpp
#include <vector>

int countBits(int x) {
    std::vector<int> mask = {85, 51, 15};
    int v = x;
    for (int i = 0; i < 3; i++) {
        int w = 1 << i;
        int m = mask[i];
        v = (v & m) + (v >> w & m);
    }
    return v;
}
```

```rust
fn count_bits(x: i32) -> i32 {
    let mask = vec![85, 51, 15];
    let mut v = x;
    for i in 0..3 {
        let w = 1 << i;
        let m = mask[i as usize];
        v = (v & m) + (v >> w & m);
    }
    v
}
```

```csharp
static int CountBits(int x)
{
    var mask = new List<int> { 85, 51, 15 };
    int v = x;
    for (int i = 0; i < 3; i++)
    {
        int w = 1 << i;
        int m = mask[i];
        v = (v & m) + (v >> w & m);
    }
    return v;
}
```
