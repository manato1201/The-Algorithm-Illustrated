---
name: 交換ソート
category: ソート
subcategory: 比較ベース
complexity: O(n²)
summary: 前から 1 か所ずつ決めていき、後ろにもっと小さい値があれば、その場で交換するソート。
---

## 概要

選択ソートと似ているが、最小の位置を覚えておかず、見つけるたびに交換してしまう。バブルソートと混同されやすいが、比べる相手は隣ではなく「いま決めたい場所」の値。変数が少なく、最も短く書けるソートの一つ。

## 仕組み

1. 場所 i を先頭から順に選ぶ
2. i より後ろの値を順に見て、i の値より小さければその場で入れ替える
3. 最後まで見ると、i に残った値が残りの中の最小になる

## 特性・トレードオフ

- **計算量**: 比較は必ず n(n−1)/2 回
- **交換の回数**: 選択ソート(多くても n−1 回)より、ずっと多くなる
- **安定性**: 離れた値を入れ替えるので、安定ではない

## 実装例

`exchangeSort([5,2,8,1,9,4])` の結果は `[1,2,4,5,8,9]`(図と同じ入力)。

```python
def exchange_sort(a: list[int]) -> list[int]:
    a = a[:]
    n = len(a)
    for i in range(n - 1):
        for j in range(i + 1, n):
            flip = a[j] < a[i]
            if flip:
                a[i], a[j] = a[j], a[i]
    return a
```

```typescript
function exchangeSort(a: number[]): number[] {
  a = [...a];
  const n = a.length;
  for (let i = 0; i < n - 1; i++) {
    for (let j = i + 1; j < n; j++) {
      const flip = a[j] < a[i];
      if (flip) {
        [a[i], a[j]] = [a[j], a[i]];
      }
    }
  }
  return a;
}
```

```cpp
#include <utility>
#include <vector>

std::vector<int> exchangeSort(std::vector<int> a) {
    int n = (int)a.size();
    for (int i = 0; i < n - 1; i++) {
        for (int j = i + 1; j < n; j++) {
            bool flip = a[j] < a[i];
            if (flip) {
                std::swap(a[i], a[j]);
            }
        }
    }
    return a;
}
```

```rust
fn exchange_sort(a: &[i32]) -> Vec<i32> {
    let mut a = a.to_vec();
    let n = a.len() as i32;
    for i in 0..n - 1 {
        for j in i + 1..n {
            let flip = a[j as usize] < a[i as usize];
            if flip {
                a.swap(i as usize, j as usize);
            }
        }
    }
    a
}
```

```csharp
static List<int> ExchangeSort(List<int> a)
{
    a = new List<int>(a);
    int n = a.Count;
    for (int i = 0; i < n - 1; i++)
    {
        for (int j = i + 1; j < n; j++)
        {
            bool flip = a[j] < a[i];
            if (flip)
            {
                (a[i], a[j]) = (a[j], a[i]);
            }
        }
    }
    return a;
}
```
