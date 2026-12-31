---
name: 順位ソート
category: ソート
subcategory: 比較ベース
complexity: O(n²)
summary: 自分より小さい値の数を数えると、それがそのまま行き先になるソート。
---

## 概要

「何番目に置けばよいか」は、ほかの値と比べて数えれば分かる。値ごとの計算が独立しているので、値の数だけ計算機があれば、1 回の比較の時間と足し合わせだけで終わる。並列計算の教材としてよく使われる。

## 仕組み

1. 値を 1 つ選び、自分より小さい値の数を数える
2. 同じ値は、自分より前にあるものだけを数える
3. 数えた数の場所に、その値を書く

## 特性・トレードオフ

- **計算量**: 逐次では O(n²)。値ごとに別々の計算機が受け持てば O(n)
- **安定性**: 同じ値の数え方により安定になる
- **場所**: 書き出す先に、もう 1 本の配列が要る

## 実装例

`rankSort([5,3,8,3,1,7])` の結果は `[1,3,3,5,7,8]`(図と同じ入力)。

```python
def rank_sort(a: list[int]) -> list[int]:
    n = len(a)
    out = [0] * n
    for i in range(n):
        rank = 0
        for j in range(n):
            if a[j] < a[i] or a[j] == a[i] and j < i:
                rank += 1
        out[rank] = a[i]
    return out
```

```typescript
function rankSort(a: number[]): number[] {
  const n = a.length;
  const out = Array<number>(n).fill(0);
  for (let i = 0; i < n; i++) {
    let rank = 0;
    for (let j = 0; j < n; j++) {
      if (a[j] < a[i] || a[j] === a[i] && j < i) {
        rank++;
      }
    }
    out[rank] = a[i];
  }
  return out;
}
```

```cpp
#include <vector>

std::vector<int> rankSort(const std::vector<int>& a) {
    int n = (int)a.size();
    std::vector<int> out(n, 0);
    for (int i = 0; i < n; i++) {
        int rank = 0;
        for (int j = 0; j < n; j++) {
            if (a[j] < a[i] || a[j] == a[i] && j < i) {
                rank++;
            }
        }
        out[rank] = a[i];
    }
    return out;
}
```

```rust
fn rank_sort(a: &[i32]) -> Vec<i32> {
    let n = a.len() as i32;
    let mut out = vec![0; n as usize];
    for i in 0..n {
        let mut rank: i32 = 0;
        for j in 0..n {
            if a[j as usize] < a[i as usize] || a[j as usize] == a[i as usize] && j < i {
                rank += 1;
            }
        }
        out[rank as usize] = a[i as usize];
    }
    out
}
```

```csharp
static List<int> RankSort(List<int> a)
{
    int n = a.Count;
    List<int> @out = Enumerable.Repeat(0, n).ToList();
    for (int i = 0; i < n; i++)
    {
        int rank = 0;
        for (int j = 0; j < n; j++)
        {
            if (a[j] < a[i] || a[j] == a[i] && j < i)
            {
                rank++;
            }
        }
        @out[rank] = a[i];
    }
    return @out;
}
```
