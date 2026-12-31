---
name: WAND 法
category: 情報検索・ランキング
subcategory: スコアリング
complexity: 結果の数による
summary: 「どう頑張っても上位に入れない文書」を、点数を計算せずに飛ばす。
---

## 概要

検索のたびに、語を含む文書すべての点数を計算するのは無駄が多い。語ごとに「この語で取れる最大の点」を覚えておけば、合計しても今の上位に届かない文書は飛ばせる。2003 年の方法で、大きな検索エンジンの基本になっている。

## 仕組み

1. 語ごとの文書の列を、いまの文書番号の順に並べる
2. 最大の点を前から足し、いまの下限を超える所(軸)を探す
3. 軸の文書だけ点を計算し、その前の文書は飛ばす

## 特性・トレードオフ

- **長所**: 答えは全部計算したときと同じ
- **発展**: かたまりごとの最大を使う Block-Max WAND

## 実装例

`wand([[1,3,6,9],[2,3,5,9],[1,5,9]],[[2,1,2,1],[1,4,2,3],[1,2,3]])` の結果は `9`(図と同じ入力)。

```python
def wand(docs: list[list[int]], score: list[list[int]]) -> int:
    n = len(docs)
    pos = [0] * n
    top: list[int] = []
    for i in range(n):
        top.append(max(score[i]))
    best = 0
    who = -1
    while True:
        order: list[int] = []
        for i in range(n):
            if pos[i] < len(docs[i]):
                order.append(i)
        order.sort(key=lambda i: docs[i][pos[i]])
        sum_ = 0
        k = 0
        while k < len(order) and sum_ + top[order[k]] <= best:
            sum_ += top[order[k]]
            k += 1
        if k == len(order):
            break
        pivot = docs[order[k]][pos[order[k]]]
        total = 0
        for i in order:
            while pos[i] < len(docs[i]) and docs[i][pos[i]] < pivot:
                pos[i] += 1
            if pos[i] < len(docs[i]) and docs[i][pos[i]] == pivot:
                total += score[i][pos[i]]
                pos[i] += 1
        if total > best:
            best = total
            who = pivot
    return who
```

```typescript
function wand(docs: number[][], score: number[][]): number {
  const n = docs.length;
  const pos = Array<number>(n).fill(0);
  const top: number[] = [];
  for (let i = 0; i < n; i++) {
    top.push(Math.max(...score[i]));
  }
  let best = 0;
  let who = -1;
  while (true) {
    const order: number[] = [];
    for (let i = 0; i < n; i++) {
      if (pos[i] < docs[i].length) {
        order.push(i);
      }
    }
    order.sort((x, y) => docs[x][pos[x]] - docs[y][pos[y]]);
    let sum = 0;
    let k = 0;
    while (k < order.length && sum + top[order[k]] <= best) {
      sum += top[order[k]];
      k++;
    }
    if (k === order.length) {
      break;
    }
    const pivot = docs[order[k]][pos[order[k]]];
    let total = 0;
    for (const i of order) {
      while (pos[i] < docs[i].length && docs[i][pos[i]] < pivot) {
        pos[i]++;
      }
      if (pos[i] < docs[i].length && docs[i][pos[i]] === pivot) {
        total += score[i][pos[i]];
        pos[i]++;
      }
    }
    if (total > best) {
      best = total;
      who = pivot;
    }
  }
  return who;
}
```

