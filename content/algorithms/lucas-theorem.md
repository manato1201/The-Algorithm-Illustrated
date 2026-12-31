---
name: リュカの定理
category: 数論・暗号
subcategory: 合同算術・剰余系
complexity: O(p + log n)
summary: 大きな二項係数を素数 p で割った余りを、p 進数の桁ごとの積で求める。
---

## 概要

C(n, k) の階乗をそのまま割ろうとすると、p の倍数が出てきて逆数が使えない。1878 年のこの定理は、n と k を p 進数で書けば、桁ごとの二項係数を掛けるだけでよいという。何億でも一瞬で求まる。

## 仕組み

1. n と k を p 進数の桁に分ける
2. 桁ごとに C(n の桁, k の桁) を求める
3. 全部を掛けて余りを取る。1 つでも k の桁が大きければ 0

## 特性・トレードオフ

- **計算量**: 桁の数だけの小さい計算
- **絵になる事実**: パスカルの三角形を p で割った余りで塗ると、フラクタルになる
- **条件**: p が素数。素数のべきのときは工夫がいる

## 実装例

`lucasBinomial(1000,300,13)` の結果は `10`(図と同じ入力)。

```python
def small_binomial(n: int, k: int, p: int) -> int:
    if k > n:
        return 0
    row = [0] * (n + 1)
    row[0] = 1
    for i in range(1, n + 1):
        for j in range(i, 0, -1):
            row[j] = (row[j] + row[j - 1]) % p
    return row[k]


def lucas_binomial(n: int, k: int, p: int) -> int:
    a = n
    b = k
    out = 1
    while a > 0 or b > 0:
        x = a % p
        y = b % p
        c = small_binomial(x, y, p)
        out = out * c % p
        a = a // p
        b = b // p
    return out
```

```typescript
function smallBinomial(n: number, k: number, p: number): number {
  if (k > n) {
    return 0;
  }
  const row = Array<number>(n + 1).fill(0);
  row[0] = 1;
  for (let i = 1; i <= n; i++) {
    for (let j = i; j > 0; j--) {
      row[j] = (row[j] + row[j - 1]) % p;
    }
  }
  return row[k];
}

function lucasBinomial(n: number, k: number, p: number): number {
  let a = n;
  let b = k;
  let out = 1;
  while (a > 0 || b > 0) {
    const x = a % p;
    const y = b % p;
    const c = smallBinomial(x, y, p);
    out = out * c % p;
    a = Math.floor(a / p);
    b = Math.floor(b / p);
  }
  return out;
}
```

```cpp
#include <vector>

int smallBinomial(int n, int k, int p) {
    if (k > n) {
        return 0;
    }
    std::vector<int> row(n + 1, 0);
    row[0] = 1;
    for (int i = 1; i <= n; i++) {
        for (int j = i; j > 0; j--) {
            row[j] = (row[j] + row[j - 1]) % p;
        }
    }
    return row[k];
}

int lucasBinomial(int n, int k, int p) {
    int a = n;
    int b = k;
    int out = 1;
    while (a > 0 || b > 0) {
        int x = a % p;
        int y = b % p;
        int c = smallBinomial(x, y, p);
        out = out * c % p;
        a = a / p;
        b = b / p;
    }
    return out;
}
```

```rust
fn small_binomial(n: i32, k: i32, p: i32) -> i32 {
    if k > n {
        return 0;
    }
    let mut row = vec![0; (n + 1) as usize];
    row[0] = 1;
    for i in 1..=n {
        for j in (1..=i).rev() {
            row[j as usize] = (row[j as usize] + row[(j - 1) as usize]) % p;
        }
    }
    row[k as usize]
}

fn lucas_binomial(n: i32, k: i32, p: i32) -> i32 {
    let mut a = n;
    let mut b = k;
    let mut out: i32 = 1;
    while a > 0 || b > 0 {
        let x = a % p;
        let y = b % p;
        let c = small_binomial(x, y, p);
        out = out * c % p;
        a = a / p;
        b = b / p;
    }
    out
}
```

```csharp
static int SmallBinomial(int n, int k, int p)
{
    if (k > n)
    {
        return 0;
    }
    List<int> row = Enumerable.Repeat(0, n + 1).ToList();
    row[0] = 1;
    for (int i = 1; i <= n; i++)
    {
        for (int j = i; j > 0; j--)
        {
            row[j] = (row[j] + row[j - 1]) % p;
        }
    }
    return row[k];
}

static int LucasBinomial(int n, int k, int p)
{
    int a = n;
    int b = k;
    int @out = 1;
    while (a > 0 || b > 0)
    {
        int x = a % p;
        int y = b % p;
        int c = SmallBinomial(x, y, p);
        @out = @out * c % p;
        a = a / p;
        b = b / p;
    }
    return @out;
}
```
