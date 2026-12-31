---
name: ベルの三角形(分け方の総数)
category: 動的計画法
subcategory: 数列・部分列
complexity: O(n²)
summary: n 人を好きな数の組に分ける方法の総数を、前の行の右端を次の行の先頭へ写し、足し算だけで作る。
---

## 概要

組の数を決めずに分ける方法の総数は、1, 2, 5, 15, 52 と増える。日本では、室町時代から続く香道の「源氏香」で、5 つの香の同じ・違うの組が 52 通りになり、源氏物語の巻の名前を当てていた。1930 年代にベルがこの数をくわしく調べ、名前が付いた。三角形なら足し算だけで求まる。

## 仕組み

1. 先頭の行に 1 を書く
2. 次の行の先頭に、前の行の右端を写す
3. 左の数と、その上の数を足して、右に書く
4. 行の先頭が、ベル数

## 特性・トレードオフ

- **増え方**: 10 人で 115975 通り、15 人で 13 億通りを超える
- **関係**: スターリング数の横の合計と同じ

## 実装例

`bell(6)` の結果は `[1,1,2,5,15,52]`(図と同じ入力)。

```python
def bell(n: int) -> list[int]:
    t = [[0] * n for _ in range(n)]
    out = [1]
    t[0][0] = 1
    for i in range(1, n):
        t[i][0] = t[i - 1][i - 1]
        out.append(t[i][0])
        for j in range(1, i + 1):
            t[i][j] = t[i][j - 1] + t[i - 1][j - 1]
    return out
```

```typescript
function bell(n: number): number[] {
  const t = Array.from({ length: n }, () => Array<number>(n).fill(0));
  const out = [1];
  t[0][0] = 1;
  for (let i = 1; i < n; i++) {
    t[i][0] = t[i - 1][i - 1];
    out.push(t[i][0]);
    for (let j = 1; j <= i; j++) {
      t[i][j] = t[i][j - 1] + t[i - 1][j - 1];
    }
  }
  return out;
}
```

```cpp
#include <vector>

std::vector<int> bell(int n) {
    std::vector<std::vector<int>> t(n, std::vector<int>(n, 0));
    std::vector<int> out = {1};
    t[0][0] = 1;
    for (int i = 1; i < n; i++) {
        t[i][0] = t[i - 1][i - 1];
        out.push_back(t[i][0]);
        for (int j = 1; j <= i; j++) {
            t[i][j] = t[i][j - 1] + t[i - 1][j - 1];
        }
    }
    return out;
}
```

```rust
fn bell(n: i32) -> Vec<i32> {
    let mut t = vec![vec![0; n as usize]; n as usize];
    let mut out = vec![1];
    t[0][0] = 1;
    for i in 1..n {
        t[i as usize][0] = t[(i - 1) as usize][(i - 1) as usize];
        out.push(t[i as usize][0]);
        for j in 1..=i {
            t[i as usize][j as usize] = t[i as usize][(j - 1) as usize] + t[(i - 1) as usize][(j - 1) as usize];
        }
    }
    out
}
```

```csharp
static List<int> Bell(int n)
{
    List<List<int>> t = Enumerable.Range(0, n).Select(_ => Enumerable.Repeat(0, n).ToList()).ToList();
    var @out = new List<int> { 1 };
    t[0][0] = 1;
    for (int i = 1; i < n; i++)
    {
        t[i][0] = t[i - 1][i - 1];
        @out.Add(t[i][0]);
        for (int j = 1; j <= i; j++)
        {
            t[i][j] = t[i][j - 1] + t[i - 1][j - 1];
        }
    }
    return @out;
}
```