```cpp
#include <algorithm>
#include <vector>

int wand(const std::vector<std::vector<int>>& docs, const std::vector<std::vector<int>>& score) {
    int n = (int)docs.size();
    std::vector<int> pos(n, 0);
    std::vector<int> top;
    for (int i = 0; i < n; i++) {
        top.push_back(*std::max_element(score[i].begin(), score[i].end()));
    }
    int best = 0;
    int who = -1;
    while (true) {
        std::vector<int> order;
        for (int i = 0; i < n; i++) {
            if (pos[i] < (int)docs[i].size()) {
                order.push_back(i);
            }
        }
        std::stable_sort(order.begin(), order.end(), [&](const auto& x, const auto& y) { return docs[x][pos[x]] < docs[y][pos[y]]; });
        int sum = 0;
        int k = 0;
        while (k < (int)order.size() && sum + top[order[k]] <= best) {
            sum += top[order[k]];
            k++;
        }
        if (k == (int)order.size()) {
            break;
        }
        int pivot = docs[order[k]][pos[order[k]]];
        int total = 0;
        for (int i : order) {
            while (pos[i] < (int)docs[i].size() && docs[i][pos[i]] < pivot) {
                pos[i]++;
            }
            if (pos[i] < (int)docs[i].size() && docs[i][pos[i]] == pivot) {
                total += score[i][pos[i]];
                pos[i]++;
            }
        }
        if (total > best) {
            best = total;
            who = pivot;
        }
    }
    return who;
}
```

```rust
fn wand(docs: &[Vec<i32>], score: &[Vec<i32>]) -> i32 {
    let n = docs.len() as i32;
    let mut pos = vec![0; n as usize];
    let mut top: Vec<i32> = vec![];
    for i in 0..n {
        top.push(*score[i as usize].iter().max().unwrap());
    }
    let mut best: i32 = 0;
    let mut who: i32 = -1;
    loop {
        let mut order: Vec<i32> = vec![];
        for i in 0..n {
            if pos[i as usize] < docs[i as usize].len() as i32 {
                order.push(i);
            }
        }
        order.sort_by_key(|&i| docs[i as usize][pos[i as usize] as usize]);
        let mut sum: i32 = 0;
        let mut k: i32 = 0;
        while k < order.len() as i32 && sum + top[order[k as usize] as usize] <= best {
            sum += top[order[k as usize] as usize];
            k += 1;
        }
        if k == order.len() as i32 {
            break;
        }
        let pivot = docs[order[k as usize] as usize][pos[order[k as usize] as usize] as usize];
        let mut total: i32 = 0;
        for &i in &order {
            while pos[i as usize] < docs[i as usize].len() as i32 && docs[i as usize][pos[i as usize] as usize] < pivot {
                pos[i as usize] += 1;
            }
            if pos[i as usize] < docs[i as usize].len() as i32 && docs[i as usize][pos[i as usize] as usize] == pivot {
                total += score[i as usize][pos[i as usize] as usize];
                pos[i as usize] += 1;
            }
        }
        if total > best {
            best = total;
            who = pivot;
        }
    }
    who
}
```

```csharp
static int Wand(List<List<int>> docs, List<List<int>> score)
{
    int n = docs.Count;
    List<int> pos = Enumerable.Repeat(0, n).ToList();
    var top = new List<int>();
    for (int i = 0; i < n; i++)
    {
        top.Add(score[i].Max());
    }
    int best = 0;
    int who = -1;
    while (true)
    {
        var order = new List<int>();
        for (int i = 0; i < n; i++)
        {
            if (pos[i] < docs[i].Count)
            {
                order.Add(i);
            }
        }
        order = order.OrderBy(i => docs[i][pos[i]]).ToList();
        int sum = 0;
        int k = 0;
        while (k < order.Count && sum + top[order[k]] <= best)
        {
            sum += top[order[k]];
            k++;
        }
        if (k == order.Count)
        {
            break;
        }
        int pivot = docs[order[k]][pos[order[k]]];
        int total = 0;
        foreach (int i in order)
        {
            while (pos[i] < docs[i].Count && docs[i][pos[i]] < pivot)
            {
                pos[i]++;
            }
            if (pos[i] < docs[i].Count && docs[i][pos[i]] == pivot)
            {
                total += score[i][pos[i]];
                pos[i]++;
            }
        }
        if (total > best)
        {
            best = total;
            who = pivot;
        }
    }
    return who;
}
```
