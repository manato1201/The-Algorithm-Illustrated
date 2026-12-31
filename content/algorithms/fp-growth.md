---
name: FP 成長(よく一緒に買われる組)
category: 機械学習
subcategory: 教師なし学習
complexity: データを 2 回読む
summary: 買い物の記録を、よくある品から順に重ねて 1 本の木に押しこみ、候補を作らずに「よく一緒に買われる組」を取り出す。
---

## 概要

アプリオリは、候補の組を作っては数え直すので、何度も記録を読む。2000 年、ハンたちは、記録を木に縮めれば 2 回読むだけで済み、あとは木の中だけで数えられることを示した。同じ始まりの買い物は同じ枝に重なるので、大きな記録でも小さな木になる。

## 仕組み

1. 品ごとに数え、少ない品を捨てる
2. 買い物ごとに、多い順に並べて木に入れる(同じ枝は数を 1 増やす)
3. 品ごとに、根までの道を集めて数える

## 特性・トレードオフ

- **長所**: 候補の組を作らないので速い
- **弱点**: 買い物の中身がばらばらだと、木が大きくなる

## 実装例

`fpGrowth([[1,2,5],[2,4],[2,3],[1,2,4],[1,3],[2,3],[1,3],[1,2,3,5],[1,2,3]],2)` の結果は `[[1,2,4],[1,3,4],[2,3,4],[2,4,2],[1,5,2],[2,5,2]]`(図と同じ入力)。

```python
def fp_growth(baskets: list[list[int]], least: int) -> list[list[int]]:
    times = [0] * 6
    for b in baskets:
        for v in b:
            times[v] += 1
    item = [0]
    many = [0]
    parent = [-1]
    for b in baskets:
        row: list[int] = []
        for v in b:
            if times[v] >= least:
                row.append(v)
        row.sort(key=lambda v: -times[v] * 10 + v)
        at = 0
        for v in row:
            next_ = -1
            for i in range(1, len(item)):
                if parent[i] == at and item[i] == v:
                    next_ = i
            if next_ < 0:
                next_ = len(item)
                item.append(v)
                many.append(0)
                parent.append(at)
            many[next_] += 1
            at = next_
    out: list[list[int]] = []
    for v in range(1, 6):
        if times[v] < least:
            continue
        with_ = [0] * 6
        for i in range(1, len(item)):
            if item[i] != v:
                continue
            up = parent[i]
            while up > 0:
                with_[item[up]] += many[i]
                up = parent[up]
        for w in range(1, 6):
            if with_[w] >= least:
                out.append([min(v, w), max(v, w), with_[w]])
    return out
```

```typescript
function fpGrowth(baskets: number[][], least: number): number[][] {
  const times = Array<number>(6).fill(0);
  for (const b of baskets) {
    for (const v of b) {
      times[v]++;
    }
  }
  const item = [0];
  const many = [0];
  const parent = [-1];
  for (const b of baskets) {
    const row: number[] = [];
    for (const v of b) {
      if (times[v] >= least) {
        row.push(v);
      }
    }
    row.sort((x, y) => -times[x] * 10 + x - (-times[y] * 10 + y));
    let at = 0;
    for (const v of row) {
      let next = -1;
      for (let i = 1; i < item.length; i++) {
        if (parent[i] === at && item[i] === v) {
          next = i;
        }
      }
      if (next < 0) {
        next = item.length;
        item.push(v);
        many.push(0);
        parent.push(at);
      }
      many[next]++;
      at = next;
    }
  }
  const out: number[][] = [];
  for (let v = 1; v < 6; v++) {
    if (times[v] < least) {
      continue;
    }
    const with_ = Array<number>(6).fill(0);
    for (let i = 1; i < item.length; i++) {
      if (item[i] !== v) {
        continue;
      }
      let up = parent[i];
      while (up > 0) {
        with_[item[up]] += many[i];
        up = parent[up];
      }
    }
    for (let w = 1; w < 6; w++) {
      if (with_[w] >= least) {
        out.push([Math.min(v, w), Math.max(v, w), with_[w]]);
      }
    }
  }
  return out;
}
```

