---
name: "2 次元フェニック木"
category: データ構造
subcategory: 区間・累積クエリ構造
complexity: O(log² n)
summary: 表の 1 マスを変えながら、左上からの長方形の和をすぐに答える。
---

## 概要

2 次元の累積和は、1 マス変えると右下を全部直すことになる。フェニック木の中にフェニック木を入れれば、縦も横も「最下位ビットだけ進む」という同じ動きで、どちらも log の回数で済む。

## 仕組み

1. 更新は、行番号と列番号をそれぞれ最下位ビットずつ増やしながら足す
2. 左上からの和は、それぞれ減らしながら足し合わせる
3. 好きな長方形の和は、左上からの和 4 つの足し引き

## 特性・トレードオフ

- **計算量**: 更新も質問も O(log² n)
- **書きやすさ**: 1 次元のループを 2 重にするだけ

## 実装例

`fenwick2d(4,[[1,1,5],[2,0,3],[3,3,7],[0,2,2]],[2,2])` の結果は `10`(図と同じ入力)。

```python
def fenwick2d(n: int, adds: list[list[int]], to: list[int]) -> int:
    tree = [[0] * (n + 1) for _ in range(n + 1)]
    for r, c, v in adds:
        i = r + 1
        while i <= n:
            j = c + 1
            while j <= n:
                tree[i][j] += v
                j += j & -j
            i += i & -i
    sum_ = 0
    i = to[0] + 1
    while i > 0:
        j = to[1] + 1
        while j > 0:
            sum_ += tree[i][j]
            j -= j & -j
        i -= i & -i
    return sum_
```

```typescript
function fenwick2d(n: number, adds: number[][], to: number[]): number {
  const tree = Array.from({ length: n + 1 }, () => Array<number>(n + 1).fill(0));
  for (const [r, c, v] of adds) {
    for (let i = r + 1; i <= n; i += i & -i) {
      for (let j = c + 1; j <= n; j += j & -j) {
        tree[i][j] += v;
      }
    }
  }
  let sum = 0;
  for (let i = to[0] + 1; i > 0; i -= i & -i) {
    for (let j = to[1] + 1; j > 0; j -= j & -j) {
      sum += tree[i][j];
    }
  }
  return sum;
}
```

```cpp
#include <vector>

int fenwick2d(int n, const std::vector<std::vector<int>>& adds, const std::vector<int>& to) {
    std::vector<std::vector<int>> tree(n + 1, std::vector<int>(n + 1, 0));
    for (const auto& item : adds) {
        int r = item[0], c = item[1], v = item[2];
        for (int i = r + 1; i <= n; i += i & -i) {
            for (int j = c + 1; j <= n; j += j & -j) {
                tree[i][j] += v;
            }
        }
    }
    int sum = 0;
    for (int i = to[0] + 1; i > 0; i -= i & -i) {
        for (int j = to[1] + 1; j > 0; j -= j & -j) {
            sum += tree[i][j];
        }
    }
    return sum;
}
```

```rust
fn fenwick2d(n: i32, adds: &[Vec<i32>], to: &[i32]) -> i32 {
    let mut tree = vec![vec![0; (n + 1) as usize]; (n + 1) as usize];
    for item in adds {
        let (r, c, v) = (item[0], item[1], item[2]);
        let mut i = r + 1;
        while i <= n {
            let mut j = c + 1;
            while j <= n {
                tree[i as usize][j as usize] += v;
                j += j & -j;
            }
            i += i & -i;
        }
    }
    let mut sum: i32 = 0;
    let mut i = to[0] + 1;
    while i > 0 {
        let mut j = to[1] + 1;
        while j > 0 {
            sum += tree[i as usize][j as usize];
            j -= j & -j;
        }
        i -= i & -i;
    }
    sum
}
```

```csharp
static int Fenwick2d(int n, List<List<int>> adds, List<int> to)
{
    List<List<int>> tree = Enumerable.Range(0, n + 1).Select(_ => Enumerable.Repeat(0, n + 1).ToList()).ToList();
    foreach (var item in adds)
    {
        int r = item[0], c = item[1], v = item[2];
        for (int i = r + 1; i <= n; i += i & -i)
        {
            for (int j = c + 1; j <= n; j += j & -j)
            {
                tree[i][j] += v;
            }
        }
    }
    int sum = 0;
    for (int i = to[0] + 1; i > 0; i -= i & -i)
    {
        for (int j = to[1] + 1; j > 0; j -= j & -j)
        {
            sum += tree[i][j];
        }
    }
    return sum;
}
```
