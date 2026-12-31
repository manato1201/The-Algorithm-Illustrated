---
name: 位置つき索引とフレーズ検索
category: 情報検索・ランキング
subcategory: スコアリング
complexity: O(語の出現の数)
summary: 語がどの文書の何番目に出たかまで記録し、「となり合って並んでいる」所だけを見つける。
---

## 概要

「東京 大学」と「大学 東京」は、出てくる語が同じでも意味が違う。語と文書だけの索引では、並びが分からない。そこで、語ごとに出た位置まで残しておき、位置の差が 1 の組を探す。索引は 2〜4 倍に太るが、語順のある検索ができるようになる。

## 仕組み

1. 語ごとに、(文書, 位置) の並びを作る
2. 2 つの語の並びを、両方の先頭から比べる
3. 同じ文書で、位置がちょうど 1 つ違えば見つかり

## 特性・トレードオフ

- **応用**: 差が k 以内なら「近くにある」検索になる
- **弱点**: 索引が大きくなる

## 実装例

`phrase([[3,1,2,5],[2,1,4],[1,5,1,2],[4,1,3,2],[1,2,1,2]],1,2)` の結果は `[[0,1],[2,2],[4,0],[4,2]]`(図と同じ入力)。

```python
def phrase(docs: list[list[int]], a: int, b: int) -> list[list[int]]:
    pa: list[list[int]] = []
    pb: list[list[int]] = []
    out: list[list[int]] = []
    for d in range(len(docs)):
        for i in range(len(docs[d])):
            if docs[d][i] == a:
                pa.append([d, i])
            if docs[d][i] == b:
                pb.append([d, i])
    i = 0
    j = 0
    while i < len(pa) and j < len(pb):
        x = pa[i][0] * 1000 + pa[i][1] + 1
        y = pb[j][0] * 1000 + pb[j][1]
        if x == y:
            out.append([pa[i][0], pa[i][1]])
            i += 1
            j += 1
        elif x < y:
            i += 1
        else:
            j += 1
    return out
```

```typescript
function phrase(docs: number[][], a: number, b: number): number[][] {
  const pa: number[][] = [];
  const pb: number[][] = [];
  const out: number[][] = [];
  for (let d = 0; d < docs.length; d++) {
    for (let i = 0; i < docs[d].length; i++) {
      if (docs[d][i] === a) {
        pa.push([d, i]);
      }
      if (docs[d][i] === b) {
        pb.push([d, i]);
      }
    }
  }
  let i = 0;
  let j = 0;
  while (i < pa.length && j < pb.length) {
    const x = pa[i][0] * 1000 + pa[i][1] + 1;
    const y = pb[j][0] * 1000 + pb[j][1];
    if (x === y) {
      out.push([pa[i][0], pa[i][1]]);
      i++;
      j++;
    } else if (x < y) {
      i++;
    } else {
      j++;
    }
  }
  return out;
}
```

```cpp
#include <vector>

std::vector<std::vector<int>> phrase(const std::vector<std::vector<int>>& docs, int a, int b) {
    std::vector<std::vector<int>> pa;
    std::vector<std::vector<int>> pb;
    std::vector<std::vector<int>> out;
    for (int d = 0; d < (int)docs.size(); d++) {
        for (int i = 0; i < (int)docs[d].size(); i++) {
            if (docs[d][i] == a) {
                pa.push_back(std::vector<int>{d, i});
            }
            if (docs[d][i] == b) {
                pb.push_back(std::vector<int>{d, i});
            }
        }
    }
    int i = 0;
    int j = 0;
    while (i < (int)pa.size() && j < (int)pb.size()) {
        int x = pa[i][0] * 1000 + pa[i][1] + 1;
        int y = pb[j][0] * 1000 + pb[j][1];
        if (x == y) {
            out.push_back(std::vector<int>{pa[i][0], pa[i][1]});
            i++;
            j++;
        } else if (x < y) {
            i++;
        } else {
            j++;
        }
    }
    return out;
}
```

```rust
fn phrase(docs: &[Vec<i32>], a: i32, b: i32) -> Vec<Vec<i32>> {
    let mut pa: Vec<Vec<i32>> = vec![];
    let mut pb: Vec<Vec<i32>> = vec![];
    let mut out: Vec<Vec<i32>> = vec![];
    for d in 0..docs.len() as i32 {
        for i in 0..docs[d as usize].len() as i32 {
            if docs[d as usize][i as usize] == a {
                pa.push(vec![d, i]);
            }
            if docs[d as usize][i as usize] == b {
                pb.push(vec![d, i]);
            }
        }
    }
    let mut i: i32 = 0;
    let mut j: i32 = 0;
    while i < pa.len() as i32 && j < pb.len() as i32 {
        let x = pa[i as usize][0] * 1000 + pa[i as usize][1] + 1;
        let y = pb[j as usize][0] * 1000 + pb[j as usize][1];
        if x == y {
            out.push(vec![pa[i as usize][0], pa[i as usize][1]]);
            i += 1;
            j += 1;
        } else if x < y {
            i += 1;
        } else {
            j += 1;
        }
    }
    out
}
```

```csharp
static List<List<int>> Phrase(List<List<int>> docs, int a, int b)
{
    var pa = new List<List<int>>();
    var pb = new List<List<int>>();
    var @out = new List<List<int>>();
    for (int d = 0; d < docs.Count; d++)
    {
        for (int i2 = 0; i2 < docs[d].Count; i2++)
        {
            if (docs[d][i2] == a)
            {
                pa.Add(new List<int> { d, i2 });
            }
            if (docs[d][i2] == b)
            {
                pb.Add(new List<int> { d, i2 });
            }
        }
    }
    int i = 0;
    int j = 0;
    while (i < pa.Count && j < pb.Count)
    {
        int x = pa[i][0] * 1000 + pa[i][1] + 1;
        int y = pb[j][0] * 1000 + pb[j][1];
        if (x == y)
        {
            @out.Add(new List<int> { pa[i][0], pa[i][1] });
            i++;
            j++;
        }
        else if (x < y)
        {
            i++;
        }
        else
        {
            j++;
        }
    }
    return @out;
}
```
