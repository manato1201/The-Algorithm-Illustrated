---
name: 永続配列
category: データ構造
subcategory: 区間・累積クエリ構造
complexity: O(log n)
summary: 書きかえても前の版が残り、どの時点の中身も読める配列。
---

## 概要

「元に戻す」や、途中で枝分かれする編集の歴史を持ちたいとき、毎回配列を丸ごと写すのは無駄が多い。木で持てば、書きかえる場所から根までの点だけを新しく作り、残りは前の版と共有できる。

## 仕組み

1. 配列を、葉に値を持つ木にする
2. 書きかえるときは、根から葉までの点だけを新しく作る
3. 新しい根が新しい版。前の根をたどれば、前の版が読める

## 特性・トレードオフ

- **計算量**: 読み書きが O(log n)。増える点も 1 回に log n 個
- **共有**: 変わらない枝は、版どうしで同じものを指す
- **使いどころ**: 取り消し、関数型の言語の配列

## 実装例

`persistent([7,3,5,1],[[0,2,9],[1,0,4]],[[0,2],[1,2],[2,0],[1,0]])` の結果は `[5,9,4,7]`(図と同じ入力)。

```python
def write(left: list[int], right: list[int], value: list[int], v: int, lo: int, hi: int, at: int, x: int) -> int:
    id_ = len(left)
    left.append(-1)
    right.append(-1)
    value.append(x)
    if hi - lo == 1:
        return id_
    mid = (lo + hi) // 2
    if at < mid:
        left[id_] = write(left, right, value, left[v], lo, mid, at, x)
        right[id_] = right[v]
    else:
        left[id_] = left[v]
        right[id_] = write(left, right, value, right[v], mid, hi, at, x)
    value[id_] = 0
    return id_


def persistent(a: list[int], edits: list[list[int]], reads: list[list[int]]) -> list[int]:
    left = [1, 3, 5, -1, -1, -1, -1]
    right = [2, 4, 6, -1, -1, -1, -1]
    value = [0] * 3
    for x in a:
        value.append(x)
    roots = [0]
    out: list[int] = []
    for from_, at, x in edits:
        r = write(left, right, value, roots[from_], 0, len(a), at, x)
        roots.append(r)
    for ver, at in reads:
        v = roots[ver]
        lo = 0
        hi = len(a)
        while hi - lo > 1:
            mid = (lo + hi) // 2
            if at < mid:
                v = left[v]
                hi = mid
            else:
                v = right[v]
                lo = mid
        out.append(value[v])
    return out
```

```typescript
function write(left: number[], right: number[], value: number[], v: number, lo: number, hi: number, at: number, x: number): number {
  const id = left.length;
  left.push(-1);
  right.push(-1);
  value.push(x);
  if (hi - lo === 1) {
    return id;
  }
  const mid = Math.floor((lo + hi) / 2);
  if (at < mid) {
    left[id] = write(left, right, value, left[v], lo, mid, at, x);
    right[id] = right[v];
  } else {
    left[id] = left[v];
    right[id] = write(left, right, value, right[v], mid, hi, at, x);
  }
  value[id] = 0;
  return id;
}

function persistent(a: number[], edits: number[][], reads: number[][]): number[] {
  const left: number[] = [1, 3, 5, -1, -1, -1, -1];
  const right: number[] = [2, 4, 6, -1, -1, -1, -1];
  const value = Array<number>(3).fill(0);
  for (const x of a) {
    value.push(x);
  }
  const roots: number[] = [0];
  const out: number[] = [];
  for (const [from, at, x] of edits) {
    const r = write(left, right, value, roots[from], 0, a.length, at, x);
    roots.push(r);
  }
  for (const [ver, at] of reads) {
    let v = roots[ver];
    let lo = 0;
    let hi = a.length;
    while (hi - lo > 1) {
      const mid = Math.floor((lo + hi) / 2);
      if (at < mid) {
        v = left[v];
        hi = mid;
      } else {
        v = right[v];
        lo = mid;
      }
    }
    out.push(value[v]);
  }
  return out;
}
```

