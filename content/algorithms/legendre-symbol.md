---
name: ルジャンドル記号
category: 数論・暗号
subcategory: 合同算術・剰余系
complexity: O(log p)
summary: a が素数 p の世界で「何かの 2 乗」になっているかを、べき乗 1 回で判定する。
---

## 概要

余りの世界にも平方数がある。p が素数なら、0 以外のちょうど半分が平方数(平方剰余)になる。オイラーの基準によれば、a の (p−1)/2 乗が 1 なら平方数、−1 なら違う。全部の数を 2 乗してみなくてよい。

## 仕組み

1. a を (p−1)/2 乗した余りを、繰り返し 2 乗で求める
2. 1 なら平方剰余、p−1(つまり −1)なら非剰余

## 特性・トレードオフ

- **計算量**: log p 回の掛け算
- **平方根まで求める**: トネリ・シャンクス法を使う
- **使いどころ**: 楕円曲線の点の有無、暗号の部品

## 実装例

`legendreTable(13)` の結果は `[1,-1,1,1,-1,-1,-1,-1,1,1,-1,1]`(図と同じ入力)。

```python
def euler(a: int, p: int) -> int:
    r = 1
    b = a % p
    e = (p - 1) // 2
    while e > 0:
        if e % 2 == 1:
            r = r * b % p
        b = b * b % p
        e = e // 2
    return -1 if r == p - 1 else r


def legendre_table(p: int) -> list[int]:
    out: list[int] = []
    for a in range(1, p):
        out.append(euler(a, p))
    return out
```

```typescript
function euler(a: number, p: number): number {
  let r = 1;
  let b = a % p;
  let e = Math.floor((p - 1) / 2);
  while (e > 0) {
    if (e % 2 === 1) {
      r = r * b % p;
    }
    b = b * b % p;
    e = Math.floor(e / 2);
  }
  return r === p - 1 ? -1 : r;
}

function legendreTable(p: number): number[] {
  const out: number[] = [];
  for (let a = 1; a < p; a++) {
    out.push(euler(a, p));
  }
  return out;
}
```

```cpp
#include <vector>

int euler(int a, int p) {
    int r = 1;
    int b = a % p;
    int e = (p - 1) / 2;
    while (e > 0) {
        if (e % 2 == 1) {
            r = r * b % p;
        }
        b = b * b % p;
        e = e / 2;
    }
    return r == p - 1 ? -1 : r;
}

std::vector<int> legendreTable(int p) {
    std::vector<int> out;
    for (int a = 1; a < p; a++) {
        out.push_back(euler(a, p));
    }
    return out;
}
```

```rust
fn euler(a: i32, p: i32) -> i32 {
    let mut r: i32 = 1;
    let mut b = a % p;
    let mut e = (p - 1) / 2;
    while e > 0 {
        if e % 2 == 1 {
            r = r * b % p;
        }
        b = b * b % p;
        e = e / 2;
    }
    if r == p - 1 { -1 } else { r }
}

fn legendre_table(p: i32) -> Vec<i32> {
    let mut out: Vec<i32> = vec![];
    for a in 1..p {
        out.push(euler(a, p));
    }
    out
}
```

```csharp
static int Euler(int a, int p)
{
    int r = 1;
    int b = a % p;
    int e = (p - 1) / 2;
    while (e > 0)
    {
        if (e % 2 == 1)
        {
            r = r * b % p;
        }
        b = b * b % p;
        e = e / 2;
    }
    return r == p - 1 ? -1 : r;
}

static List<int> LegendreTable(int p)
{
    var @out = new List<int>();
    for (int a = 1; a < p; a++)
    {
        @out.Add(Euler(a, p));
    }
    return @out;
}
```
