---
name: ヒストグラム平坦化
category: コンピュータビジョン
subcategory: 画像変換
complexity: O(画素数)
summary: 明るさの分布が全体に広がるように値を置きかえ、くすんだ画像をはっきりさせる。
---

## 概要

霧の中の写真は、明るさが狭い範囲に固まっていて見づらい。明るさの順位は変えずに、どの明るさもだいたい同じ数だけ使われるように引き伸ばせば、細かい違いが見えてくる。設定の数字を決めなくてよいので、医療の画像などで広く使われる。

## 仕組み

1. 明るさごとに画素の数を数える
2. 小さい方から足していき、累積の数を求める
3. 累積の割合に最大の明るさを掛けた値へ置きかえる

## 特性・トレードオフ

- **計算量**: 画像を 2 回見るだけ
- **弱点**: 平らな所のノイズまで目立つ。小さな区画ごとに行う改良版がある

## 実装例

`equalize([[3,3,4,4,3,3],[3,4,5,5,4,3],[4,5,6,6,5,4],[4,5,6,6,5,4],[3,4,5,5,4,3],[3,3,4,4,3,3]],9)` の結果は `[[0,0,4,4,0,0],[0,4,7,7,4,0],[4,7,9,9,7,4],[4,7,9,9,7,4],[0,4,7,7,4,0],[0,0,4,4,0,0]]`(図と同じ入力)。

```python
def equalize(img: list[list[int]], top: int) -> list[list[int]]:
    count = [0] * (top + 1)
    map = [0] * (top + 1)
    total = 0
    for r in img:
        for v in r:
            count[v] += 1
            total += 1
    sofar = 0
    first = 0
    for v in range(top + 1):
        if count[v] == 0:
            continue
        if sofar == 0:
            first = count[v]
        sofar += count[v]
        map[v] = (sofar - first) * top // (total - first)
    out: list[list[int]] = []
    for r in img:
        row: list[int] = []
        for v in r:
            row.append(map[v])
        out.append(row)
    return out
```

```typescript
function equalize(img: number[][], top: number): number[][] {
  const count = Array<number>(top + 1).fill(0);
  const map = Array<number>(top + 1).fill(0);
  let total = 0;
  for (const r of img) {
    for (const v of r) {
      count[v]++;
      total++;
    }
  }
  let sofar = 0;
  let first = 0;
  for (let v = 0; v <= top; v++) {
    if (count[v] === 0) {
      continue;
    }
    if (sofar === 0) {
      first = count[v];
    }
    sofar += count[v];
    map[v] = Math.floor((sofar - first) * top / (total - first));
  }
  const out: number[][] = [];
  for (const r of img) {
    const row: number[] = [];
    for (const v of r) {
      row.push(map[v]);
    }
    out.push(row);
  }
  return out;
}
```

```cpp
#include <vector>

std::vector<std::vector<int>> equalize(const std::vector<std::vector<int>>& img, int top) {
    std::vector<int> count(top + 1, 0);
    std::vector<int> map(top + 1, 0);
    int total = 0;
    for (const std::vector<int>& r : img) {
        for (int v : r) {
            count[v]++;
            total++;
        }
    }
    int sofar = 0;
    int first = 0;
    for (int v = 0; v <= top; v++) {
        if (count[v] == 0) {
            continue;
        }
        if (sofar == 0) {
            first = count[v];
        }
        sofar += count[v];
        map[v] = (sofar - first) * top / (total - first);
    }
    std::vector<std::vector<int>> out;
    for (const std::vector<int>& r : img) {
        std::vector<int> row;
        for (int v : r) {
            row.push_back(map[v]);
        }
        out.push_back(row);
    }
    return out;
}
```

```rust
fn equalize(img: &[Vec<i32>], top: i32) -> Vec<Vec<i32>> {
    let mut count = vec![0; (top + 1) as usize];
    let mut map = vec![0; (top + 1) as usize];
    let mut total: i32 = 0;
    for r in img {
        for &v in r {
            count[v as usize] += 1;
            total += 1;
        }
    }
    let mut sofar: i32 = 0;
    let mut first: i32 = 0;
    for v in 0..=top {
        if count[v as usize] == 0 {
            continue;
        }
        if sofar == 0 {
            first = count[v as usize];
        }
        sofar += count[v as usize];
        map[v as usize] = (sofar - first) * top / (total - first);
    }
    let mut out: Vec<Vec<i32>> = vec![];
    for r in img {
        let mut row: Vec<i32> = vec![];
        for &v in r {
            row.push(map[v as usize]);
        }
        out.push(row.clone());
    }
    out
}
```

```csharp
static List<List<int>> Equalize(List<List<int>> img, int top)
{
    List<int> count = Enumerable.Repeat(0, top + 1).ToList();
    List<int> map = Enumerable.Repeat(0, top + 1).ToList();
    int total = 0;
    foreach (List<int> r in img)
    {
        foreach (int v in r)
        {
            count[v]++;
            total++;
        }
    }
    int sofar = 0;
    int first = 0;
    for (int v = 0; v <= top; v++)
    {
        if (count[v] == 0)
        {
            continue;
        }
        if (sofar == 0)
        {
            first = count[v];
        }
        sofar += count[v];
        map[v] = (sofar - first) * top / (total - first);
    }
    var @out = new List<List<int>>();
    foreach (List<int> r in img)
    {
        var row = new List<int>();
        foreach (int v in r)
        {
            row.Add(map[v]);
        }
        @out.Add(row);
    }
    return @out;
}
```
