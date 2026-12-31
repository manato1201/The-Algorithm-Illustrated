---
name: チャンピオンリスト(上位だけの索引)
category: 情報検索・ランキング
subcategory: 近似検索
complexity: 語の数 × 残す件数
summary: 語ごとに、点の高い文書だけを短い表に前もって残しておき、検索のときはその中だけで順位を付ける。
---

## 概要

よくある語は、何百万もの文書に出てくる。その全部に点を付けていては、返事が遅くなる。上位に入る文書は、どれかの語でとびぬけて点が高いことが多い。だから語ごとに「代表選手」だけを選んでおけば、少しの見落としと引き換えに、何百倍も速くなる。

## 仕組み

1. 前もって、語ごとに点の高い r 件を残す
2. 検索の語の表を合わせて、候補にする
3. 候補だけに、全部の語の点を足す
4. 点の高い順に返す

## 特性・トレードオフ

- **足りないとき**: 候補が少なければ、元の長い表に戻る
- **弱点**: どの語でも中くらいの文書を見落とすことがある

## 実装例

`champions([[9,1,0,6,2,8,0,1],[0,7,1,5,9,2,0,1],[2,1,8,6,0,1,1,7]],2,3)` の結果は `[0,4,5]`(図と同じ入力)。

```python
def champions(score: list[list[int]], keep: int, k: int) -> list[int]:
    docs = len(score[0])
    pick = [0] * docs
    list_: list[list[int]] = []
    for w in range(len(score)):
        row = score[w]
        order = list(range(docs))
        order.sort(key=lambda d: -row[d] * 100 + d)
        list_.append(order[0:keep])
        for d in order[0:keep]:
            pick[d] = 1
    total = [0] * docs
    found: list[int] = []
    for d in range(docs):
        if pick[d] == 0:
            continue
        for row in score:
            total[d] += row[d]
        found.append(d)
    found.sort(key=lambda d: -total[d] * 100 + d)
    out = found[0:k]
    return out
```

```typescript
function champions(score: number[][], keep: number, k: number): number[] {
  const docs = score[0].length;
  const pick = Array<number>(docs).fill(0);
  const list: number[][] = [];
  for (let w = 0; w < score.length; w++) {
    const row = score[w];
    const order = Array.from({ length: docs }, (_, i) => i);
    order.sort((x, y) => -row[x] * 100 + x - (-row[y] * 100 + y));
    list.push(order.slice(0, keep));
    for (const d of order.slice(0, keep)) {
      pick[d] = 1;
    }
  }
  const total = Array<number>(docs).fill(0);
  const found: number[] = [];
  for (let d = 0; d < docs; d++) {
    if (pick[d] === 0) {
      continue;
    }
    for (const row of score) {
      total[d] += row[d];
    }
    found.push(d);
  }
  found.sort((x, y) => -total[x] * 100 + x - (-total[y] * 100 + y));
  const out = found.slice(0, k);
  return out;
}
```

```cpp
#include <algorithm>
#include <numeric>
#include <vector>

// 0, 1, …, n-1
std::vector<int> range(int n) {
    std::vector<int> v(n);
    std::iota(v.begin(), v.end(), 0);
    return v;
}

std::vector<int> champions(const std::vector<std::vector<int>>& score, int keep, int k) {
    int docs = (int)score[0].size();
    std::vector<int> pick(docs, 0);
    std::vector<std::vector<int>> list;
    for (int w = 0; w < (int)score.size(); w++) {
        std::vector<int> row = score[w];
        std::vector<int> order = range(docs);
        std::stable_sort(order.begin(), order.end(), [&](const auto& x, const auto& y) { return -row[x] * 100 + x < -row[y] * 100 + y; });
        list.push_back(std::vector<int>(order.begin() + 0, order.begin() + keep));
        for (int d : std::vector<int>(order.begin() + 0, order.begin() + keep)) {
            pick[d] = 1;
        }
    }
    std::vector<int> total(docs, 0);
    std::vector<int> found;
    for (int d = 0; d < docs; d++) {
        if (pick[d] == 0) {
            continue;
        }
        for (const std::vector<int>& row : score) {
            total[d] += row[d];
        }
        found.push_back(d);
    }
    std::stable_sort(found.begin(), found.end(), [&](const auto& x, const auto& y) { return -total[x] * 100 + x < -total[y] * 100 + y; });
    std::vector<int> out = std::vector<int>(found.begin() + 0, found.begin() + k);
    return out;
}
```

```rust
fn champions(score: &[Vec<i32>], keep: i32, k: i32) -> Vec<i32> {
    let docs = score[0].len() as i32;
    let mut pick = vec![0; docs as usize];
    let mut list: Vec<Vec<i32>> = vec![];
    for w in 0..score.len() as i32 {
        let row = score[w as usize].clone();
        let mut order = (0..docs).collect::<Vec<i32>>();
        order.sort_by_key(|&d| -row[d as usize] * 100 + d);
        list.push(order[0..keep as usize].to_vec());
        for d in order[0..keep as usize].to_vec() {
            pick[d as usize] = 1;
        }
    }
    let mut total = vec![0; docs as usize];
    let mut found: Vec<i32> = vec![];
    for d in 0..docs {
        if pick[d as usize] == 0 {
            continue;
        }
        for row in score {
            total[d as usize] += row[d as usize];
        }
        found.push(d);
    }
    found.sort_by_key(|&d| -total[d as usize] * 100 + d);
    let out = found[0..k as usize].to_vec();
    out
}
```

```csharp
static List<int> Champions(List<List<int>> score, int keep, int k)
{
    int docs = score[0].Count;
    List<int> pick = Enumerable.Repeat(0, docs).ToList();
    var list = new List<List<int>>();
    for (int w = 0; w < score.Count; w++)
    {
        List<int> row = score[w];
        List<int> order = Enumerable.Range(0, docs).ToList();
        order = order.OrderBy(d => -row[d] * 100 + d).ToList();
        list.Add(order.GetRange(0, keep - 0));
        foreach (int d in order.GetRange(0, keep - 0))
        {
            pick[d] = 1;
        }
    }
    List<int> total = Enumerable.Repeat(0, docs).ToList();
    var found = new List<int>();
    for (int d = 0; d < docs; d++)
    {
        if (pick[d] == 0)
        {
            continue;
        }
        foreach (List<int> row in score)
        {
            total[d] += row[d];
        }
        found.Add(d);
    }
    found = found.OrderBy(d => -total[d] * 100 + d).ToList();
    List<int> @out = found.GetRange(0, k - 0);
    return @out;
}
```
