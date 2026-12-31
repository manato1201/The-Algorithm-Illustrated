---
name: 最長の連続する整数
category: ゲーム/競技プログラミング
subcategory: 競技プログラミング典型
complexity: O(n)
summary: 並べ替えずに、1 つ小さい数がない数だけを始まりとして数え上げ、連番の最長を求める。
---

## 概要

並べれば簡単だが、並べ替えの O(n log n) もいらない。表に入れておけば「次の数があるか」は一瞬で分かる。すべての数から数え始めると遅いが、「前の数がない数」からだけ数えれば、どの数も 1 回しか通らない。むだな出発点を捨てる、という考え方の練習。

## 仕組み

1. 全部の数を表に入れる
2. 1 つ小さい数が表にない数だけを、出発点にする
3. そこから 1 ずつ増やして、続く長さを数える

## 特性・トレードオフ

- **計算量**: 数え上げは、全部合わせて n 回
- **別の方法**: 区間の両端に長さを書いておく方法もある

## 実装例

`longestRun([12,4,7,5,11,3,6,20,13])` の結果は `5`(図と同じ入力)。

```python
def longest_run(data: list[int]) -> int:
    all: set[int] = set()
    for v in data:
        all.add(v)
    best = 0
    for v in data:
        if v - 1 in all:
            continue
        len_ = 1
        while v + len_ in all:
            len_ += 1
        best = max(best, len_)
    return best
```

```typescript
function longestRun(data: number[]): number {
  const all = new Set<number>();
  for (const v of data) {
    all.add(v);
  }
  let best = 0;
  for (const v of data) {
    if (all.has(v - 1)) {
      continue;
    }
    let len = 1;
    while (all.has(v + len)) {
      len++;
    }
    best = Math.max(best, len);
  }
  return best;
}
```

```cpp
#include <algorithm>
#include <set>
#include <vector>

int longestRun(const std::vector<int>& data) {
    std::set<int> all;
    for (int v : data) {
        all.insert(v);
    }
    int best = 0;
    for (int v : data) {
        if (all.count(v - 1) > 0) {
            continue;
        }
        int len = 1;
        while (all.count(v + len) > 0) {
            len++;
        }
        best = std::max(best, len);
    }
    return best;
}
```

```rust
use std::collections::BTreeSet;

fn longest_run(data: &[i32]) -> i32 {
    let mut all: BTreeSet<i32> = BTreeSet::new();
    for &v in data {
        all.insert(v);
    }
    let mut best: i32 = 0;
    for &v in data {
        if all.contains(&(v - 1)) {
            continue;
        }
        let mut len: i32 = 1;
        while all.contains(&(v + len)) {
            len += 1;
        }
        best = best.max(len);
    }
    best
}
```

```csharp
static int LongestRun(List<int> data)
{
    var all = new HashSet<int>();
    foreach (int v in data)
    {
        all.Add(v);
    }
    int best = 0;
    foreach (int v in data)
    {
        if (all.Contains(v - 1))
        {
            continue;
        }
        int len = 1;
        while (all.Contains(v + len))
        {
            len++;
        }
        best = Math.Max(best, len);
    }
    return best;
}
```
