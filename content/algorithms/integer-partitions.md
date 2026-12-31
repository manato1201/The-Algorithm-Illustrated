---
name: 分割数(和に分ける数え方)
category: 動的計画法
subcategory: 数列・部分列
complexity: O(n²)
summary: "5 = 4+1 = 3+2 = … のように、順番を気にせず、正の数の和に分ける方法が何通りあるかを数える。"
---

## 概要

1748 年、オイラーが母関数という道具でこの数を調べた。1918 年にはハーディとラマヌジャンが、大きな n でもほぼ正確に当たる式を見つけて世界を驚かせた。計算そのものは、使ってよい数を 1、2、3 と増やしていくだけで、足し算だけで進む。

## 仕組み

1. 使ってよい数が何もないときは、0 だけが 1 通り
2. 数 k を使ってよいことにする
3. 作る数 m の小さい方から、m − k の通り数を足す
4. k = n まで行う

## 特性・トレードオフ

- **順番を区別するなら**: 2 の (n − 1) 乗通り
- **同じ数を 1 回だけにするなら**: m を大きい方から足す

## 実装例

`partitions(7)` の結果は `15`(図と同じ入力)。

```python
def partitions(n: int) -> int:
    ways = [0] * (n + 1)
    ways[0] = 1
    for k in range(1, n + 1):
        for m in range(k, n + 1):
            ways[m] += ways[m - k]
    return ways[n]
```

```typescript
function partitions(n: number): number {
  const ways = Array<number>(n + 1).fill(0);
  ways[0] = 1;
  for (let k = 1; k <= n; k++) {
    for (let m = k; m <= n; m++) {
      ways[m] += ways[m - k];
    }
  }
  return ways[n];
}
```

```cpp
#include <vector>

int partitions(int n) {
    std::vector<int> ways(n + 1, 0);
    ways[0] = 1;
    for (int k = 1; k <= n; k++) {
        for (int m = k; m <= n; m++) {
            ways[m] += ways[m - k];
        }
    }
    return ways[n];
}
```

```rust
fn partitions(n: i32) -> i32 {
    let mut ways = vec![0; (n + 1) as usize];
    ways[0] = 1;
    for k in 1..=n {
        for m in k..=n {
            ways[m as usize] += ways[(m - k) as usize];
        }
    }
    ways[n as usize]
}
```

```csharp
static int Partitions(int n)
{
    List<int> ways = Enumerable.Repeat(0, n + 1).ToList();
    ways[0] = 1;
    for (int k = 1; k <= n; k++)
    {
        for (int m = k; m <= n; m++)
        {
            ways[m] += ways[m - k];
        }
    }
    return ways[n];
}
```
