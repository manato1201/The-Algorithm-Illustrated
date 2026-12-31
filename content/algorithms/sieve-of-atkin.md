---
name: アトキンの篩
category: 数論・暗号
subcategory: 素数判定・素因数分解
complexity: O(n / log log n)
summary: "2 次式の解の個数が奇数かどうかで印を付け、素数を探す篩。"
---

## 概要

エラトステネスの篩は倍数を消していく。2003 年のこの方法は逆で、「4x²+y²=n の解の数が奇数なら素数の候補」という性質を使って印を反転させる。最後に、平方数の倍数だけを消す。

## 仕組み

1. x と y を動かし、3 つの 2 次式の値を計算する
2. 余りの条件(12 で割って 1・5、7、11)に合えば、その数の印を反転する
3. 残った素数について、2 乗の倍数を消す

## 特性・トレードオフ

- **反転する理由**: 解の個数の偶奇だけが必要だから
- **実際の速さ**: よく作り込まれたエラトステネスの篩にかなわないことも多い
- **消すもの**: 平方因子を持つ数だけなので、消す回数が少ない

## 実装例

`atkin(60)` の結果は `[2,3,5,7,11,13,17,19,23,29,31,37,41,43,47,53,59]`(図と同じ入力)。

```python
def atkin(n: int) -> list[int]:
    mark = [False] * (n + 1)
    x = 1
    while x * x <= n:
        y = 1
        while y * y <= n:
            a = 4 * x * x + y * y
            b = 3 * x * x + y * y
            c = 3 * x * x - y * y
            if a <= n and (a % 12 == 1 or a % 12 == 5):
                mark[a] = not mark[a]
            if b <= n and b % 12 == 7:
                mark[b] = not mark[b]
            if x > y and c <= n and c % 12 == 11:
                mark[c] = not mark[c]
            y += 1
        x += 1
    r = 5
    while r * r <= n:
        if not mark[r]:
            r += 1
            continue
        for k in range(r * r, n + 1, (r * r)):
            mark[k] = False
        r += 1
    mark[2] = True
    mark[3] = True
    out: list[int] = []
    for v in range(2, n + 1):
        if mark[v]:
            out.append(v)
    return out
```

```typescript
function atkin(n: number): number[] {
  const mark = Array<boolean>(n + 1).fill(false);
  for (let x = 1; x * x <= n; x++) {
    for (let y = 1; y * y <= n; y++) {
      const a = 4 * x * x + y * y;
      const b = 3 * x * x + y * y;
      const c = 3 * x * x - y * y;
      if (a <= n && (a % 12 === 1 || a % 12 === 5)) {
        mark[a] = !mark[a];
      }
      if (b <= n && b % 12 === 7) {
        mark[b] = !mark[b];
      }
      if (x > y && c <= n && c % 12 === 11) {
        mark[c] = !mark[c];
      }
    }
  }
  for (let r = 5; r * r <= n; r++) {
    if (!mark[r]) {
      continue;
    }
    for (let k = r * r; k <= n; k += r * r) {
      mark[k] = false;
    }
  }
  mark[2] = true;
  mark[3] = true;
  const out: number[] = [];
  for (let v = 2; v <= n; v++) {
    if (mark[v]) {
      out.push(v);
    }
  }
  return out;
}
```

```cpp
#include <vector>

std::vector<int> atkin(int n) {
    std::vector<bool> mark(n + 1, false);
    for (int x = 1; x * x <= n; x++) {
        for (int y = 1; y * y <= n; y++) {
            int a = 4 * x * x + y * y;
            int b = 3 * x * x + y * y;
            int c = 3 * x * x - y * y;
            if (a <= n && (a % 12 == 1 || a % 12 == 5)) {
                mark[a] = !mark[a];
            }
            if (b <= n && b % 12 == 7) {
                mark[b] = !mark[b];
            }
            if (x > y && c <= n && c % 12 == 11) {
                mark[c] = !mark[c];
            }
        }
    }
    for (int r = 5; r * r <= n; r++) {
        if (!mark[r]) {
            continue;
        }
        for (int k = r * r; k <= n; k += r * r) {
            mark[k] = false;
        }
    }
    mark[2] = true;
    mark[3] = true;
    std::vector<int> out;
    for (int v = 2; v <= n; v++) {
        if (mark[v]) {
            out.push_back(v);
        }
    }
    return out;
}
```

```rust
fn atkin(n: i32) -> Vec<i32> {
    let mut mark = vec![false; (n + 1) as usize];
    let mut x: i32 = 1;
    while x * x <= n {
        let mut y: i32 = 1;
        while y * y <= n {
            let a = 4 * x * x + y * y;
            let b = 3 * x * x + y * y;
            let c = 3 * x * x - y * y;
            if a <= n && (a % 12 == 1 || a % 12 == 5) {
                mark[a as usize] = !mark[a as usize];
            }
            if b <= n && b % 12 == 7 {
                mark[b as usize] = !mark[b as usize];
            }
            if x > y && c <= n && c % 12 == 11 {
                mark[c as usize] = !mark[c as usize];
            }
            y += 1;
        }
        x += 1;
    }
    let mut r: i32 = 5;
    while r * r <= n {
        if !mark[r as usize] {
            r += 1;
            continue;
        }
        for k in (r * r..=n).step_by((r * r) as usize) {
            mark[k as usize] = false;
        }
        r += 1;
    }
    mark[2] = true;
    mark[3] = true;
    let mut out: Vec<i32> = vec![];
    for v in 2..=n {
        if mark[v as usize] {
            out.push(v);
        }
    }
    out
}
```

```csharp
static List<int> Atkin(int n)
{
    List<bool> mark = Enumerable.Repeat(false, n + 1).ToList();
    for (int x = 1; x * x <= n; x++)
    {
        for (int y = 1; y * y <= n; y++)
        {
            int a = 4 * x * x + y * y;
            int b = 3 * x * x + y * y;
            int c = 3 * x * x - y * y;
            if (a <= n && (a % 12 == 1 || a % 12 == 5))
            {
                mark[a] = !mark[a];
            }
            if (b <= n && b % 12 == 7)
            {
                mark[b] = !mark[b];
            }
            if (x > y && c <= n && c % 12 == 11)
            {
                mark[c] = !mark[c];
            }
        }
    }
    for (int r = 5; r * r <= n; r++)
    {
        if (!mark[r])
        {
            continue;
        }
        for (int k = r * r; k <= n; k += r * r)
        {
            mark[k] = false;
        }
    }
    mark[2] = true;
    mark[3] = true;
    var @out = new List<int>();
    for (int v = 2; v <= n; v++)
    {
        if (mark[v])
        {
            @out.Add(v);
        }
    }
    return @out;
}
```
