---
name: 動的計画法によるステレオマッチング
category: コンピュータビジョン
subcategory: セグメンテーション・追跡
complexity: O(幅²)
summary: 左右の写真の 1 行を、順番を守りながら対応させ、ずれから奥行きを求める。
---

## 概要

人は左右の目の見え方のずれから奥行きを感じる。写真でも、同じ物が何画素ずれているかが分かれば距離が計算できる。1 画素ずつ独立に探すと間違いが多いので、「左右で並び順は変わらない」という性質を使い、行全体でいちばんよい対応を求める。

## 仕組み

1. 左の i 番までと右の j 番までの、最小の費用を表に書く
2. 対応させる(明るさの差)、左だけにある、右だけにある、の 3 通りから選ぶ
3. 最後から戻って、対応とずれを取り出す

## 特性・トレードオフ

- **計算量**: 1 行につき、幅の 2 乗
- **奥行き**: ずれが大きいほど近い

## 実装例

`stereo([2,2,9,8,3,3,5,5],[2,9,8,3,3,3,5,5],2)` の結果は `[-1,1,1,1,0,0,0,0]`(図と同じ入力)。

```python
def stereo(left: list[int], right: list[int], skip: int) -> list[int]:
    n = len(left)
    d = [[0] * (n + 1) for _ in range(n + 1)]
    out = [-1] * n
    for i in range(1, n + 1):
        d[i][0] = i * skip
        d[0][i] = i * skip
    for i in range(1, n + 1):
        for j in range(1, n + 1):
            both = d[i - 1][j - 1] + abs(left[i - 1] - right[j - 1])
            d[i][j] = min(both, min(d[i - 1][j], d[i][j - 1]) + skip)
    i = n
    j = n
    while i > 0 and j > 0:
        if d[i][j] == d[i - 1][j - 1] + abs(left[i - 1] - right[j - 1]):
            out[i - 1] = i - j
            i -= 1
            j -= 1
        elif d[i][j] == d[i - 1][j] + skip:
            i -= 1
        else:
            j -= 1
    return out
```

```typescript
function stereo(left: number[], right: number[], skip: number): number[] {
  const n = left.length;
  const d = Array.from({ length: n + 1 }, () => Array<number>(n + 1).fill(0));
  const out = Array<number>(n).fill(-1);
  for (let i = 1; i <= n; i++) {
    d[i][0] = i * skip;
    d[0][i] = i * skip;
  }
  for (let i = 1; i <= n; i++) {
    for (let j = 1; j <= n; j++) {
      const both = d[i - 1][j - 1] + Math.abs(left[i - 1] - right[j - 1]);
      d[i][j] = Math.min(both, Math.min(d[i - 1][j], d[i][j - 1]) + skip);
    }
  }
  let i = n;
  let j = n;
  while (i > 0 && j > 0) {
    if (d[i][j] === d[i - 1][j - 1] + Math.abs(left[i - 1] - right[j - 1])) {
      out[i - 1] = i - j;
      i--;
      j--;
    } else if (d[i][j] === d[i - 1][j] + skip) {
      i--;
    } else {
      j--;
    }
  }
  return out;
}
```

```cpp
#include <algorithm>
#include <cmath>
#include <vector>

std::vector<int> stereo(const std::vector<int>& left, const std::vector<int>& right, int skip) {
    int n = (int)left.size();
    std::vector<std::vector<int>> d(n + 1, std::vector<int>(n + 1, 0));
    std::vector<int> out(n, -1);
    for (int i = 1; i <= n; i++) {
        d[i][0] = i * skip;
        d[0][i] = i * skip;
    }
    for (int i = 1; i <= n; i++) {
        for (int j = 1; j <= n; j++) {
            int both = d[i - 1][j - 1] + std::abs(left[i - 1] - right[j - 1]);
            d[i][j] = std::min(both, std::min(d[i - 1][j], d[i][j - 1]) + skip);
        }
    }
    int i = n;
    int j = n;
    while (i > 0 && j > 0) {
        if (d[i][j] == d[i - 1][j - 1] + std::abs(left[i - 1] - right[j - 1])) {
            out[i - 1] = i - j;
            i--;
            j--;
        } else if (d[i][j] == d[i - 1][j] + skip) {
            i--;
        } else {
            j--;
        }
    }
    return out;
}
```

```rust
fn stereo(left: &[i32], right: &[i32], skip: i32) -> Vec<i32> {
    let n = left.len() as i32;
    let mut d = vec![vec![0; (n + 1) as usize]; (n + 1) as usize];
    let mut out = vec![-1; n as usize];
    for i in 1..=n {
        d[i as usize][0] = i * skip;
        d[0][i as usize] = i * skip;
    }
    for i in 1..=n {
        for j in 1..=n {
            let both = d[(i - 1) as usize][(j - 1) as usize] + (left[(i - 1) as usize] - right[(j - 1) as usize]).abs();
            d[i as usize][j as usize] = both.min(d[(i - 1) as usize][j as usize].min(d[i as usize][(j - 1) as usize]) + skip);
        }
    }
    let mut i = n;
    let mut j = n;
    while i > 0 && j > 0 {
        if d[i as usize][j as usize] == d[(i - 1) as usize][(j - 1) as usize] + (left[(i - 1) as usize] - right[(j - 1) as usize]).abs() {
            out[(i - 1) as usize] = i - j;
            i -= 1;
            j -= 1;
        } else if d[i as usize][j as usize] == d[(i - 1) as usize][j as usize] + skip {
            i -= 1;
        } else {
            j -= 1;
        }
    }
    out
}
```

```csharp
static List<int> Stereo(List<int> left, List<int> right, int skip)
{
    int n = left.Count;
    List<List<int>> d = Enumerable.Range(0, n + 1).Select(_ => Enumerable.Repeat(0, n + 1).ToList()).ToList();
    List<int> @out = Enumerable.Repeat(-1, n).ToList();
    for (int i2 = 1; i2 <= n; i2++)
    {
        d[i2][0] = i2 * skip;
        d[0][i2] = i2 * skip;
    }
    for (int i2 = 1; i2 <= n; i2++)
    {
        for (int j2 = 1; j2 <= n; j2++)
        {
            int both = d[i2 - 1][j2 - 1] + Math.Abs(left[i2 - 1] - right[j2 - 1]);
            d[i2][j2] = Math.Min(both, Math.Min(d[i2 - 1][j2], d[i2][j2 - 1]) + skip);
        }
    }
    int i = n;
    int j = n;
    while (i > 0 && j > 0)
    {
        if (d[i][j] == d[i - 1][j - 1] + Math.Abs(left[i - 1] - right[j - 1]))
        {
            @out[i - 1] = i - j;
            i--;
            j--;
        }
        else if (d[i][j] == d[i - 1][j] + skip)
        {
            i--;
        }
        else
        {
            j--;
        }
    }
    return @out;
}
```
