---
name: 外部マージソート
category: ソート
subcategory: 比較ベース
complexity: 読み書き O((N/B) log(N/M))
summary: メモリに収まらないデータを、小分けに整列してからまとめて混ぜるソート。
---

## 概要

ディスク上の大きなファイルは、一度には読み込めない。メモリに入る量だけ整列して書き戻し、できた列の先頭だけを少しずつ読んで混ぜる。データベースの ORDER BY や、MapReduce の途中の並べかえが、いまもこの形。

## 仕組み

1. メモリに入る m 個ずつ読んで整列し、列として書き出す
2. すべての列の先頭を 1 つずつ手元に置く
3. 先頭の中の最小を書き出し、その列から次を読む
4. すべての列が尽きたら終わり

## 特性・トレードオフ

- **読み書きの回数**: 混ぜる段が 1 回なら、全体を 2 往復するだけ
- **列が多いとき**: 先頭の最小をヒープや勝ち抜き戦の木で選ぶ
- **決め手**: 時間のほとんどは読み書き。比較の回数より、段の数を減らすことが効く

## 実装例

`externalMergeSort([9,4,7,1,8,3,6,2,5,10,12,11],4)` の結果は `[1,2,3,4,5,6,7,8,9,10,11,12]`(図と同じ入力)。

```python
def external_merge_sort(data: list[int], m: int) -> list[int]:
    runs: list[list[int]] = []
    for i in range(0, len(data), m):
        part = data[i:min(i + m, len(data))]
        part.sort()
        runs.append(part)
    head = [0] * len(runs)
    out: list[int] = []
    while len(out) < len(data):
        best = -1
        for r in range(len(runs)):
            if head[r] < len(runs[r]) and (best < 0 or runs[r][head[r]] < runs[best][head[best]]):
                best = r
        out.append(runs[best][head[best]])
        head[best] += 1
    return out
```

```typescript
function externalMergeSort(data: number[], m: number): number[] {
  const runs: number[][] = [];
  for (let i = 0; i < data.length; i += m) {
    const part = data.slice(i, Math.min(i + m, data.length));
    part.sort((x, y) => x - y);
    runs.push(part);
  }
  const head = Array<number>(runs.length).fill(0);
  const out: number[] = [];
  while (out.length < data.length) {
    let best = -1;
    for (let r = 0; r < runs.length; r++) {
      if (head[r] < runs[r].length && (best < 0 || runs[r][head[r]] < runs[best][head[best]])) {
        best = r;
      }
    }
    out.push(runs[best][head[best]]);
    head[best]++;
  }
  return out;
}
```

```cpp
#include <algorithm>
#include <vector>

std::vector<int> externalMergeSort(const std::vector<int>& data, int m) {
    std::vector<std::vector<int>> runs;
    for (int i = 0; i < (int)data.size(); i += m) {
        std::vector<int> part = std::vector<int>(data.begin() + i, data.begin() + std::min(i + m, (int)data.size()));
        std::sort(part.begin(), part.end());
        runs.push_back(part);
    }
    std::vector<int> head((int)runs.size(), 0);
    std::vector<int> out;
    while ((int)out.size() < (int)data.size()) {
        int best = -1;
        for (int r = 0; r < (int)runs.size(); r++) {
            if (head[r] < (int)runs[r].size() && (best < 0 || runs[r][head[r]] < runs[best][head[best]])) {
                best = r;
            }
        }
        out.push_back(runs[best][head[best]]);
        head[best]++;
    }
    return out;
}
```

```rust
fn external_merge_sort(data: &[i32], m: i32) -> Vec<i32> {
    let mut runs: Vec<Vec<i32>> = vec![];
    for i in (0..data.len() as i32).step_by(m as usize) {
        let mut part = data[i as usize..(i + m).min(data.len() as i32) as usize].to_vec();
        part.sort();
        runs.push(part.clone());
    }
    let mut head = vec![0; (runs.len() as i32) as usize];
    let mut out: Vec<i32> = vec![];
    while (out.len() as i32) < data.len() as i32 {
        let mut best: i32 = -1;
        for r in 0..runs.len() as i32 {
            if head[r as usize] < runs[r as usize].len() as i32 && (best < 0 || runs[r as usize][head[r as usize] as usize] < runs[best as usize][head[best as usize] as usize]) {
                best = r;
            }
        }
        out.push(runs[best as usize][head[best as usize] as usize]);
        head[best as usize] += 1;
    }
    out
}
```

```csharp
static List<int> ExternalMergeSort(List<int> data, int m)
{
    var runs = new List<List<int>>();
    for (int i = 0; i < data.Count; i += m)
    {
        List<int> part = data.GetRange(i, Math.Min(i + m, data.Count) - i);
        part.Sort();
        runs.Add(part);
    }
    List<int> head = Enumerable.Repeat(0, runs.Count).ToList();
    var @out = new List<int>();
    while (@out.Count < data.Count)
    {
        int best = -1;
        for (int r = 0; r < runs.Count; r++)
        {
            if (head[r] < runs[r].Count && (best < 0 || runs[r][head[r]] < runs[best][head[best]]))
            {
                best = r;
            }
        }
        @out.Add(runs[best][head[best]]);
        head[best]++;
    }
    return @out;
}
```
