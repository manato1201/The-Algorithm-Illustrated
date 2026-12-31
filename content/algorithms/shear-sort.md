---
name: シアーソート
category: ソート
subcategory: 比較ベース
complexity: O(√n log n) 段(並列)
summary: 格子に並べて、行の整列と列の整列を交互に行う並列ソート。
---

## 概要

計算機が格子状につながっていて、隣としか通信できないときのソート。行は 1 行ごとに向きを変え(ヘビ順)、列は上から下へ整列する。これを log 回ほど繰り返すだけで、全体がヘビ順に並ぶ。

## 仕組み

1. 偶数行は左から右へ、奇数行は右から左へ整列する
2. すべての列を、上から下へ整列する
3. ⌈log₂ 行数⌉ + 1 回くり返し、最後に行を整列する
4. ヘビの順に読むと、整列した列になる

## 特性・トレードオフ

- **なぜ並ぶか**: 0 と 1 だけの入力で考えると、混ざった行が 1 巡で半分に減る
- **通信**: 隣どうしだけで済む。GPU や網の計算機に向く
- **段の数**: √n × √n の格子で O(√n log n)

## 実装例

`shearSort([[8,3,14,6],[11,1,9,16],[5,13,2,10],[15,7,12,4]])` の結果は `[1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16]`(図と同じ入力)。

```python
def sort_line(v: list[int], down: bool) -> list[int]:
    w = v[:]
    w.sort()
    if down:
        w.reverse()
    return w


def shear_sort(m: list[list[int]]) -> list[int]:
    m = [row[:] for row in m]
    rows = len(m)
    cols = len(m[0])
    size = 1
    rounds = 1
    while size < rows:
        size *= 2
        rounds += 1
    for t in range(rounds):
        for r in range(rows):
            m[r] = sort_line(m[r], r % 2 == 1)
        if t < rounds - 1:
            for c in range(cols):
                col: list[int] = []
                for r in range(rows):
                    col.append(m[r][c])
                col = sort_line(col, False)
                for r in range(rows):
                    m[r][c] = col[r]
    out: list[int] = []
    for r in range(rows):
        line = m[r] if r % 2 == 0 else sort_line(m[r], False)
        for x in line:
            out.append(x)
    return out
```

```typescript
function sortLine(v: number[], down: boolean): number[] {
  const w = [...v];
  w.sort((x, y) => x - y);
  if (down) {
    w.reverse();
  }
  return w;
}

function shearSort(m: number[][]): number[] {
  m = m.map((row) => [...row]);
  const rows = m.length;
  const cols = m[0].length;
  let size = 1;
  let rounds = 1;
  while (size < rows) {
    size *= 2;
    rounds++;
  }
  for (let t = 0; t < rounds; t++) {
    for (let r = 0; r < rows; r++) {
      m[r] = sortLine(m[r], r % 2 === 1);
    }
    if (t < rounds - 1) {
      for (let c = 0; c < cols; c++) {
        let col: number[] = [];
        for (let r = 0; r < rows; r++) {
          col.push(m[r][c]);
        }
        col = sortLine(col, false);
        for (let r = 0; r < rows; r++) {
          m[r][c] = col[r];
        }
      }
    }
  }
  const out: number[] = [];
  for (let r = 0; r < rows; r++) {
    const line = r % 2 === 0 ? m[r] : sortLine(m[r], false);
    for (const x of line) {
      out.push(x);
    }
  }
  return out;
}
```

```cpp
#include <algorithm>
#include <vector>

std::vector<int> sortLine(const std::vector<int>& v, bool down) {
    std::vector<int> w = v;
    std::sort(w.begin(), w.end());
    if (down) {
        std::reverse(w.begin(), w.end());
    }
    return w;
}

std::vector<int> shearSort(std::vector<std::vector<int>> m) {
    int rows = (int)m.size();
    int cols = (int)m[0].size();
    int size = 1;
    int rounds = 1;
    while (size < rows) {
        size *= 2;
        rounds++;
    }
    for (int t = 0; t < rounds; t++) {
        for (int r = 0; r < rows; r++) {
            m[r] = sortLine(m[r], r % 2 == 1);
        }
        if (t < rounds - 1) {
            for (int c = 0; c < cols; c++) {
                std::vector<int> col;
                for (int r = 0; r < rows; r++) {
                    col.push_back(m[r][c]);
                }
                col = sortLine(col, false);
                for (int r = 0; r < rows; r++) {
                    m[r][c] = col[r];
                }
            }
        }
    }
    std::vector<int> out;
    for (int r = 0; r < rows; r++) {
        std::vector<int> line = r % 2 == 0 ? m[r] : sortLine(m[r], false);
        for (int x : line) {
            out.push_back(x);
        }
    }
    return out;
}
```

```rust
fn sort_line(v: &[i32], down: bool) -> Vec<i32> {
    let mut w = v.to_vec();
    w.sort();
    if down {
        w.reverse();
    }
    w
}

fn shear_sort(m: &[Vec<i32>]) -> Vec<i32> {
    let mut m = m.to_vec();
    let rows = m.len() as i32;
    let cols = m[0].len() as i32;
    let mut size: i32 = 1;
    let mut rounds: i32 = 1;
    while size < rows {
        size *= 2;
        rounds += 1;
    }
    for t in 0..rounds {
        for r in 0..rows {
            m[r as usize] = sort_line(&m[r as usize], r % 2 == 1);
        }
        if t < rounds - 1 {
            for c in 0..cols {
                let mut col: Vec<i32> = vec![];
                for r in 0..rows {
                    col.push(m[r as usize][c as usize]);
                }
                col = sort_line(&col, false);
                for r in 0..rows {
                    m[r as usize][c as usize] = col[r as usize];
                }
            }
        }
    }
    let mut out: Vec<i32> = vec![];
    for r in 0..rows {
        let line = if r % 2 == 0 { m[r as usize].clone() } else { sort_line(&m[r as usize], false) };
        for &x in &line {
            out.push(x);
        }
    }
    out
}
```

```csharp
static List<int> SortLine(List<int> v, bool down)
{
    var w = new List<int>(v);
    w.Sort();
    if (down)
    {
        w.Reverse();
    }
    return w;
}

static List<int> ShearSort(List<List<int>> m)
{
    m = m.Select(row => new List<int>(row)).ToList();
    int rows = m.Count;
    int cols = m[0].Count;
    int size = 1;
    int rounds = 1;
    while (size < rows)
    {
        size *= 2;
        rounds++;
    }
    for (int t = 0; t < rounds; t++)
    {
        for (int r = 0; r < rows; r++)
        {
            m[r] = SortLine(m[r], r % 2 == 1);
        }
        if (t < rounds - 1)
        {
            for (int c = 0; c < cols; c++)
            {
                var col = new List<int>();
                for (int r = 0; r < rows; r++)
                {
                    col.Add(m[r][c]);
                }
                col = SortLine(col, false);
                for (int r = 0; r < rows; r++)
                {
                    m[r][c] = col[r];
                }
            }
        }
    }
    var @out = new List<int>();
    for (int r = 0; r < rows; r++)
    {
        List<int> line = r % 2 == 0 ? m[r] : SortLine(m[r], false);
        foreach (int x in line)
        {
            @out.Add(x);
        }
    }
    return @out;
}
```
