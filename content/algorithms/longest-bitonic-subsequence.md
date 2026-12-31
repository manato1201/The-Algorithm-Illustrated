---
name: 最長の山形部分列
category: 動的計画法
subcategory: 数列・部分列
complexity: O(n²)
summary: 増えてから減る(山の形の)最も長い部分列を求める。
---

## 概要

「増え続ける」だけの問題を少し広げたもの。頂上をどこにするかを決めると、左側は「そこで終わる増加列」、右側は「そこから始まる減少列」に分かれる。左からと右からの表を 2 枚作って、頂上で合わせる。

## 仕組み

1. 左から「そこで終わる最長の増加列」を求める
2. 右から「そこから始まる最長の減少列」を求める
3. 頂上ごとに 2 つを足して 1 を引き、最大を取る

## 特性・トレードオフ

- **計算量**: O(n²)。二分探索を使えば O(n log n)
- **1 を引く理由**: 頂上を 2 回数えているから
- **応用**: 並べ替えて山形の列にするとき、取り除く最少の人数

## 実装例

`longestBitonic([2,5,3,8,9,4,6,1])` の結果は `6`(図と同じ入力)。

```python
def longest_bitonic(a: list[int]) -> int:
    n = len(a)
    up = [1] * n
    down = [1] * n
    for i in range(n):
        for j in range(i):
            if a[j] < a[i]:
                up[i] = max(up[i], up[j] + 1)
    for i in range(n - 1, -1, -1):
        for j in range(i + 1, n):
            if a[j] < a[i]:
                down[i] = max(down[i], down[j] + 1)
    best = 0
    for i in range(n):
        total = up[i] + down[i] - 1
        best = max(best, total)
    return best
```

```typescript
function longestBitonic(a: number[]): number {
  const n = a.length;
  const up = Array<number>(n).fill(1);
  const down = Array<number>(n).fill(1);
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < i; j++) {
      if (a[j] < a[i]) {
        up[i] = Math.max(up[i], up[j] + 1);
      }
    }
  }
  for (let i = n - 1; i >= 0; i--) {
    for (let j = i + 1; j < n; j++) {
      if (a[j] < a[i]) {
        down[i] = Math.max(down[i], down[j] + 1);
      }
    }
  }
  let best = 0;
  for (let i = 0; i < n; i++) {
    const total = up[i] + down[i] - 1;
    best = Math.max(best, total);
  }
  return best;
}
```

```cpp
#include <algorithm>
#include <vector>

int longestBitonic(const std::vector<int>& a) {
    int n = (int)a.size();
    std::vector<int> up(n, 1);
    std::vector<int> down(n, 1);
    for (int i = 0; i < n; i++) {
        for (int j = 0; j < i; j++) {
            if (a[j] < a[i]) {
                up[i] = std::max(up[i], up[j] + 1);
            }
        }
    }
    for (int i = n - 1; i >= 0; i--) {
        for (int j = i + 1; j < n; j++) {
            if (a[j] < a[i]) {
                down[i] = std::max(down[i], down[j] + 1);
            }
        }
    }
    int best = 0;
    for (int i = 0; i < n; i++) {
        int total = up[i] + down[i] - 1;
        best = std::max(best, total);
    }
    return best;
}
```

```rust
fn longest_bitonic(a: &[i32]) -> i32 {
    let n = a.len() as i32;
    let mut up = vec![1; n as usize];
    let mut down = vec![1; n as usize];
    for i in 0..n {
        for j in 0..i {
            if a[j as usize] < a[i as usize] {
                up[i as usize] = up[i as usize].max(up[j as usize] + 1);
            }
        }
    }
    for i in (0..=n - 1).rev() {
        for j in i + 1..n {
            if a[j as usize] < a[i as usize] {
                down[i as usize] = down[i as usize].max(down[j as usize] + 1);
            }
        }
    }
    let mut best: i32 = 0;
    for i in 0..n {
        let total = up[i as usize] + down[i as usize] - 1;
        best = best.max(total);
    }
    best
}
```

```csharp
static int LongestBitonic(List<int> a)
{
    int n = a.Count;
    List<int> up = Enumerable.Repeat(1, n).ToList();
    List<int> down = Enumerable.Repeat(1, n).ToList();
    for (int i = 0; i < n; i++)
    {
        for (int j = 0; j < i; j++)
        {
            if (a[j] < a[i])
            {
                up[i] = Math.Max(up[i], up[j] + 1);
            }
        }
    }
    for (int i = n - 1; i >= 0; i--)
    {
        for (int j = i + 1; j < n; j++)
        {
            if (a[j] < a[i])
            {
                down[i] = Math.Max(down[i], down[j] + 1);
            }
        }
    }
    int best = 0;
    for (int i = 0; i < n; i++)
    {
        int total = up[i] + down[i] - 1;
        best = Math.Max(best, total);
    }
    return best;
}
```
