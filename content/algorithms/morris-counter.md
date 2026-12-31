---
name: モリスの近似カウンタ
category: データ構造
subcategory: 確率的・キャッシュ構造
complexity: O(1)、場所 O(log log n)
summary: とても小さい場所で、とても大きな回数をだいたい数える。
---

## 概要

1978 年、8 ビットの場所で何万回も数えたいという要望から生まれた。数そのものではなく「2 の何乗くらいか」だけを覚え、いまの値が大きいほど、めったに増えないようにする。平均を取ると正しい回数になることが証明されている。

## 仕組み

1. 覚えるのは指数 c だけ
2. 出来事が起きるたびに、1/2ᶜ の確率で c を 1 増やす
3. 回数の見積もりは 2ᶜ − 1

## 特性・トレードオフ

- **場所**: 100 万回でも c は 20 くらい。5 ビットで済む
- **正しさ**: 平均は本当の回数に一致する
- **ばらつき**: 大きい。何個も持って平均すると小さくなる

## 実装例

`morrisCounter(40,7)` の結果は `4`(図と同じ入力)。

```python
def morris_counter(times: int, seed: int) -> int:
    c = 0
    s = seed
    for t in range(1, times + 1):
        s = s * 16807 % 2147483647
        up = s % (1 << c) == 0
        if up:
            c += 1
    return c
```

```typescript
function morrisCounter(times: number, seed: number): number {
  let c = 0;
  let s = seed;
  for (let t = 1; t <= times; t++) {
    s = (s * 16807) % 2147483647;
    const up = s % (1 << c) === 0;
    if (up) {
      c++;
    }
  }
  return c;
}
```

```cpp
long long morrisCounter(long long times, long long seed) {
    long long c = 0;
    long long s = seed;
    for (long long t = 1; t <= times; t++) {
        s = s * 16807 % 2147483647;
        bool up = s % (1 << c) == 0;
        if (up) {
            c++;
        }
    }
    return c;
}
```

```rust
fn morris_counter(times: i64, seed: i64) -> i64 {
    let mut c: i64 = 0;
    let mut s = seed;
    for t in 1..=times {
        s = s * 16807 % 2147483647;
        let up = s % (1 << c) == 0;
        if up {
            c += 1;
        }
    }
    c
}
```

```csharp
static long MorrisCounter(long times, long seed)
{
    long c = 0;
    long s = seed;
    for (long t = 1; t <= times; t++)
    {
        s = s * 16807 % 2147483647;
        bool up = s % (1 << (int)c) == 0;
        if (up)
        {
            c++;
        }
    }
    return c;
}
```
