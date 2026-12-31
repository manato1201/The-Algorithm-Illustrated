---
name: 自然マージソート
category: ソート
subcategory: 比較ベース
complexity: O(n log r)(r は初めの列の数)
summary: もともと整列している区間を見つけて、それを混ぜていくマージソート。
---

## 概要

現実のデータは、部分的に整列していることが多い。長さ 1 から始めるのでなく、最初から並んでいる区間(ラン)をそのまま使えば、混ぜる回数を減らせる。TimSort の土台になった考え方。

## 仕組み

1. 左から見て、増え続ける所をひと続きの列として区切る
2. 隣り合う列を 2 つずつ混ぜる
3. 列が 1 本になるまで繰り返す

## 特性・トレードオフ

- **計算量**: 列が r 本なら、混ぜる段は log₂ r 回。整列済みなら 1 回見るだけで終わる
- **弱い所**: 逆順の入力では、どの列も長さ 1 になる(TimSort は逆順の列をひっくり返して使う)
- **安定性**: 等しいとき左から取れば安定

## 実装例

`naturalMergeSort([2,5,9,3,4,8,1,7,6])` の結果は `[1,2,3,4,5,6,7,8,9]`(図と同じ入力)。

```python
def find_runs(a: list[int]) -> list[int]:
    # 列の始まりの位置(最後に全体の長さも入れる)
    start = [0]
    for i in range(1, len(a)):
        if a[i] < a[i - 1]:
            start.append(i)
    start.append(len(a))
    return start


def natural_merge_sort(a: list[int]) -> list[int]:
    runs = find_runs(a)
    while len(runs) > 2:
        out: list[int] = []
        r = 0
        while r + 1 < len(runs):
            mid = runs[r + 1]
            hi = runs[r + 2] if r + 2 < len(runs) else mid
            i = runs[r]
            j = mid
            while i < mid or j < hi:
                left = j >= hi or i < mid and a[i] <= a[j]
                out.append(a[i] if left else a[j])
                if left:
                    i += 1
                else:
                    j += 1
            r += 2
        a = out
        runs = find_runs(a)
    return a
```

```typescript
function findRuns(a: number[]): number[] {
  // 列の始まりの位置(最後に全体の長さも入れる)
  const start: number[] = [0];
  for (let i = 1; i < a.length; i++) {
    if (a[i] < a[i - 1]) {
      start.push(i);
    }
  }
  start.push(a.length);
  return start;
}

function naturalMergeSort(a: number[]): number[] {
  let runs = findRuns(a);
  while (runs.length > 2) {
    const out: number[] = [];
    for (let r = 0; r + 1 < runs.length; r += 2) {
      const mid = runs[r + 1];
      const hi = r + 2 < runs.length ? runs[r + 2] : mid;
      let i = runs[r];
      let j = mid;
      while (i < mid || j < hi) {
        const left = j >= hi || i < mid && a[i] <= a[j];
        out.push(left ? a[i] : a[j]);
        if (left) {
          i++;
        } else {
          j++;
        }
      }
    }
    a = out;
    runs = findRuns(a);
  }
  return a;
}
```

```cpp
#include <vector>

std::vector<int> findRuns(const std::vector<int>& a) {
    // 列の始まりの位置(最後に全体の長さも入れる)
    std::vector<int> start = {0};
    for (int i = 1; i < (int)a.size(); i++) {
        if (a[i] < a[i - 1]) {
            start.push_back(i);
        }
    }
    start.push_back((int)a.size());
    return start;
}

std::vector<int> naturalMergeSort(std::vector<int> a) {
    std::vector<int> runs = findRuns(a);
    while ((int)runs.size() > 2) {
        std::vector<int> out;
        for (int r = 0; r + 1 < (int)runs.size(); r += 2) {
            int mid = runs[r + 1];
            int hi = r + 2 < (int)runs.size() ? runs[r + 2] : mid;
            int i = runs[r];
            int j = mid;
            while (i < mid || j < hi) {
                bool left = j >= hi || i < mid && a[i] <= a[j];
                out.push_back(left ? a[i] : a[j]);
                if (left) {
                    i++;
                } else {
                    j++;
                }
            }
        }
        a = out;
        runs = findRuns(a);
    }
    return a;
}
```

```rust
fn find_runs(a: &[i32]) -> Vec<i32> {
    // 列の始まりの位置(最後に全体の長さも入れる)
    let mut start = vec![0];
    for i in 1..a.len() as i32 {
        if a[i as usize] < a[(i - 1) as usize] {
            start.push(i);
        }
    }
    start.push(a.len() as i32);
    start
}

fn natural_merge_sort(a: &[i32]) -> Vec<i32> {
    let mut a = a.to_vec();
    let mut runs = find_runs(&a);
    while runs.len() as i32 > 2 {
        let mut out: Vec<i32> = vec![];
        let mut r: i32 = 0;
        while r + 1 < runs.len() as i32 {
            let mid = runs[(r + 1) as usize];
            let hi = if r + 2 < runs.len() as i32 { runs[(r + 2) as usize] } else { mid };
            let mut i = runs[r as usize];
            let mut j = mid;
            while i < mid || j < hi {
                let left = j >= hi || i < mid && a[i as usize] <= a[j as usize];
                out.push(if left { a[i as usize] } else { a[j as usize] });
                if left {
                    i += 1;
                } else {
                    j += 1;
                }
            }
            r += 2;
        }
        a = out.clone();
        runs = find_runs(&a);
    }
    a
}
```

```csharp
static List<int> FindRuns(List<int> a)
{
    // 列の始まりの位置(最後に全体の長さも入れる)
    var start = new List<int> { 0 };
    for (int i = 1; i < a.Count; i++)
    {
        if (a[i] < a[i - 1])
        {
            start.Add(i);
        }
    }
    start.Add(a.Count);
    return start;
}

static List<int> NaturalMergeSort(List<int> a)
{
    List<int> runs = FindRuns(a);
    while (runs.Count > 2)
    {
        var @out = new List<int>();
        for (int r = 0; r + 1 < runs.Count; r += 2)
        {
            int mid = runs[r + 1];
            int hi = r + 2 < runs.Count ? runs[r + 2] : mid;
            int i = runs[r];
            int j = mid;
            while (i < mid || j < hi)
            {
                bool left = j >= hi || i < mid && a[i] <= a[j];
                @out.Add(left ? a[i] : a[j]);
                if (left)
                {
                    i++;
                }
                else
                {
                    j++;
                }
            }
        }
        a = @out;
        runs = FindRuns(a);
    }
    return a;
}
```
