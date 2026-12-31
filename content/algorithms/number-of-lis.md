---
name: 最長増加部分列の個数
category: 動的計画法
subcategory: 数列・部分列
complexity: O(n²)
summary: 最も長い増加部分列が、何通りあるかを数える。
---

## 概要

長さだけの表に「その長さになる通り数」の表を並べる。もっと長い列が見つかったら通り数を写し、同じ長さなら足す。「最適な値」と「その数」を同時に持つ、数え上げの基本の形。

## 仕組み

1. 場所ごとに、長さ 1・1 通りから始める
2. 前の数につなぐと長くなるなら、長さと通り数を写す
3. 同じ長さになるなら、通り数を足す
4. 最長の場所の通り数を全部足す

## 特性・トレードオフ

- **計算量**: O(n²)。フェニック木を使えば O(n log n)
- **同じ考え**: 最短路の数え上げ、編集のしかたの数
- **注意**: 数の並びが同じでも、場所が違えば別に数える

## 実装例

`countLis([1,3,5,4,7,6,8])` の結果は `4`(図と同じ入力)。

```python
def count_lis(a: list[int]) -> int:
    n = len(a)
    len_ = [1] * n
    ways = [1] * n
    for i in range(n):
        for j in range(i):
            if a[j] >= a[i]:
                continue
            if len_[j] + 1 > len_[i]:
                len_[i] = len_[j] + 1
                ways[i] = ways[j]
            elif len_[j] + 1 == len_[i]:
                ways[i] += ways[j]
    best = max(len_)
    total = 0
    for i in range(n):
        if len_[i] == best:
            total += ways[i]
    return total
```

```typescript
function countLis(a: number[]): number {
  const n = a.length;
  const len = Array<number>(n).fill(1);
  const ways = Array<number>(n).fill(1);
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < i; j++) {
      if (a[j] >= a[i]) {
        continue;
      }
      if (len[j] + 1 > len[i]) {
        len[i] = len[j] + 1;
        ways[i] = ways[j];
      } else if (len[j] + 1 === len[i]) {
        ways[i] += ways[j];
      }
    }
  }
  const best = Math.max(...len);
  let total = 0;
  for (let i = 0; i < n; i++) {
    if (len[i] === best) {
      total += ways[i];
    }
  }
  return total;
}
```

```cpp
#include <algorithm>
#include <vector>

int countLis(const std::vector<int>& a) {
    int n = (int)a.size();
    std::vector<int> len(n, 1);
    std::vector<int> ways(n, 1);
    for (int i = 0; i < n; i++) {
        for (int j = 0; j < i; j++) {
            if (a[j] >= a[i]) {
                continue;
            }
            if (len[j] + 1 > len[i]) {
                len[i] = len[j] + 1;
                ways[i] = ways[j];
            } else if (len[j] + 1 == len[i]) {
                ways[i] += ways[j];
            }
        }
    }
    int best = *std::max_element(len.begin(), len.end());
    int total = 0;
    for (int i = 0; i < n; i++) {
        if (len[i] == best) {
            total += ways[i];
        }
    }
    return total;
}
```

```rust
fn count_lis(a: &[i32]) -> i32 {
    let n = a.len() as i32;
    let mut len = vec![1; n as usize];
    let mut ways = vec![1; n as usize];
    for i in 0..n {
        for j in 0..i {
            if a[j as usize] >= a[i as usize] {
                continue;
            }
            if len[j as usize] + 1 > len[i as usize] {
                len[i as usize] = len[j as usize] + 1;
                ways[i as usize] = ways[j as usize];
            } else if len[j as usize] + 1 == len[i as usize] {
                ways[i as usize] += ways[j as usize];
            }
        }
    }
    let best = *len.iter().max().unwrap();
    let mut total: i32 = 0;
    for i in 0..n {
        if len[i as usize] == best {
            total += ways[i as usize];
        }
    }
    total
}
```

```csharp
static int CountLis(List<int> a)
{
    int n = a.Count;
    List<int> len = Enumerable.Repeat(1, n).ToList();
    List<int> ways = Enumerable.Repeat(1, n).ToList();
    for (int i = 0; i < n; i++)
    {
        for (int j = 0; j < i; j++)
        {
            if (a[j] >= a[i])
            {
                continue;
            }
            if (len[j] + 1 > len[i])
            {
                len[i] = len[j] + 1;
                ways[i] = ways[j];
            }
            else if (len[j] + 1 == len[i])
            {
                ways[i] += ways[j];
            }
        }
    }
    int best = len.Max();
    int total = 0;
    for (int i = 0; i < n; i++)
    {
        if (len[i] == best)
        {
            total += ways[i];
        }
    }
    return total;
}
```
