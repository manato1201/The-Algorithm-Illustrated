---
name: 試し割り
category: 数論・暗号
subcategory: 素数判定・素因数分解
complexity: O(√n)
summary: 小さい数から順に割ってみて、素因数に分ける最も素朴な方法。
---

## 概要

大きな数の因数が √n より大きいものばかり、ということはありえない。だから √n まで割って何も割り切れなければ、残りは素数だと言い切れる。小さい因数を取り除く下ごしらえとして、速い方法と組み合わせていまも使われる。

## 仕組み

1. 2 から順に割ってみる
2. 割り切れるあいだ、同じ数で割り続ける
3. 割る数の 2 乗が残りを超えたら、残りは素数

## 特性・トレードオフ

- **計算量**: √n 回ほど。12 桁なら一瞬、20 桁では重い
- **小さい順に割る理由**: 合成数で割り切れることはない(その因数で先に割れている)
- **速くする**: 2 と 3 の倍数を飛ばす(車輪法)

## 実装例

`factorize(9828)` の結果は `[2,2,3,3,3,7,13]`(図と同じ入力)。

```python
def factorize(n: int) -> list[int]:
    out: list[int] = []
    rest = n
    d = 2
    while d * d <= rest:
        hit = rest % d == 0
        if hit:
            out.append(d)
            rest = rest // d
        if not hit:
            d += 1
    if rest > 1:
        out.append(rest)
    return out
```

```typescript
function factorize(n: number): number[] {
  const out: number[] = [];
  let rest = n;
  let d = 2;
  while (d * d <= rest) {
    const hit = rest % d === 0;
    if (hit) {
      out.push(d);
      rest = Math.floor(rest / d);
    }
    if (!hit) {
      d++;
    }
  }
  if (rest > 1) {
    out.push(rest);
  }
  return out;
}
```

```cpp
#include <vector>

std::vector<int> factorize(int n) {
    std::vector<int> out;
    int rest = n;
    int d = 2;
    while (d * d <= rest) {
        bool hit = rest % d == 0;
        if (hit) {
            out.push_back(d);
            rest = rest / d;
        }
        if (!hit) {
            d++;
        }
    }
    if (rest > 1) {
        out.push_back(rest);
    }
    return out;
}
```

```rust
fn factorize(n: i32) -> Vec<i32> {
    let mut out: Vec<i32> = vec![];
    let mut rest = n;
    let mut d: i32 = 2;
    while d * d <= rest {
        let hit = rest % d == 0;
        if hit {
            out.push(d);
            rest = rest / d;
        }
        if !hit {
            d += 1;
        }
    }
    if rest > 1 {
        out.push(rest);
    }
    out
}
```

```csharp
static List<int> Factorize(int n)
{
    var @out = new List<int>();
    int rest = n;
    int d = 2;
    while (d * d <= rest)
    {
        bool hit = rest % d == 0;
        if (hit)
        {
            @out.Add(d);
            rest = rest / d;
        }
        if (!hit)
        {
            d++;
        }
    }
    if (rest > 1)
    {
        @out.Add(rest);
    }
    return @out;
}
```
