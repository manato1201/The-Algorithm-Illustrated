---
name: 行列累乗
category: 数論・暗号
subcategory: 高速演算
complexity: O(k³ log n)
summary: 漸化式を行列の掛け算に直し、n 番目の値を log n 回の掛け算で求める。
---

## 概要

「前の 3 つを足す」のような漸化式を 10 億番目まで進めたい。1 歩進めることを行列 1 回分の掛け算と見れば、n 歩は行列の n 乗になる。べき乗は 2 乗を繰り返せば速いので、歩数がどれだけ大きくても困らない。

## 仕組み

1. 漸化式を「状態の並び × 行列」の形にする
2. 行列を 2 乗しながら、n の 2 進数の桁が 1 のところだけ掛ける
3. 初めの状態に掛けて答えを読む

## 特性・トレードオフ

- **計算量**: 状態の数 k の 3 乗 × log n
- **使いどころ**: グラフで長さ n の道の数、確率の移り変わり
- **コツ**: 状態に何を入れるかを決めれば、あとは機械的

## 実装例

`tribonacci(10,1000)` の結果は `81`(図と同じ入力)。

```python
def multiply(a: list[list[int]], b: list[list[int]], m: int) -> list[list[int]]:
    n = len(a)
    c = [[0] * n for _ in range(n)]
    for i in range(n):
        for j in range(n):
            for k in range(n):
                c[i][j] = (c[i][j] + a[i][k] * b[k][j]) % m
    return c


def tribonacci(n: int, m: int) -> int:
    base = [[1, 1, 1], [1, 0, 0], [0, 1, 0]]
    acc = [[1, 0, 0], [0, 1, 0], [0, 0, 1]]
    e = n
    while e > 0:
        odd = e % 2 == 1
        if odd:
            acc = multiply(acc, base, m)
        base = multiply(base, base, m)
        e = e // 2
    return acc[2][0]
```

```typescript
function multiply(a: number[][], b: number[][], m: number): number[][] {
  const n = a.length;
  const c = Array.from({ length: n }, () => Array<number>(n).fill(0));
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      for (let k = 0; k < n; k++) {
        c[i][j] = (c[i][j] + a[i][k] * b[k][j]) % m;
      }
    }
  }
  return c;
}

function tribonacci(n: number, m: number): number {
  let base: number[][] = [[1, 1, 1], [1, 0, 0], [0, 1, 0]];
  let acc: number[][] = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
  let e = n;
  while (e > 0) {
    const odd = e % 2 === 1;
    if (odd) {
      acc = multiply(acc, base, m);
    }
    base = multiply(base, base, m);
    e = Math.floor(e / 2);
  }
  return acc[2][0];
}
```

```cpp
#include <vector>

std::vector<std::vector<int>> multiply(const std::vector<std::vector<int>>& a, const std::vector<std::vector<int>>& b, int m) {
    int n = (int)a.size();
    std::vector<std::vector<int>> c(n, std::vector<int>(n, 0));
    for (int i = 0; i < n; i++) {
        for (int j = 0; j < n; j++) {
            for (int k = 0; k < n; k++) {
                c[i][j] = (c[i][j] + a[i][k] * b[k][j]) % m;
            }
        }
    }
    return c;
}

int tribonacci(int n, int m) {
    std::vector<std::vector<int>> base = {std::vector<int>{1, 1, 1}, std::vector<int>{1, 0, 0}, std::vector<int>{0, 1, 0}};
    std::vector<std::vector<int>> acc = {std::vector<int>{1, 0, 0}, std::vector<int>{0, 1, 0}, std::vector<int>{0, 0, 1}};
    int e = n;
    while (e > 0) {
        bool odd = e % 2 == 1;
        if (odd) {
            acc = multiply(acc, base, m);
        }
        base = multiply(base, base, m);
        e = e / 2;
    }
    return acc[2][0];
}
```

```rust
fn multiply(a: &[Vec<i32>], b: &[Vec<i32>], m: i32) -> Vec<Vec<i32>> {
    let n = a.len() as i32;
    let mut c = vec![vec![0; n as usize]; n as usize];
    for i in 0..n {
        for j in 0..n {
            for k in 0..n {
                c[i as usize][j as usize] = (c[i as usize][j as usize] + a[i as usize][k as usize] * b[k as usize][j as usize]) % m;
            }
        }
    }
    c
}

fn tribonacci(n: i32, m: i32) -> i32 {
    let mut base = vec![vec![1, 1, 1], vec![1, 0, 0], vec![0, 1, 0]];
    let mut acc = vec![vec![1, 0, 0], vec![0, 1, 0], vec![0, 0, 1]];
    let mut e = n;
    while e > 0 {
        let odd = e % 2 == 1;
        if odd {
            acc = multiply(&acc, &base, m);
        }
        base = multiply(&base, &base, m);
        e = e / 2;
    }
    acc[2][0]
}
```

```csharp
static List<List<int>> Multiply(List<List<int>> a, List<List<int>> b, int m)
{
    int n = a.Count;
    List<List<int>> c = Enumerable.Range(0, n).Select(_ => Enumerable.Repeat(0, n).ToList()).ToList();
    for (int i = 0; i < n; i++)
    {
        for (int j = 0; j < n; j++)
        {
            for (int k = 0; k < n; k++)
            {
                c[i][j] = (c[i][j] + a[i][k] * b[k][j]) % m;
            }
        }
    }
    return c;
}

static int Tribonacci(int n, int m)
{
    var @base = new List<List<int>> { new List<int> { 1, 1, 1 }, new List<int> { 1, 0, 0 }, new List<int> { 0, 1, 0 } };
    var acc = new List<List<int>> { new List<int> { 1, 0, 0 }, new List<int> { 0, 1, 0 }, new List<int> { 0, 0, 1 } };
    int e = n;
    while (e > 0)
    {
        bool odd = e % 2 == 1;
        if (odd)
        {
            acc = Multiply(acc, @base, m);
        }
        @base = Multiply(@base, @base, m);
        e = e / 2;
    }
    return acc[2][0];
}
```