```cpp
#include <algorithm>
#include <vector>

std::vector<std::vector<int>> fpGrowth(const std::vector<std::vector<int>>& baskets, int least) {
    std::vector<int> times(6, 0);
    for (const std::vector<int>& b : baskets) {
        for (int v : b) {
            times[v]++;
        }
    }
    std::vector<int> item = {0};
    std::vector<int> many = {0};
    std::vector<int> parent = {-1};
    for (const std::vector<int>& b : baskets) {
        std::vector<int> row;
        for (int v : b) {
            if (times[v] >= least) {
                row.push_back(v);
            }
        }
        std::stable_sort(row.begin(), row.end(), [&](const auto& x, const auto& y) { return -times[x] * 10 + x < -times[y] * 10 + y; });
        int at = 0;
        for (int v : row) {
            int next = -1;
            for (int i = 1; i < (int)item.size(); i++) {
                if (parent[i] == at && item[i] == v) {
                    next = i;
                }
            }
            if (next < 0) {
                next = (int)item.size();
                item.push_back(v);
                many.push_back(0);
                parent.push_back(at);
            }
            many[next]++;
            at = next;
        }
    }
    std::vector<std::vector<int>> out;
    for (int v = 1; v < 6; v++) {
        if (times[v] < least) {
            continue;
        }
        std::vector<int> with_(6, 0);
        for (int i = 1; i < (int)item.size(); i++) {
            if (item[i] != v) {
                continue;
            }
            int up = parent[i];
            while (up > 0) {
                with_[item[up]] += many[i];
                up = parent[up];
            }
        }
        for (int w = 1; w < 6; w++) {
            if (with_[w] >= least) {
                out.push_back(std::vector<int>{std::min(v, w), std::max(v, w), with_[w]});
            }
        }
    }
    return out;
}
```

```rust
fn fp_growth(baskets: &[Vec<i32>], least: i32) -> Vec<Vec<i32>> {
    let mut times = vec![0; 6];
    for b in baskets {
        for &v in b {
            times[v as usize] += 1;
        }
    }
    let mut item = vec![0];
    let mut many = vec![0];
    let mut parent = vec![-1];
    for b in baskets {
        let mut row: Vec<i32> = vec![];
        for &v in b {
            if times[v as usize] >= least {
                row.push(v);
            }
        }
        row.sort_by_key(|&v| -times[v as usize] * 10 + v);
        let mut at: i32 = 0;
        for &v in &row {
            let mut next: i32 = -1;
            for i in 1..item.len() as i32 {
                if parent[i as usize] == at && item[i as usize] == v {
                    next = i;
                }
            }
            if next < 0 {
                next = item.len() as i32;
                item.push(v);
                many.push(0);
                parent.push(at);
            }
            many[next as usize] += 1;
            at = next;
        }
    }
    let mut out: Vec<Vec<i32>> = vec![];
    for v in 1..6 {
        if times[v as usize] < least {
            continue;
        }
        let mut with_ = vec![0; 6];
        for i in 1..item.len() as i32 {
            if item[i as usize] != v {
                continue;
            }
            let mut up = parent[i as usize];
            while up > 0 {
                with_[item[up as usize] as usize] += many[i as usize];
                up = parent[up as usize];
            }
        }
        for w in 1..6 {
            if with_[w as usize] >= least {
                out.push(vec![v.min(w), v.max(w), with_[w as usize]]);
            }
        }
    }
    out
}
```

```csharp
static List<List<int>> FpGrowth(List<List<int>> baskets, int least)
{
    List<int> times = Enumerable.Repeat(0, 6).ToList();
    foreach (List<int> b in baskets)
    {
        foreach (int v in b)
        {
            times[v]++;
        }
    }
    var item = new List<int> { 0 };
    var many = new List<int> { 0 };
    var parent = new List<int> { -1 };
    foreach (List<int> b in baskets)
    {
        var row = new List<int>();
        foreach (int v in b)
        {
            if (times[v] >= least)
            {
                row.Add(v);
            }
        }
        row = row.OrderBy(v => -times[v] * 10 + v).ToList();
        int at = 0;
        foreach (int v in row)
        {
            int next = -1;
            for (int i = 1; i < item.Count; i++)
            {
                if (parent[i] == at && item[i] == v)
                {
                    next = i;
                }
            }
            if (next < 0)
            {
                next = item.Count;
                item.Add(v);
                many.Add(0);
                parent.Add(at);
            }
            many[next]++;
            at = next;
        }
    }
    var @out = new List<List<int>>();
    for (int v = 1; v < 6; v++)
    {
        if (times[v] < least)
        {
            continue;
        }
        List<int> with_ = Enumerable.Repeat(0, 6).ToList();
        for (int i = 1; i < item.Count; i++)
        {
            if (item[i] != v)
            {
                continue;
            }
            int up = parent[i];
            while (up > 0)
            {
                with_[item[up]] += many[i];
                up = parent[up];
            }
        }
        for (int w = 1; w < 6; w++)
        {
            if (with_[w] >= least)
            {
                @out.Add(new List<int> { Math.Min(v, w), Math.Max(v, w), with_[w] });
            }
        }
    }
    return @out;
}
```
