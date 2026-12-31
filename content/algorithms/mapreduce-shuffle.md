---
name: MapReduce(分けて数えてまとめる)
category: 分散システム
subcategory: データ分散・整合性
complexity: O(語の数 log 語の数)
summary: 文章を分けて数え、同じ語を同じ台へ集め直し、まとめて足す。3 段に分けるだけで、何千台でも手分けできる。
---

## 概要

2004 年、グーグルのディーンとゲマワットは、手分けの面倒(分け方・故障・集め直し)を仕組みの側に任せ、使う人は「1 件をどう見るか」と「同じ組をどうまとめるか」の 2 つだけを書けばよい形を発表した。大量のデータを扱う仕事のやり方が大きく変わった。

## 仕組み

1. マップ: 文章のかけらごとに、(語, 1) の組を作る
2. シャッフル: 語のハッシュで行き先を決め、同じ語を同じ台に集める
3. リデュース: 語ごとに足す

## 特性・トレードオフ

- **長所**: 1 台が止まっても、その分だけやり直せばよい
- **弱点**: 集め直しの通信が重い。先に手元で足すと減らせる

## 実装例

`mapReduce([[3,1,4],[1,5,1],[2,4,3],[1,2,3]],3)` の結果は `[[3,3],[1,4],[4,2],[2,2],[5,1]]`(図と同じ入力)。

```python
def map_reduce(docs: list[list[int]], machines: int) -> list[list[int]]:
    box = [[] for _ in range(machines)]
    for i in range(len(docs)):
        for w in docs[i]:
            to = w % machines
            box[to].append(w)
    out: list[list[int]] = []
    for k in range(machines):
        box[k].sort()
        i = 0
        while i < len(box[k]):
            j = i
            while j < len(box[k]) and box[k][j] == box[k][i]:
                j += 1
            out.append([box[k][i], j - i])
            i = j
    return out
```

```typescript
function mapReduce(docs: number[][], machines: number): number[][] {
  const box = Array.from({ length: machines }, (): number[] => []);
  for (let i = 0; i < docs.length; i++) {
    for (const w of docs[i]) {
      const to = w % machines;
      box[to].push(w);
    }
  }
  const out: number[][] = [];
  for (let k = 0; k < machines; k++) {
    box[k].sort((x, y) => x - y);
    let i = 0;
    while (i < box[k].length) {
      let j = i;
      while (j < box[k].length && box[k][j] === box[k][i]) {
        j++;
      }
      out.push([box[k][i], j - i]);
      i = j;
    }
  }
  return out;
}
```

```cpp
#include <algorithm>
#include <vector>

std::vector<std::vector<int>> mapReduce(const std::vector<std::vector<int>>& docs, int machines) {
    std::vector<std::vector<int>> box(machines);
    for (int i = 0; i < (int)docs.size(); i++) {
        for (int w : docs[i]) {
            int to = w % machines;
            box[to].push_back(w);
        }
    }
    std::vector<std::vector<int>> out;
    for (int k = 0; k < machines; k++) {
        std::sort(box[k].begin(), box[k].end());
        int i = 0;
        while (i < (int)box[k].size()) {
            int j = i;
            while (j < (int)box[k].size() && box[k][j] == box[k][i]) {
                j++;
            }
            out.push_back(std::vector<int>{box[k][i], j - i});
            i = j;
        }
    }
    return out;
}
```

```rust
fn map_reduce(docs: &[Vec<i32>], machines: i32) -> Vec<Vec<i32>> {
    let mut box_: Vec<Vec<i32>> = vec![Vec::new(); machines as usize];
    for i in 0..docs.len() as i32 {
        for &w in &docs[i as usize] {
            let to = w % machines;
            box_[to as usize].push(w);
        }
    }
    let mut out: Vec<Vec<i32>> = vec![];
    for k in 0..machines {
        box_[k as usize].sort();
        let mut i: i32 = 0;
        while i < box_[k as usize].len() as i32 {
            let mut j = i;
            while j < box_[k as usize].len() as i32 && box_[k as usize][j as usize] == box_[k as usize][i as usize] {
                j += 1;
            }
            out.push(vec![box_[k as usize][i as usize], j - i]);
            i = j;
        }
    }
    out
}
```

```csharp
static List<List<int>> MapReduce(List<List<int>> docs, int machines)
{
    List<List<int>> box = Enumerable.Range(0, machines).Select(_ => new List<int>()).ToList();
    for (int i = 0; i < docs.Count; i++)
    {
        foreach (int w in docs[i])
        {
            int to = w % machines;
            box[to].Add(w);
        }
    }
    var @out = new List<List<int>>();
    for (int k = 0; k < machines; k++)
    {
        box[k].Sort();
        int i = 0;
        while (i < box[k].Count)
        {
            int j = i;
            while (j < box[k].Count && box[k][j] == box[k][i])
            {
                j++;
            }
            @out.Add(new List<int> { box[k][i], j - i });
            i = j;
        }
    }
    return @out;
}
```
