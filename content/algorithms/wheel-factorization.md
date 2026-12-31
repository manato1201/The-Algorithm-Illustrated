---
name: 車輪法
category: 数論・暗号
subcategory: 素数判定・素因数分解
complexity: O(√n)(試す数を約 4 分の 1 に)
summary: "2・3・5 の倍数を最初から飛ばして、試す数だけを車輪のように回す試し割り。"
---

## 概要

30 個の続いた数のうち、2・3・5 のどれでも割れないのは 8 個だけ。その間隔 4, 2, 4, 2, 4, 6, 2, 6 はずっと繰り返すので、足し算だけで次に試す数へ飛べる。

## 仕組み

1. 2・3・5 で割ってみる
2. 7 から始め、間隔の表に従って次に試す数へ進む
3. 2 乗が n を超えるまでに割り切れなければ素数

## 特性・トレードオフ

- **減る割合**: 2 だけで 1/2、2・3 で 1/3、2・3・5 で 4/15
- **車輪を大きくすると**: 7 を加えても 8/35。減り方はだんだん鈍る
- **名前**: 円に 30 個の数を並べると、試す場所がいつも同じ向きに来る

## 実装例

`smallestFactor(1147)` の結果は `31`(図と同じ入力)。

```python
def smallest_factor(n: int) -> int:
    for p in [2, 3, 5]:
        if n % p == 0:
            return p
    gap = [4, 2, 4, 2, 4, 6, 2, 6]
    d = 7
    i = 0
    while d * d <= n:
        if n % d == 0:
            return d
        d += gap[i]
        i = (i + 1) % 8
    return n
```

```typescript
function smallestFactor(n: number): number {
  for (const p of [2, 3, 5]) {
    if (n % p === 0) {
      return p;
    }
  }
  const gap: number[] = [4, 2, 4, 2, 4, 6, 2, 6];
  let d = 7;
  let i = 0;
  while (d * d <= n) {
    if (n % d === 0) {
      return d;
    }
    d += gap[i];
    i = (i + 1) % 8;
  }
  return n;
}
```

```cpp
#include <vector>

int smallestFactor(int n) {
    for (int p : std::vector<int>{2, 3, 5}) {
        if (n % p == 0) {
            return p;
        }
    }
    std::vector<int> gap = {4, 2, 4, 2, 4, 6, 2, 6};
    int d = 7;
    int i = 0;
    while (d * d <= n) {
        if (n % d == 0) {
            return d;
        }
        d += gap[i];
        i = (i + 1) % 8;
    }
    return n;
}
```

```rust
fn smallest_factor(n: i32) -> i32 {
    for p in vec![2, 3, 5] {
        if n % p == 0 {
            return p;
        }
    }
    let gap = vec![4, 2, 4, 2, 4, 6, 2, 6];
    let mut d: i32 = 7;
    let mut i: i32 = 0;
    while d * d <= n {
        if n % d == 0 {
            return d;
        }
        d += gap[i as usize];
        i = (i + 1) % 8;
    }
    n
}
```

```csharp
static int SmallestFactor(int n)
{
    foreach (int p in new List<int> { 2, 3, 5 }) {
        if (n % p == 0)
        {
            return p;
        }
    }
    var gap = new List<int> { 4, 2, 4, 2, 4, 6, 2, 6 };
    int d = 7;
    int i = 0;
    while (d * d <= n)
    {
        if (n % d == 0)
        {
            return d;
        }
        d += gap[i];
        i = (i + 1) % 8;
    }
    return n;
}
```
