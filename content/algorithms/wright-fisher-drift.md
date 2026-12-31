---
name: 遺伝的浮動(ライト・フィッシャー模型)
category: バイオインフォマティクス
subcategory: 系統樹・クラスタリング
complexity: O(世代 × 個体数)
summary: 次の世代の遺伝子を、いまの世代からくじで引くだけで、有利でも不利でもない型が、偶然に広まったり消えたりする様子を調べる。
---

## 概要

有利な物だけが広まるのなら、遺伝子の違いはすぐになくなるはずだ。1930 年ごろ、フィッシャーとライトは、くじ引きだけでも割合は揺れ動き、小さな集団ほど早くどちらかにそろうことを示した。後に木村資生は、分子の変化の多くはこの偶然によるという中立説を唱えた。

## 仕組み

1. 型 A の割合 p で始める
2. 次の世代の 1 個ずつを、確率 p で A にする
3. 新しい割合を p にして、くり返す
4. 0 か 1 に着いたら、もう動かない

## 特性・トレードオフ

- **そろうまでの長さ**: 集団の大きさに比例する
- **残る確率**: 初めの割合と同じ

## 実装例

`drift(12,120,40,31)` の結果は `[12,19]`(図と同じ入力)。

```python
def drift(small: int, big: int, gens: int, seed: int) -> list[int]:
    size = [small, big]
    a = [small // 2, big // 2]
    s = seed
    for g in range(1, gens + 1):
        for k in range(2):
            next_ = 0
            for i in range(size[k]):
                s = s * 16807 % 2147483647
                if s // 64 % size[k] < a[k]:
                    next_ += 1
            a[k] = next_
    return a
```

```typescript
function drift(small: number, big: number, gens: number, seed: number): number[] {
  const size = [small, big];
  const a = [Math.floor(small / 2), Math.floor(big / 2)];
  let s = seed;
  for (let g = 1; g <= gens; g++) {
    for (let k = 0; k < 2; k++) {
      let next = 0;
      for (let i = 0; i < size[k]; i++) {
        s = (s * 16807) % 2147483647;
        if (Math.floor(s / 64) % size[k] < a[k]) {
          next++;
        }
      }
      a[k] = next;
    }
  }
  return a;
}
```

```cpp
#include <vector>

std::vector<long long> drift(long long small_, long long big, long long gens, long long seed) {
    std::vector<long long> size = {small_, big};
    std::vector<long long> a = {small_ / 2, big / 2};
    long long s = seed;
    for (long long g = 1; g <= gens; g++) {
        for (long long k = 0; k < 2; k++) {
            long long next = 0;
            for (long long i = 0; i < size[k]; i++) {
                s = s * 16807 % 2147483647;
                if (s / 64 % size[k] < a[k]) {
                    next++;
                }
            }
            a[k] = next;
        }
    }
    return a;
}
```

```rust
fn drift(small: i64, big: i64, gens: i64, seed: i64) -> Vec<i64> {
    let size = vec![small, big];
    let mut a = vec![small / 2, big / 2];
    let mut s = seed;
    for g in 1..=gens {
        for k in 0..2 {
            let mut next: i64 = 0;
            for i in 0..size[k as usize] {
                s = s * 16807 % 2147483647;
                if s / 64 % size[k as usize] < a[k as usize] {
                    next += 1;
                }
            }
            a[k as usize] = next;
        }
    }
    a
}
```

```csharp
static List<long> Drift(long small, long big, long gens, long seed)
{
    var size = new List<long> { small, big };
    var a = new List<long> { small / 2, big / 2 };
    long s = seed;
    for (long g = 1; g <= gens; g++)
    {
        for (long k = 0; k < 2; k++)
        {
            long next = 0;
            for (long i = 0; i < size[(int)k]; i++)
            {
                s = s * 16807 % 2147483647;
                if (s / 64 % size[(int)k] < a[(int)k])
                {
                    next++;
                }
            }
            a[(int)k] = next;
        }
    }
    return a;
}
```
