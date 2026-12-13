---
name: 醜い数II(2・3・5の積)
category: 動的計画法
subcategory: 数列・部分列
complexity: O(n)
summary: 素因数が2・3・5だけの数を小さい順に生成し、n番目の値を3つのポインタで求める。
---

## 概要

素因数が2、3、5だけからなる数(醜い数)を小さい順に並べた列は1, 2, 3, 4, 5, 6, 8, 9, 10, 12, …と続く。n番目を求めるのに各整数を順に判定すると、醜くない数の分だけ無駄が出る。醜い数は「小さい醜い数に2、3、5のどれかを掛けたもの」であるため、既に生成した列から次の候補を作る生成型DPが使える。3つのポインタで候補を管理するのが要点である。

## 仕組み

1. 列の先頭は1とし、ポインタi2、i3、i5をすべて先頭に置く。
2. 次の候補は `2・ugly[i2]`、`3・ugly[i3]`、`5・ugly[i5]` の3つで、その最小値が次の醜い数になる。
3. 最小値と一致したポインタをすべて進める(6=2×3のように複数の候補が一致する重複を防ぐ)。
4. n個生成した時点の末尾が答えになる。

## 特性・トレードオフ

- **計算量**: O(n)時間、O(n)メモリ。判定型の方法より無駄がなく、nが大きくても安定して速い。
- **重複の処理が要**: 一致したポインタを1つだけ進めると、同じ数が列に2回現れてしまう。すべて進めることが正しさの条件である。
- **一般化**: 素因数の集合を変えた「k-醜い数」でも、ポインタの数を増やすだけで同じ方法が使える。

## 使うときの注意

nが大きいと値は急速に大きくなり、32ビット整数では早い段階で溢れる。必要に応じて64ビット整数を使うこと。

## 実装例

```python
def nth_ugly_number(n: int) -> int:
    ugly = [1] * n
    i2 = i3 = i5 = 0  # 2倍・3倍・5倍の候補を作る位置
    for k in range(1, n):
        nxt = min(ugly[i2] * 2, ugly[i3] * 3, ugly[i5] * 5)
        ugly[k] = nxt
        # 一致したポインタはすべて進めて重複を防ぐ
        if nxt == ugly[i2] * 2:
            i2 += 1
        if nxt == ugly[i3] * 3:
            i3 += 1
        if nxt == ugly[i5] * 5:
            i5 += 1
    return ugly[n - 1]
```

```typescript
function nthUglyNumber(n: number): number {
  const ugly = new Array<number>(n).fill(1);
  let i2 = 0, i3 = 0, i5 = 0; // 2倍・3倍・5倍の候補を作る位置
  for (let k = 1; k < n; k++) {
    const nxt = Math.min(ugly[i2] * 2, ugly[i3] * 3, ugly[i5] * 5);
    ugly[k] = nxt;
    // 一致したポインタはすべて進めて重複を防ぐ
    if (nxt === ugly[i2] * 2) i2++;
    if (nxt === ugly[i3] * 3) i3++;
    if (nxt === ugly[i5] * 5) i5++;
  }
  return ugly[n - 1];
}
```

```cpp
#include <vector>
#include <algorithm>

long long nthUglyNumber(int n) {
    std::vector<long long> ugly(n, 1);
    int i2 = 0, i3 = 0, i5 = 0;  // 2倍・3倍・5倍の候補を作る位置
    for (int k = 1; k < n; k++) {
        long long nxt = std::min({ugly[i2] * 2, ugly[i3] * 3, ugly[i5] * 5});
        ugly[k] = nxt;
        // 一致したポインタはすべて進めて重複を防ぐ
        if (nxt == ugly[i2] * 2) i2++;
        if (nxt == ugly[i3] * 3) i3++;
        if (nxt == ugly[i5] * 5) i5++;
    }
    return ugly[n - 1];
}
```

```rust
fn nth_ugly_number(n: usize) -> i64 {
    let mut ugly = vec![1i64; n];
    let (mut i2, mut i3, mut i5) = (0usize, 0usize, 0usize);
    for k in 1..n {
        let nxt = (ugly[i2] * 2).min(ugly[i3] * 3).min(ugly[i5] * 5);
        ugly[k] = nxt;
        // 一致したポインタはすべて進めて重複を防ぐ
        if nxt == ugly[i2] * 2 {
            i2 += 1;
        }
        if nxt == ugly[i3] * 3 {
            i3 += 1;
        }
        if nxt == ugly[i5] * 5 {
            i5 += 1;
        }
    }
    ugly[n - 1]
}
```

```csharp
static long NthUglyNumber(int n)
{
    var ugly = new long[n];
    ugly[0] = 1;
    int i2 = 0, i3 = 0, i5 = 0; // 2倍・3倍・5倍の候補を作る位置
    for (int k = 1; k < n; k++)
    {
        long nxt = Math.Min(ugly[i2] * 2,
            Math.Min(ugly[i3] * 3, ugly[i5] * 5));
        ugly[k] = nxt;
        // 一致したポインタはすべて進めて重複を防ぐ
        if (nxt == ugly[i2] * 2) i2++;
        if (nxt == ugly[i3] * 3) i3++;
        if (nxt == ugly[i5] * 5) i5++;
    }
    return ugly[n - 1];
}
```
