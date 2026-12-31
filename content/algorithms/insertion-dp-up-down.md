---
name: 挿入 DP(大小の並びに合う順列)
category: 動的計画法
subcategory: 数列・部分列
complexity: O(n²)
summary: 「上がる・下がる」の指示に合う 1〜n の並べ方が何通りあるかを、最後の数が「いま何番目に大きいか」だけを覚えて数える。
---

## 概要

順列を数えるとき、使った数を全部覚えると 2 の n 乗になる。だが、大小だけが問題なら、本当の値はいらない。「これまで並べた中で、下から何番目か」だけ覚え、新しい数を入れるたびに番号をずらすと考えればよい。1881 年にアンドレが調べたジグザグの順列の数も、この考えで求まる。

## 仕組み

1. 表[j] = 最後の数が、並べた中で下から j 番目である通り数
2. 「上がる」なら、前の順位が新しい順位より下のものを全部足す
3. 「下がる」なら、前の順位が新しい順位以上のものを全部足す
4. 足し算をためておけば、1 か所が 1 回で済む

## 特性・トレードオフ

- **入れ直しの考え**: 新しい数を j 番目に入れると、それ以上の数が 1 つずつ上がる

## 実装例

`countPerms([1,0,1,1,0])` の結果は `40`(図と同じ入力)。

```python
def count_perms(up: list[int]) -> int:
    n = len(up) + 1
    all = [[0] * n for _ in range(n)]
    all[0][0] = 1
    for i in range(1, n):
        for j in range(i + 1):
            from_ = 0
            to = j
            if up[i - 1] == 0:
                from_ = j
                to = i
            for k in range(from_, to):
                all[i][j] += all[i - 1][k]
    return sum(all[n - 1])
```

```typescript
function countPerms(up: number[]): number {
  const n = up.length + 1;
  const all = Array.from({ length: n }, () => Array<number>(n).fill(0));
  all[0][0] = 1;
  for (let i = 1; i < n; i++) {
    for (let j = 0; j <= i; j++) {
      let from = 0;
      let to = j;
      if (up[i - 1] === 0) {
        from = j;
        to = i;
      }
      for (let k = from; k < to; k++) {
        all[i][j] += all[i - 1][k];
      }
    }
  }
  return all[n - 1].reduce((s, x) => s + x, 0);
}
```

```cpp
#include <numeric>
#include <vector>

int countPerms(const std::vector<int>& up) {
    int n = (int)up.size() + 1;
    std::vector<std::vector<int>> all(n, std::vector<int>(n, 0));
    all[0][0] = 1;
    for (int i = 1; i < n; i++) {
        for (int j = 0; j <= i; j++) {
            int from = 0;
            int to = j;
            if (up[i - 1] == 0) {
                from = j;
                to = i;
            }
            for (int k = from; k < to; k++) {
                all[i][j] += all[i - 1][k];
            }
        }
    }
    return std::accumulate(all[n - 1].begin(), all[n - 1].end(), 0);
}
```

```rust
fn count_perms(up: &[i32]) -> i32 {
    let n = up.len() as i32 + 1;
    let mut all = vec![vec![0; n as usize]; n as usize];
    all[0][0] = 1;
    for i in 1..n {
        for j in 0..=i {
            let mut from: i32 = 0;
            let mut to = j;
            if up[(i - 1) as usize] == 0 {
                from = j;
                to = i;
            }
            for k in from..to {
                all[i as usize][j as usize] += all[(i - 1) as usize][k as usize];
            }
        }
    }
    all[(n - 1) as usize].iter().sum::<i32>()
}
```

```csharp
static int CountPerms(List<int> up)
{
    int n = up.Count + 1;
    List<List<int>> all = Enumerable.Range(0, n).Select(_ => Enumerable.Repeat(0, n).ToList()).ToList();
    all[0][0] = 1;
    for (int i = 1; i < n; i++)
    {
        for (int j = 0; j <= i; j++)
        {
            int from = 0;
            int to = j;
            if (up[i - 1] == 0)
            {
                from = j;
                to = i;
            }
            for (int k = from; k < to; k++)
            {
                all[i][j] += all[i - 1][k];
            }
        }
    }
    return all[n - 1].Sum();
}
```
