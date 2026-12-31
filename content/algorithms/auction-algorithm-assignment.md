---
name: オークション法
category: グラフ
subcategory: 最大流・マッチング
complexity: O(n³ C) 以下
summary: 買い手が値をつり上げて競ることで、価値の合計が最大の割り当てに近づく。
---

## 概要

1 対 1 の割り当てを、せりの形で解く。買い手は「価値 − 値段」が最も良い品に、2 番目との差だけ高い値を付ける。買い手ごとの計算が独立しているので、並列にしやすい。1979 年に Bertsekas が発表した。

## 仕組み

1. まだ品のない買い手を 1 人選ぶ
2. 「価値 − 値段」が 1 番と 2 番の品を調べる
3. 1 番の品の値段を「1 番と 2 番の差 + ε」だけ上げて手に入れる
4. 前の持ち主は、品を失って買い手に戻る

## 特性・トレードオフ

- **正しさ**: 価値が整数で ε < 1/n なら、答えは最適になる
- **ε の役目**: 差が 0 のとき、値が上がらずに止まるのを防ぐ
- **終わり方**: 全員が品を持ったら終わり

## 実装例

`auction([[10,9,4,3],[9,8,3,6],[8,7,5,4],[9,5,6,2]])` の結果は `[1,3,2,0]`(図と同じ入力)。

```python
def auction(value: list[list[int]]) -> list[int]:
    n = len(value)
    price = [0.0] * n
    owner = [-1] * n
    item = [-1] * n
    eps = 0.2
    while -1 in item:
        i = item.index(-1)
        first = -1
        second = -1.0 * 10**9
        best = -1.0 * 10**9
        for j in range(n):
            gain = value[i][j] - price[j]
            if gain > best:
                second = best
                best = gain
                first = j
            elif gain > second:
                second = gain
        price[first] += best - second + eps
        lost = owner[first]
        if lost >= 0:
            item[lost] = -1
        owner[first] = i
        item[i] = first
    return item
```

```typescript
function auction(value: number[][]): number[] {
  const n = value.length;
  const price: number[] = Array<number>(n).fill(0.0);
  const owner = Array<number>(n).fill(-1);
  const item = Array<number>(n).fill(-1);
  const eps = 0.2;
  while (item.includes(-1)) {
    const i = item.indexOf(-1);
    let first = -1;
    let second = -1.0 * 1e9;
    let best = -1.0 * 1e9;
    for (let j = 0; j < n; j++) {
      const gain = value[i][j] - price[j];
      if (gain > best) {
        second = best;
        best = gain;
        first = j;
      } else if (gain > second) {
        second = gain;
      }
    }
    price[first] += best - second + eps;
    const lost = owner[first];
    if (lost >= 0) {
      item[lost] = -1;
    }
    owner[first] = i;
    item[i] = first;
  }
  return item;
}
```

```cpp
#include <algorithm>
#include <vector>

std::vector<int> auction(const std::vector<std::vector<int>>& value) {
    int n = (int)value.size();
    std::vector<double> price(n, 0.0);
    std::vector<int> owner(n, -1);
    std::vector<int> item(n, -1);
    double eps = 0.2;
    while (std::find(item.begin(), item.end(), -1) != item.end()) {
        int i = (int)(std::find(item.begin(), item.end(), -1) - item.begin());
        int first = -1;
        double second = -1.0 * 1000000000;
        double best = -1.0 * 1000000000;
        for (int j = 0; j < n; j++) {
            double gain = value[i][j] - price[j];
            if (gain > best) {
                second = best;
                best = gain;
                first = j;
            } else if (gain > second) {
                second = gain;
            }
        }
        price[first] += best - second + eps;
        int lost = owner[first];
        if (lost >= 0) {
            item[lost] = -1;
        }
        owner[first] = i;
        item[i] = first;
    }
    return item;
}
```

```rust
fn auction(value: &[Vec<i32>]) -> Vec<i32> {
    let n = value.len() as i32;
    let mut price = vec![0.0_f64; n as usize];
    let mut owner = vec![-1; n as usize];
    let mut item = vec![-1; n as usize];
    let eps = 0.2;
    while item.contains(&(-1)) {
        let i = item.iter().position(|v| *v == -1).unwrap() as i32;
        let mut first: i32 = -1;
        let mut second = -1.0 * 1_000_000_000 as f64;
        let mut best = -1.0 * 1_000_000_000 as f64;
        for j in 0..n {
            let gain = value[i as usize][j as usize] as f64 - price[j as usize];
            if gain > best {
                second = best;
                best = gain;
                first = j;
            } else if gain > second {
                second = gain;
            }
        }
        price[first as usize] += best - second + eps;
        let lost = owner[first as usize];
        if lost >= 0 {
            item[lost as usize] = -1;
        }
        owner[first as usize] = i;
        item[i as usize] = first;
    }
    item
}
```

```csharp
static List<int> Auction(List<List<int>> value)
{
    int n = value.Count;
    List<double> price = Enumerable.Repeat(0.0, n).ToList();
    List<int> owner = Enumerable.Repeat(-1, n).ToList();
    List<int> item = Enumerable.Repeat(-1, n).ToList();
    double eps = 0.2;
    while (item.Contains(-1))
    {
        int i = item.IndexOf(-1);
        int first = -1;
        double second = -1.0 * 1_000_000_000;
        double best = -1.0 * 1_000_000_000;
        for (int j = 0; j < n; j++)
        {
            double gain = value[i][j] - price[j];
            if (gain > best)
            {
                second = best;
                best = gain;
                first = j;
            }
            else if (gain > second)
            {
                second = gain;
            }
        }
        price[first] += best - second + eps;
        int lost = owner[first];
        if (lost >= 0)
        {
            item[lost] = -1;
        }
        owner[first] = i;
        item[i] = first;
    }
    return item;
}
```
