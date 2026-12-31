---
name: 順番の付け方の数(トポロジカル順の個数)
category: 動的計画法
subcategory: ナップサック・組合せ最適化
complexity: O(2^n × n)
summary: 「A は B より前」という約束を全部守る並べ方が何通りあるかを、済んだ仕事の組ごとに数える。
---

## 概要

約束を守る並べ方を 1 つ見つけるのは簡単だが、何通りあるかを数えるのはとても難しいことが、1991 年にブライトウェルとウィンクラーによって証明された。それでも、仕事が 20 個くらいまでなら、「何が済んだか」だけを覚えれば、順番の違いをまとめて数えられる。

## 仕組み

1. 何も済んでいない状態を 1 通りとする
2. 済んだ組 S に、次の仕事 v を足せるか調べる
3. v の前にやる仕事が全部 S に入っていれば、S ∪ {v} に通り数を足す
4. 全部済んだ組の数が答え

## 特性・トレードオフ

- **n! との差**: 順番を忘れるので、2 の n 乗で済む
- **応用**: 部分的な順位から、本当の順位を見積もる

## 実装例

`countOrders(5,[[0,2],[1,2],[1,3],[2,4]])` の結果は `7`(図と同じ入力)。

```python
def count_orders(n: int, rules: list[list[int]]) -> int:
    need = [0] * n
    ways = [0] * (1 << n)
    for a, b in rules:
        need[b] |= 1 << a
    ways[0] = 1
    for s in range(1 << n):
        if ways[s] == 0:
            continue
        for v in range(n):
            if s >> v & 1 == 1:
                continue
            if need[v] & s != need[v]:
                continue
            ways[s | 1 << v] += ways[s]
    return ways[(1 << n) - 1]
```

```typescript
function countOrders(n: number, rules: number[][]): number {
  const need = Array<number>(n).fill(0);
  const ways = Array<number>(1 << n).fill(0);
  for (const [a, b] of rules) {
    need[b] |= 1 << a;
  }
  ways[0] = 1;
  for (let s = 0; s < 1 << n; s++) {
    if (ways[s] === 0) {
      continue;
    }
    for (let v = 0; v < n; v++) {
      if ((s >> v & 1) === 1) {
        continue;
      }
      if ((need[v] & s) !== need[v]) {
        continue;
      }
      ways[s | 1 << v] += ways[s];
    }
  }
  return ways[(1 << n) - 1];
}
```

```cpp
#include <vector>

int countOrders(int n, const std::vector<std::vector<int>>& rules) {
    std::vector<int> need(n, 0);
    std::vector<int> ways(1 << n, 0);
    for (const auto& item : rules) {
        int a = item[0], b = item[1];
        need[b] |= 1 << a;
    }
    ways[0] = 1;
    for (int s = 0; s < 1 << n; s++) {
        if (ways[s] == 0) {
            continue;
        }
        for (int v = 0; v < n; v++) {
            if ((s >> v & 1) == 1) {
                continue;
            }
            if ((need[v] & s) != need[v]) {
                continue;
            }
            ways[s | 1 << v] += ways[s];
        }
    }
    return ways[(1 << n) - 1];
}
```

```rust
fn count_orders(n: i32, rules: &[Vec<i32>]) -> i32 {
    let mut need = vec![0; n as usize];
    let mut ways = vec![0; (1 << n) as usize];
    for item in rules {
        let (a, b) = (item[0], item[1]);
        need[b as usize] |= 1 << a;
    }
    ways[0] = 1;
    for s in 0..1 << n {
        if ways[s as usize] == 0 {
            continue;
        }
        for v in 0..n {
            if s >> v & 1 == 1 {
                continue;
            }
            if need[v as usize] & s != need[v as usize] {
                continue;
            }
            ways[(s | 1 << v) as usize] += ways[s as usize];
        }
    }
    ways[((1 << n) - 1) as usize]
}
```

```csharp
static int CountOrders(int n, List<List<int>> rules)
{
    List<int> need = Enumerable.Repeat(0, n).ToList();
    List<int> ways = Enumerable.Repeat(0, 1 << n).ToList();
    foreach (var item in rules)
    {
        int a = item[0], b = item[1];
        need[b] |= 1 << a;
    }
    ways[0] = 1;
    for (int s = 0; s < 1 << n; s++)
    {
        if (ways[s] == 0)
        {
            continue;
        }
        for (int v = 0; v < n; v++)
        {
            if ((s >> v & 1) == 1)
            {
                continue;
            }
            if ((need[v] & s) != need[v])
            {
                continue;
            }
            ways[s | 1 << v] += ways[s];
        }
    }
    return ways[(1 << n) - 1];
}
```
