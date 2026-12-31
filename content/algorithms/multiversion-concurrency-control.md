---
name: MVCC(版を残す同時実行制御)
category: 分散システム
subcategory: データ分散・整合性
complexity: 読むのに O(版の数)
summary: 書きかえるたびに新しい版を足し、読む人には「始めた時刻に見えていた版」を見せて、読みと書きを待たせない。
---

## 概要

表を読んでいる間に別の人が書きかえると、前半は古く後半は新しい、つじつまの合わない集計になる。鍵をかければ防げるが、読む人が書く人を止めてしまう。1978 年ごろにリードらが考えた「古い版を残す」方法なら、互いに待たずに済む。多くのデータベースが使っている。

## 仕組み

1. 書きかえは、上書きせず (時刻, 値) の版を足す
2. 読む人は、始めた時刻以前でいちばん新しい版を見る
3. だれも見なくなった古い版を片付ける

## 特性・トレードオフ

- **長所**: 読む人が書く人を待たせず、書く人も読む人を待たせない
- **弱点**: 古い版がたまるので、片付けが要る

## 実装例

`mvcc(2,[[1,0,100],[2,1,50],[0,3,0],[4,0,70],[0,3,1],[5,1,80],[0,3,0],[0,6,0],[0,6,1]])` の結果は `[100,50,100,70,80]`(図と同じ入力)。

```python
def mvcc(items: int, ops: list[list[int]]) -> list[int]:
    # [時刻, 品物, 値] = 書く / [0, 始めた時刻, 品物] = 読む
    when = [[] for _ in range(items)]
    what = [[] for _ in range(items)]
    out: list[int] = []
    for a, b, c in ops:
        if a > 0:
            when[b].append(a)
            what[b].append(c)
            continue
        k = -1
        for j in range(len(when[c])):
            if when[c][j] <= b:
                k = j
        out.append(what[c][k])
    return out
```

```typescript
function mvcc(items: number, ops: number[][]): number[] {
  // [時刻, 品物, 値] = 書く / [0, 始めた時刻, 品物] = 読む
  const when = Array.from({ length: items }, (): number[] => []);
  const what = Array.from({ length: items }, (): number[] => []);
  const out: number[] = [];
  for (const [a, b, c] of ops) {
    if (a > 0) {
      when[b].push(a);
      what[b].push(c);
      continue;
    }
    let k = -1;
    for (let j = 0; j < when[c].length; j++) {
      if (when[c][j] <= b) {
        k = j;
      }
    }
    out.push(what[c][k]);
  }
  return out;
}
```

```cpp
#include <vector>

std::vector<int> mvcc(int items, const std::vector<std::vector<int>>& ops) {
    // [時刻, 品物, 値] = 書く / [0, 始めた時刻, 品物] = 読む
    std::vector<std::vector<int>> when(items);
    std::vector<std::vector<int>> what(items);
    std::vector<int> out;
    for (const auto& item : ops) {
        int a = item[0], b = item[1], c = item[2];
        if (a > 0) {
            when[b].push_back(a);
            what[b].push_back(c);
            continue;
        }
        int k = -1;
        for (int j = 0; j < (int)when[c].size(); j++) {
            if (when[c][j] <= b) {
                k = j;
            }
        }
        out.push_back(what[c][k]);
    }
    return out;
}
```

```rust
fn mvcc(items: i32, ops: &[Vec<i32>]) -> Vec<i32> {
    // [時刻, 品物, 値] = 書く / [0, 始めた時刻, 品物] = 読む
    let mut when: Vec<Vec<i32>> = vec![Vec::new(); items as usize];
    let mut what: Vec<Vec<i32>> = vec![Vec::new(); items as usize];
    let mut out: Vec<i32> = vec![];
    for item in ops {
        let (a, b, c) = (item[0], item[1], item[2]);
        if a > 0 {
            when[b as usize].push(a);
            what[b as usize].push(c);
            continue;
        }
        let mut k: i32 = -1;
        for j in 0..when[c as usize].len() as i32 {
            if when[c as usize][j as usize] <= b {
                k = j;
            }
        }
        out.push(what[c as usize][k as usize]);
    }
    out
}
```

```csharp
static List<int> Mvcc(int items, List<List<int>> ops)
{
    // [時刻, 品物, 値] = 書く / [0, 始めた時刻, 品物] = 読む
    List<List<int>> when = Enumerable.Range(0, items).Select(_ => new List<int>()).ToList();
    List<List<int>> what = Enumerable.Range(0, items).Select(_ => new List<int>()).ToList();
    var @out = new List<int>();
    foreach (var item in ops)
    {
        int a = item[0], b = item[1], c = item[2];
        if (a > 0)
        {
            when[b].Add(a);
            what[b].Add(c);
            continue;
        }
        int k = -1;
        for (int j = 0; j < when[c].Count; j++)
        {
            if (when[c][j] <= b)
            {
                k = j;
            }
        }
        @out.Add(what[c][k]);
    }
    return @out;
}
```
