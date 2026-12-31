---
name: ゴールドバッハの分割
category: 数論・暗号
subcategory: 素数判定・素因数分解
complexity: O(n log log n)
summary: "4 以上の偶数を、2 つの素数の和に分ける。"
---

## 概要

「4 以上の偶数は、2 つの素数の和で書ける」。1742 年の手紙に書かれた予想で、4 × 10¹⁸ まで確かめられているのに、証明はまだない。素数の表があれば、両側から寄せて全部の分け方を数えられる。

## 仕組み

1. 篩で n までの素数の表を作る
2. 小さい素数 p から順に、n − p も素数かを調べる
3. p が n の半分を超えたら終わり

## 特性・トレードオフ

- **傾向**: n が大きいほど、分け方の数は増えていく
- **関係**: 奇数を 3 つの素数に分ける「弱い」予想は、2013 年に証明された

## 実装例

`goldbach(50)` の結果は `[[3,47],[7,43],[13,37],[19,31]]`(図と同じ入力)。

```python
def goldbach(n: int) -> list[list[int]]:
    prime = [True] * (n + 1)
    prime[0] = False
    prime[1] = False
    d = 2
    while d * d <= n:
        for k in range(d * d, n + 1, d):
            prime[k] = False
        d += 1
    out: list[list[int]] = []
    p = 2
    while 2 * p <= n:
        if not prime[p]:
            p += 1
            continue
        ok = prime[n - p]
        if ok:
            out.append([p, n - p])
        p += 1
    return out
```

```typescript
function goldbach(n: number): number[][] {
  const prime = Array<boolean>(n + 1).fill(true);
  prime[0] = false;
  prime[1] = false;
  for (let d = 2; d * d <= n; d++) {
    for (let k = d * d; k <= n; k += d) {
      prime[k] = false;
    }
  }
  const out: number[][] = [];
  for (let p = 2; 2 * p <= n; p++) {
    if (!prime[p]) {
      continue;
    }
    const ok = prime[n - p];
    if (ok) {
      out.push([p, n - p]);
    }
  }
  return out;
}
```

```cpp
#include <vector>

std::vector<std::vector<int>> goldbach(int n) {
    std::vector<bool> prime(n + 1, true);
    prime[0] = false;
    prime[1] = false;
    for (int d = 2; d * d <= n; d++) {
        for (int k = d * d; k <= n; k += d) {
            prime[k] = false;
        }
    }
    std::vector<std::vector<int>> out;
    for (int p = 2; 2 * p <= n; p++) {
        if (!prime[p]) {
            continue;
        }
        bool ok = prime[n - p];
        if (ok) {
            out.push_back(std::vector<int>{p, n - p});
        }
    }
    return out;
}
```

```rust
fn goldbach(n: i32) -> Vec<Vec<i32>> {
    let mut prime = vec![true; (n + 1) as usize];
    prime[0] = false;
    prime[1] = false;
    let mut d: i32 = 2;
    while d * d <= n {
        for k in (d * d..=n).step_by(d as usize) {
            prime[k as usize] = false;
        }
        d += 1;
    }
    let mut out: Vec<Vec<i32>> = vec![];
    let mut p: i32 = 2;
    while 2 * p <= n {
        if !prime[p as usize] {
            p += 1;
            continue;
        }
        let ok = prime[(n - p) as usize];
        if ok {
            out.push(vec![p, n - p]);
        }
        p += 1;
    }
    out
}
```

```csharp
static List<List<int>> Goldbach(int n)
{
    List<bool> prime = Enumerable.Repeat(true, n + 1).ToList();
    prime[0] = false;
    prime[1] = false;
    for (int d = 2; d * d <= n; d++)
    {
        for (int k = d * d; k <= n; k += d)
        {
            prime[k] = false;
        }
    }
    var @out = new List<List<int>>();
    for (int p = 2; 2 * p <= n; p++)
    {
        if (!prime[p])
        {
            continue;
        }
        bool ok = prime[n - p];
        if (ok)
        {
            @out.Add(new List<int> { p, n - p });
        }
    }
    return @out;
}
```
