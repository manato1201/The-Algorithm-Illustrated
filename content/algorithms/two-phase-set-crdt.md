---
name: "2P-Set(消した印を残す集合)"
category: 分散システム
subcategory: データ分散・整合性
complexity: 合わせるのに O(要素の数)
summary: 「入れた物」と「消した物」の 2 つの集合を持ち、どちらも増えるだけにして、離れた台の中身を必ずそろえる。
---

## 概要

集合から物を消した知らせと、入れた知らせが違う順番で届くと、台ごとに中身が食い違う。消した印(墓石)を別に取っておけば、どの順番で合わせても「消した方が勝つ」と決められる。何度も入れ直したいときは、OR-Set などの工夫した方法を使う。

## 仕組み

1. 入れるときは、集合 A に印を付ける
2. 消すときは、集合 R に印を付ける(A からは消さない)
3. 合わせるときは、A どうし・R どうしを足し合わせる
4. 中身は「A にあって R にない物」

## 特性・トレードオフ

- **長所**: 2 度届いても、順番が違っても同じ中身になる
- **弱点**: 一度消した物は、二度と入れられない。印がたまる

## 実装例

`twoPhaseSet(2,6,[[0,1,1],[0,1,3],[1,1,4],[1,1,3],[0,0,3],[1,1,5],[1,0,4],[0,1,2]])` の結果は `[1,2,5]`(図と同じ入力)。

```python
def two_phase_set(n: int, size: int, ops: list[list[int]]) -> list[int]:
    add = [[0] * size for _ in range(n)]
    del_ = [[0] * size for _ in range(n)]
    for k, put, v in ops:
        if put == 1:
            add[k][v] = 1
        elif add[k][v] == 1:
            del_[k][v] = 1
    for k in range(n):
        for v in range(size):
            add[k][v] = max(add[0][v], add[1][v])
            del_[k][v] = max(del_[0][v], del_[1][v])
    out: list[int] = []
    for v in range(size):
        if add[1][v] == 1 and del_[1][v] == 0:
            out.append(v)
    return out
```

```typescript
function twoPhaseSet(n: number, size: number, ops: number[][]): number[] {
  const add = Array.from({ length: n }, () => Array<number>(size).fill(0));
  const del = Array.from({ length: n }, () => Array<number>(size).fill(0));
  for (const [k, put, v] of ops) {
    if (put === 1) {
      add[k][v] = 1;
    } else if (add[k][v] === 1) {
      del[k][v] = 1;
    }
  }
  for (let k = 0; k < n; k++) {
    for (let v = 0; v < size; v++) {
      add[k][v] = Math.max(add[0][v], add[1][v]);
      del[k][v] = Math.max(del[0][v], del[1][v]);
    }
  }
  const out: number[] = [];
  for (let v = 0; v < size; v++) {
    if (add[1][v] === 1 && del[1][v] === 0) {
      out.push(v);
    }
  }
  return out;
}
```

```cpp
#include <algorithm>
#include <vector>

std::vector<int> twoPhaseSet(int n, int size, const std::vector<std::vector<int>>& ops) {
    std::vector<std::vector<int>> add(n, std::vector<int>(size, 0));
    std::vector<std::vector<int>> del(n, std::vector<int>(size, 0));
    for (const auto& item : ops) {
        int k = item[0], put = item[1], v = item[2];
        if (put == 1) {
            add[k][v] = 1;
        } else if (add[k][v] == 1) {
            del[k][v] = 1;
        }
    }
    for (int k = 0; k < n; k++) {
        for (int v = 0; v < size; v++) {
            add[k][v] = std::max(add[0][v], add[1][v]);
            del[k][v] = std::max(del[0][v], del[1][v]);
        }
    }
    std::vector<int> out;
    for (int v = 0; v < size; v++) {
        if (add[1][v] == 1 && del[1][v] == 0) {
            out.push_back(v);
        }
    }
    return out;
}
```

```rust
fn two_phase_set(n: i32, size: i32, ops: &[Vec<i32>]) -> Vec<i32> {
    let mut add = vec![vec![0; size as usize]; n as usize];
    let mut del = vec![vec![0; size as usize]; n as usize];
    for item in ops {
        let (k, put, v) = (item[0], item[1], item[2]);
        if put == 1 {
            add[k as usize][v as usize] = 1;
        } else if add[k as usize][v as usize] == 1 {
            del[k as usize][v as usize] = 1;
        }
    }
    for k in 0..n {
        for v in 0..size {
            add[k as usize][v as usize] = add[0][v as usize].max(add[1][v as usize]);
            del[k as usize][v as usize] = del[0][v as usize].max(del[1][v as usize]);
        }
    }
    let mut out: Vec<i32> = vec![];
    for v in 0..size {
        if add[1][v as usize] == 1 && del[1][v as usize] == 0 {
            out.push(v);
        }
    }
    out
}
```

```csharp
static List<int> TwoPhaseSet(int n, int size, List<List<int>> ops)
{
    List<List<int>> add = Enumerable.Range(0, n).Select(_ => Enumerable.Repeat(0, size).ToList()).ToList();
    List<List<int>> del = Enumerable.Range(0, n).Select(_ => Enumerable.Repeat(0, size).ToList()).ToList();
    foreach (var item in ops)
    {
        int k = item[0], put = item[1], v = item[2];
        if (put == 1)
        {
            add[k][v] = 1;
        }
        else if (add[k][v] == 1)
        {
            del[k][v] = 1;
        }
    }
    for (int k = 0; k < n; k++)
    {
        for (int v = 0; v < size; v++)
        {
            add[k][v] = Math.Max(add[0][v], add[1][v]);
            del[k][v] = Math.Max(del[0][v], del[1][v]);
        }
    }
    var @out = new List<int>();
    for (int v = 0; v < size; v++)
    {
        if (add[1][v] == 1 && del[1][v] == 0)
        {
            @out.Add(v);
        }
    }
    return @out;
}
```
