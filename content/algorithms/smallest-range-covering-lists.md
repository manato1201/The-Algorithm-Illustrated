---
name: 全部の列から 1 つずつ入る最小の幅
category: 貪欲法
subcategory: 基本貪欲法
complexity: O(合計 × 列の数)
summary: 並んだ列のそれぞれから 1 つずつ数を取り、その最小と最大の幅がいちばん狭くなる組を、最小の物だけを進めて見つける。
---

## 概要

いくつかの店の値段表から、似た値段の品を 1 つずつ選びたい、というような問題。幅を狭くするには、最大を下げるか、最小を上げるしかない。列は小さい順なので、できるのは「最小の列を 1 つ進める」ことだけ。だから迷うところがない。

## 仕組み

1. それぞれの列の先頭を取る
2. 最小と最大の幅を測り、いちばん狭ければ覚える
3. 最小の列を 1 つ進める
4. どれかの列が終わったら終わり

## 特性・トレードオフ

- **速くする**: 列が多いときは、最小を山で管理する

## 実装例

`smallestRange([[4,10,15,24,26],[0,9,12,20,25],[5,18,22,30,33]])` の結果は `[22,25]`(図と同じ入力)。

```python
def smallest_range(rows: list[list[int]]) -> list[int]:
    at = [0] * len(rows)
    best = [-1000000, 1000000]
    while True:
        lo = 0
        hi = 0
        for r in range(1, len(rows)):
            if rows[r][at[r]] < rows[lo][at[lo]]:
                lo = r
            if rows[r][at[r]] > rows[hi][at[hi]]:
                hi = r
        a = rows[lo][at[lo]]
        b = rows[hi][at[hi]]
        better = b - a < best[1] - best[0]
        if better:
            best = [a, b]
        at[lo] += 1
        if at[lo] == len(rows[lo]):
            break
    return best
```

```typescript
function smallestRange(rows: number[][]): number[] {
  const at = Array<number>(rows.length).fill(0);
  let best = [-1000000, 1000000];
  while (true) {
    let lo = 0;
    let hi = 0;
    for (let r = 1; r < rows.length; r++) {
      if (rows[r][at[r]] < rows[lo][at[lo]]) {
        lo = r;
      }
      if (rows[r][at[r]] > rows[hi][at[hi]]) {
        hi = r;
      }
    }
    const a = rows[lo][at[lo]];
    const b = rows[hi][at[hi]];
    const better = b - a < best[1] - best[0];
    if (better) {
      best = [a, b];
    }
    at[lo]++;
    if (at[lo] === rows[lo].length) {
      break;
    }
  }
  return best;
}
```

```cpp
#include <vector>

std::vector<int> smallestRange(const std::vector<std::vector<int>>& rows) {
    std::vector<int> at((int)rows.size(), 0);
    std::vector<int> best = {-1000000, 1000000};
    while (true) {
        int lo = 0;
        int hi = 0;
        for (int r = 1; r < (int)rows.size(); r++) {
            if (rows[r][at[r]] < rows[lo][at[lo]]) {
                lo = r;
            }
            if (rows[r][at[r]] > rows[hi][at[hi]]) {
                hi = r;
            }
        }
        int a = rows[lo][at[lo]];
        int b = rows[hi][at[hi]];
        bool better = b - a < best[1] - best[0];
        if (better) {
            best = std::vector<int>{a, b};
        }
        at[lo]++;
        if (at[lo] == (int)rows[lo].size()) {
            break;
        }
    }
    return best;
}
```

```rust
fn smallest_range(rows: &[Vec<i32>]) -> Vec<i32> {
    let mut at = vec![0; (rows.len() as i32) as usize];
    let mut best = vec![-1000000, 1000000];
    loop {
        let mut lo: i32 = 0;
        let mut hi: i32 = 0;
        for r in 1..rows.len() as i32 {
            if rows[r as usize][at[r as usize] as usize] < rows[lo as usize][at[lo as usize] as usize] {
                lo = r;
            }
            if rows[r as usize][at[r as usize] as usize] > rows[hi as usize][at[hi as usize] as usize] {
                hi = r;
            }
        }
        let a = rows[lo as usize][at[lo as usize] as usize];
        let b = rows[hi as usize][at[hi as usize] as usize];
        let better = b - a < best[1] - best[0];
        if better {
            best = vec![a, b];
        }
        at[lo as usize] += 1;
        if at[lo as usize] == rows[lo as usize].len() as i32 {
            break;
        }
    }
    best
}
```

```csharp
static List<int> SmallestRange(List<List<int>> rows)
{
    List<int> at = Enumerable.Repeat(0, rows.Count).ToList();
    var best = new List<int> { -1000000, 1000000 };
    while (true)
    {
        int lo = 0;
        int hi = 0;
        for (int r = 1; r < rows.Count; r++)
        {
            if (rows[r][at[r]] < rows[lo][at[lo]])
            {
                lo = r;
            }
            if (rows[r][at[r]] > rows[hi][at[hi]])
            {
                hi = r;
            }
        }
        int a = rows[lo][at[lo]];
        int b = rows[hi][at[hi]];
        bool better = b - a < best[1] - best[0];
        if (better)
        {
            best = new List<int> { a, b };
        }
        at[lo]++;
        if (at[lo] == rows[lo].Count)
        {
            break;
        }
    }
    return best;
}
```