```cpp
#include <vector>

int write(std::vector<int>& left, std::vector<int>& right, std::vector<int>& value, int v, int lo, int hi, int at, int x) {
    int id = (int)left.size();
    left.push_back(-1);
    right.push_back(-1);
    value.push_back(x);
    if (hi - lo == 1) {
        return id;
    }
    int mid = (lo + hi) / 2;
    if (at < mid) {
        left[id] = write(left, right, value, left[v], lo, mid, at, x);
        right[id] = right[v];
    } else {
        left[id] = left[v];
        right[id] = write(left, right, value, right[v], mid, hi, at, x);
    }
    value[id] = 0;
    return id;
}

std::vector<int> persistent(const std::vector<int>& a, const std::vector<std::vector<int>>& edits, const std::vector<std::vector<int>>& reads) {
    std::vector<int> left = {1, 3, 5, -1, -1, -1, -1};
    std::vector<int> right = {2, 4, 6, -1, -1, -1, -1};
    std::vector<int> value(3, 0);
    for (int x : a) {
        value.push_back(x);
    }
    std::vector<int> roots = {0};
    std::vector<int> out;
    for (const auto& item : edits) {
        int from = item[0], at = item[1], x = item[2];
        int r = write(left, right, value, roots[from], 0, (int)a.size(), at, x);
        roots.push_back(r);
    }
    for (const auto& item2 : reads) {
        int ver = item2[0], at = item2[1];
        int v = roots[ver];
        int lo = 0;
        int hi = (int)a.size();
        while (hi - lo > 1) {
            int mid = (lo + hi) / 2;
            if (at < mid) {
                v = left[v];
                hi = mid;
            } else {
                v = right[v];
                lo = mid;
            }
        }
        out.push_back(value[v]);
    }
    return out;
}
```

```rust
fn write(left: &mut Vec<i32>, right: &mut Vec<i32>, value: &mut Vec<i32>, v: i32, lo: i32, hi: i32, at: i32, x: i32) -> i32 {
    let id = left.len() as i32;
    left.push(-1);
    right.push(-1);
    value.push(x);
    if hi - lo == 1 {
        return id;
    }
    let mid = (lo + hi) / 2;
    if at < mid {
        let v_now = left[v as usize];
        left[id as usize] = write(left, right, value, v_now, lo, mid, at, x);
        right[id as usize] = right[v as usize];
    } else {
        left[id as usize] = left[v as usize];
        let v_now = right[v as usize];
        right[id as usize] = write(left, right, value, v_now, mid, hi, at, x);
    }
    value[id as usize] = 0;
    id
}

fn persistent(a: &[i32], edits: &[Vec<i32>], reads: &[Vec<i32>]) -> Vec<i32> {
    let mut left = vec![1, 3, 5, -1, -1, -1, -1];
    let mut right = vec![2, 4, 6, -1, -1, -1, -1];
    let mut value = vec![0; 3];
    for &x in a {
        value.push(x);
    }
    let mut roots = vec![0];
    let mut out: Vec<i32> = vec![];
    for item in edits {
        let (from, at, x) = (item[0], item[1], item[2]);
        let r = write(&mut left, &mut right, &mut value, roots[from as usize], 0, a.len() as i32, at, x);
        roots.push(r);
    }
    for item in reads {
        let (ver, at) = (item[0], item[1]);
        let mut v = roots[ver as usize];
        let mut lo: i32 = 0;
        let mut hi = a.len() as i32;
        while hi - lo > 1 {
            let mid = (lo + hi) / 2;
            if at < mid {
                v = left[v as usize];
                hi = mid;
            } else {
                v = right[v as usize];
                lo = mid;
            }
        }
        out.push(value[v as usize]);
    }
    out
}
```

```csharp
static int Write(List<int> left, List<int> right, List<int> value, int v, int lo, int hi, int at, int x)
{
    int id = left.Count;
    left.Add(-1);
    right.Add(-1);
    value.Add(x);
    if (hi - lo == 1)
    {
        return id;
    }
    int mid = (lo + hi) / 2;
    if (at < mid)
    {
        left[id] = Write(left, right, value, left[v], lo, mid, at, x);
        right[id] = right[v];
    }
    else
    {
        left[id] = left[v];
        right[id] = Write(left, right, value, right[v], mid, hi, at, x);
    }
    value[id] = 0;
    return id;
}

static List<int> Persistent(List<int> a, List<List<int>> edits, List<List<int>> reads)
{
    var left = new List<int> { 1, 3, 5, -1, -1, -1, -1 };
    var right = new List<int> { 2, 4, 6, -1, -1, -1, -1 };
    List<int> value = Enumerable.Repeat(0, 3).ToList();
    foreach (int x in a)
    {
        value.Add(x);
    }
    var roots = new List<int> { 0 };
    var @out = new List<int>();
    foreach (var item in edits)
    {
        int from = item[0], at = item[1], x = item[2];
        int r = Write(left, right, value, roots[from], 0, a.Count, at, x);
        roots.Add(r);
    }
    foreach (var item2 in reads)
    {
        int ver = item2[0], at = item2[1];
        int v = roots[ver];
        int lo = 0;
        int hi = a.Count;
        while (hi - lo > 1)
        {
            int mid = (lo + hi) / 2;
            if (at < mid)
            {
                v = left[v];
                hi = mid;
            }
            else
            {
                v = right[v];
                lo = mid;
            }
        }
        @out.Add(value[v]);
    }
    return @out;
}
```
