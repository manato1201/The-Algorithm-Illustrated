---
name: 箱の積み上げ
category: 動的計画法
subcategory: 数列・部分列
complexity: O(箱²)
summary: 縦も横も下より小さい箱だけを上に載せられるとき、いちばん高い積み方を、底の広い順に並べて求める。
---

## 概要

箱を回して使ってよく、上の箱は下の箱より縦も横も小さくなければならない。積む順番を全部試すと、箱が増えるとすぐに終わらなくなる。底の面積の広い順に並べれば、上に載るのは必ず後ろの箱になり、「最長の増加列」とそっくりの形に変わる。

## 仕組み

1. 箱ごとに、置き方を 3 通り作る(高さをどの辺にするか)
2. 底の広い順に並べる
3. 箱 i をいちばん上にした最大の高さ = 自分の高さ + 載せられる下の箱の最大
4. 全体の最大が答え

## 特性・トレードオフ

- **注意**: 縦と横の両方が小さくないと載らない
- **復元**: どの箱の上に載せたかを覚えておけば、積み方も分かる

## 実装例

`tallest([[4,6,7],[1,2,3],[4,5,6]])` の結果は `18`(図と同じ入力)。

```python
def tallest(boxes: list[list[int]]) -> int:
    all: list[list[int]] = []
    for a, b, c in boxes:
        all.append([a, min(b, c), max(b, c)])
        all.append([b, min(a, c), max(a, c)])
        all.append([c, min(a, b), max(a, b)])
    all.sort(key=lambda r: -r[1] * r[2])
    n = len(all)
    best = [0] * n
    under = [-1] * n
    top = 0
    for i in range(n):
        best[i] = all[i][0]
        for j in range(i):
            if all[i][1] < all[j][1] and all[i][2] < all[j][2] and best[j] + all[i][0] > best[i]:
                best[i] = best[j] + all[i][0]
                under[i] = j
        if best[i] > best[top]:
            top = i
    return best[top]
```

```typescript
function tallest(boxes: number[][]): number {
  const all: number[][] = [];
  for (const [a, b, c] of boxes) {
    all.push([a, Math.min(b, c), Math.max(b, c)]);
    all.push([b, Math.min(a, c), Math.max(a, c)]);
    all.push([c, Math.min(a, b), Math.max(a, b)]);
  }
  all.sort((x, y) => -x[1] * x[2] - -y[1] * y[2]);
  const n = all.length;
  const best = Array<number>(n).fill(0);
  const under = Array<number>(n).fill(-1);
  let top = 0;
  for (let i = 0; i < n; i++) {
    best[i] = all[i][0];
    for (let j = 0; j < i; j++) {
      if (all[i][1] < all[j][1] && all[i][2] < all[j][2] && best[j] + all[i][0] > best[i]) {
        best[i] = best[j] + all[i][0];
        under[i] = j;
      }
    }
    if (best[i] > best[top]) {
      top = i;
    }
  }
  return best[top];
}
```

```cpp
#include <algorithm>
#include <vector>

int tallest(const std::vector<std::vector<int>>& boxes) {
    std::vector<std::vector<int>> all;
    for (const auto& item : boxes) {
        int a = item[0], b = item[1], c = item[2];
        all.push_back(std::vector<int>{a, std::min(b, c), std::max(b, c)});
        all.push_back(std::vector<int>{b, std::min(a, c), std::max(a, c)});
        all.push_back(std::vector<int>{c, std::min(a, b), std::max(a, b)});
    }
    std::stable_sort(all.begin(), all.end(), [&](const auto& x, const auto& y) { return -x[1] * x[2] < -y[1] * y[2]; });
    int n = (int)all.size();
    std::vector<int> best(n, 0);
    std::vector<int> under(n, -1);
    int top = 0;
    for (int i = 0; i < n; i++) {
        best[i] = all[i][0];
        for (int j = 0; j < i; j++) {
            if (all[i][1] < all[j][1] && all[i][2] < all[j][2] && best[j] + all[i][0] > best[i]) {
                best[i] = best[j] + all[i][0];
                under[i] = j;
            }
        }
        if (best[i] > best[top]) {
            top = i;
        }
    }
    return best[top];
}
```

```rust
fn tallest(boxes: &[Vec<i32>]) -> i32 {
    let mut all: Vec<Vec<i32>> = vec![];
    for item in boxes {
        let (a, b, c) = (item[0], item[1], item[2]);
        all.push(vec![a, b.min(c), b.max(c)]);
        all.push(vec![b, a.min(c), a.max(c)]);
        all.push(vec![c, a.min(b), a.max(b)]);
    }
    all.sort_by_key(|r| -r[1] * r[2]);
    let n = all.len() as i32;
    let mut best = vec![0; n as usize];
    let mut under = vec![-1; n as usize];
    let mut top: i32 = 0;
    for i in 0..n {
        best[i as usize] = all[i as usize][0];
        for j in 0..i {
            if all[i as usize][1] < all[j as usize][1] && all[i as usize][2] < all[j as usize][2] && best[j as usize] + all[i as usize][0] > best[i as usize] {
                best[i as usize] = best[j as usize] + all[i as usize][0];
                under[i as usize] = j;
            }
        }
        if best[i as usize] > best[top as usize] {
            top = i;
        }
    }
    best[top as usize]
}
```

```csharp
static int Tallest(List<List<int>> boxes)
{
    var all = new List<List<int>>();
    foreach (var item in boxes)
    {
        int a = item[0], b = item[1], c = item[2];
        all.Add(new List<int> { a, Math.Min(b, c), Math.Max(b, c) });
        all.Add(new List<int> { b, Math.Min(a, c), Math.Max(a, c) });
        all.Add(new List<int> { c, Math.Min(a, b), Math.Max(a, b) });
    }
    all = all.OrderBy(r => -r[1] * r[2]).ToList();
    int n = all.Count;
    List<int> best = Enumerable.Repeat(0, n).ToList();
    List<int> under = Enumerable.Repeat(-1, n).ToList();
    int top = 0;
    for (int i = 0; i < n; i++)
    {
        best[i] = all[i][0];
        for (int j = 0; j < i; j++)
        {
            if (all[i][1] < all[j][1] && all[i][2] < all[j][2] && best[j] + all[i][0] > best[i])
            {
                best[i] = best[j] + all[i][0];
                under[i] = j;
            }
        }
        if (best[i] > best[top])
        {
            top = i;
        }
    }
    return best[top];
}
```
