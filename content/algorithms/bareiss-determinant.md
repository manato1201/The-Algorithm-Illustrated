---
name: バレイス法(整数の行列式)
category: 数値計算
subcategory: 線形代数計算
complexity: O(n³)
summary: 割り算が必ず割り切れるように消去して、行列式を整数のまま正確に求める。
---

## 概要

整数の行列でも、消去法の途中では分数が出て、小数にすると誤差が入る。1968 年にバレイスが、1 つ前の対角の値で割れば必ず割り切れることを使い、数が大きくなりすぎるのも防いだ。誤差のない計算が必要な場面で使われる。

## 仕組み

1. 対角の値を基準に、右下のマスを「たすき掛け」で計算し直す
2. それを、1 つ前の基準の値で割る(必ず割り切れる)
3. 右下に残った数が行列式

## 特性・トレードオフ

- **計算量**: O(n³) 回の整数の計算
- **長所**: 途中の値も小さな行列式になっていて、意味がある

## 実装例

`bareiss([[2,3,1,5],[1,4,2,0],[3,1,6,2],[4,2,1,3]])` の結果は `-300`(図と同じ入力)。

```python
def bareiss(a: list[list[int]]) -> int:
    n = len(a)
    last = 1
    sign = 1
    m = [row[:] for row in a]
    for k in range(n - 1):
        if m[k][k] == 0:
            p = k + 1
            while p < n and m[p][k] == 0:
                p += 1
            if p == n:
                return 0
            m[p], m[k] = m[k], m[p]
            sign = -sign
        for i in range(k + 1, n):
            for j in range(k + 1, n):
                m[i][j] = (m[i][j] * m[k][k] - m[i][k] * m[k][j]) // last
        for i in range(k + 1, n):
            m[i][k] = 0
        last = m[k][k]
    return sign * m[n - 1][n - 1]
```

```typescript
function bareiss(a: number[][]): number {
  const n = a.length;
  let last = 1;
  let sign = 1;
  const m = a.map((row) => [...row]);
  for (let k = 0; k < n - 1; k++) {
    if (m[k][k] === 0) {
      let p = k + 1;
      while (p < n && m[p][k] === 0) {
        p++;
      }
      if (p === n) {
        return 0;
      }
      [m[p], m[k]] = [m[k], m[p]];
      sign = -sign;
    }
    for (let i = k + 1; i < n; i++) {
      for (let j = k + 1; j < n; j++) {
        m[i][j] = Math.floor((m[i][j] * m[k][k] - m[i][k] * m[k][j]) / last);
      }
    }
    for (let i = k + 1; i < n; i++) {
      m[i][k] = 0;
    }
    last = m[k][k];
  }
  return sign * m[n - 1][n - 1];
}
```

```cpp
#include <utility>
#include <vector>

int bareiss(const std::vector<std::vector<int>>& a) {
    int n = (int)a.size();
    int last = 1;
    int sign = 1;
    std::vector<std::vector<int>> m = a;
    for (int k = 0; k < n - 1; k++) {
        if (m[k][k] == 0) {
            int p = k + 1;
            while (p < n && m[p][k] == 0) {
                p++;
            }
            if (p == n) {
                return 0;
            }
            std::swap(m[p], m[k]);
            sign = -sign;
        }
        for (int i = k + 1; i < n; i++) {
            for (int j = k + 1; j < n; j++) {
                m[i][j] = (m[i][j] * m[k][k] - m[i][k] * m[k][j]) / last;
            }
        }
        for (int i = k + 1; i < n; i++) {
            m[i][k] = 0;
        }
        last = m[k][k];
    }
    return sign * m[n - 1][n - 1];
}
```

```rust
fn bareiss(a: &[Vec<i32>]) -> i32 {
    let n = a.len() as i32;
    let mut last: i32 = 1;
    let mut sign: i32 = 1;
    let mut m = a.to_vec();
    for k in 0..n - 1 {
        if m[k as usize][k as usize] == 0 {
            let mut p = k + 1;
            while p < n && m[p as usize][k as usize] == 0 {
                p += 1;
            }
            if p == n {
                return 0;
            }
            m.swap(p as usize, k as usize);
            sign = -sign;
        }
        for i in k + 1..n {
            for j in k + 1..n {
                m[i as usize][j as usize] = (m[i as usize][j as usize] * m[k as usize][k as usize] - m[i as usize][k as usize] * m[k as usize][j as usize]) / last;
            }
        }
        for i in k + 1..n {
            m[i as usize][k as usize] = 0;
        }
        last = m[k as usize][k as usize];
    }
    sign * m[(n - 1) as usize][(n - 1) as usize]
}
```

```csharp
static int Bareiss(List<List<int>> a)
{
    int n = a.Count;
    int last = 1;
    int sign = 1;
    List<List<int>> m = a.Select(row => new List<int>(row)).ToList();
    for (int k = 0; k < n - 1; k++)
    {
        if (m[k][k] == 0)
        {
            int p = k + 1;
            while (p < n && m[p][k] == 0)
            {
                p++;
            }
            if (p == n)
            {
                return 0;
            }
            (m[p], m[k]) = (m[k], m[p]);
            sign = -sign;
        }
        for (int i = k + 1; i < n; i++)
        {
            for (int j = k + 1; j < n; j++)
            {
                m[i][j] = (m[i][j] * m[k][k] - m[i][k] * m[k][j]) / last;
            }
        }
        for (int i = k + 1; i < n; i++)
        {
            m[i][k] = 0;
        }
        last = m[k][k];
    }
    return sign * m[n - 1][n - 1];
}
```
