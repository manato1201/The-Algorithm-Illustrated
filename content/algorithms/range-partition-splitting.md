---
name: 範囲パーティションの分割
category: 分散システム
subcategory: データ分散・整合性
complexity: 探すのに O(log 区間の数)
summary: キーの順番で区間に分けて台に置き、あふれた区間を真ん中で 2 つに割って、混んだ所だけを広げる。
---

## 概要

ハッシュで散らすと均等にはなるが、「1 月から 3 月まで」のような範囲の検索が全部の台に広がってしまう。2006 年に発表されたグーグルの Bigtable は、キーの順番を保ったまま区間に切り、大きくなった区間だけを割って別の台へ移す方法を採った。

## 仕組み

1. キーの入る区間を、境目から二分探索で探す
2. 区間がいっぱいになったら、真ん中で 2 つに割る
3. 割れた片方を、空いている台へ移す

## 特性・トレードオフ

- **長所**: 範囲の検索が、続いた区間だけで済む
- **弱点**: 時刻のように増え続けるキーだと、最後の区間だけが混む

## 実装例

`rangeSplit([42,17,63,8,55,71,29,90,58,60,12,66,57,95,61,35],4)` の結果は `[[8,12],[17,29,35],[42,55],[57,58,60,61],[63,66],[71,90,95]]`(図と同じ入力)。

```python
def range_split(keys: list[int], cap: int) -> list[list[int]]:
    part = [[]]
    low = [0]
    for key in keys:
        lo = 0
        hi = len(low)
        while hi - lo > 1:
            m = (lo + hi) // 2
            if low[m] <= key:
                lo = m
            else:
                hi = m
        part[lo].append(key)
        part[lo].sort()
        if len(part[lo]) > cap:
            half = len(part[lo]) // 2
            right = part[lo][half:]
            part[lo] = part[lo][0:half]
            part.insert(lo + 1, right)
            low.insert(lo + 1, right[0])
    return part
```

```typescript
function rangeSplit(keys: number[], cap: number): number[][] {
  const part: number[][] = [[]];
  const low = [0];
  for (const key of keys) {
    let lo = 0;
    let hi = low.length;
    while (hi - lo > 1) {
      const m = Math.floor((lo + hi) / 2);
      if (low[m] <= key) {
        lo = m;
      } else {
        hi = m;
      }
    }
    part[lo].push(key);
    part[lo].sort((x, y) => x - y);
    if (part[lo].length > cap) {
      const half = Math.floor(part[lo].length / 2);
      const right = part[lo].slice(half);
      part[lo] = part[lo].slice(0, half);
      part.splice(lo + 1, 0, right);
      low.splice(lo + 1, 0, right[0]);
    }
  }
  return part;
}
```

```cpp
#include <algorithm>
#include <vector>

std::vector<std::vector<int>> rangeSplit(const std::vector<int>& keys, int cap) {
    std::vector<std::vector<int>> part = {std::vector<int>{}};
    std::vector<int> low = {0};
    for (int key : keys) {
        int lo = 0;
        int hi = (int)low.size();
        while (hi - lo > 1) {
            int m = (lo + hi) / 2;
            if (low[m] <= key) {
                lo = m;
            } else {
                hi = m;
            }
        }
        part[lo].push_back(key);
        std::sort(part[lo].begin(), part[lo].end());
        if ((int)part[lo].size() > cap) {
            int half = (int)part[lo].size() / 2;
            std::vector<int> right = std::vector<int>(part[lo].begin() + half, part[lo].end());
            part[lo] = std::vector<int>(part[lo].begin() + 0, part[lo].begin() + half);
            part.insert(part.begin() + (lo + 1), right);
            low.insert(low.begin() + (lo + 1), right[0]);
        }
    }
    return part;
}
```

```rust
fn range_split(keys: &[i32], cap: i32) -> Vec<Vec<i32>> {
    let mut part = vec![vec![]];
    let mut low = vec![0];
    for &key in keys {
        let mut lo: i32 = 0;
        let mut hi = low.len() as i32;
        while hi - lo > 1 {
            let m = (lo + hi) / 2;
            if low[m as usize] <= key {
                lo = m;
            } else {
                hi = m;
            }
        }
        part[lo as usize].push(key);
        part[lo as usize].sort();
        if part[lo as usize].len() as i32 > cap {
            let half = part[lo as usize].len() as i32 / 2;
            let right = part[lo as usize][half as usize..].to_vec();
            part[lo as usize] = part[lo as usize][0..half as usize].to_vec();
            part.insert((lo + 1) as usize, right.clone());
            low.insert((lo + 1) as usize, right[0]);
        }
    }
    part
}
```

```csharp
static List<List<int>> RangeSplit(List<int> keys, int cap)
{
    var part = new List<List<int>> { new List<int>() };
    var low = new List<int> { 0 };
    foreach (int key in keys)
    {
        int lo = 0;
        int hi = low.Count;
        while (hi - lo > 1)
        {
            int m = (lo + hi) / 2;
            if (low[m] <= key)
            {
                lo = m;
            }
            else
            {
                hi = m;
            }
        }
        part[lo].Add(key);
        part[lo].Sort();
        if (part[lo].Count > cap)
        {
            int half = part[lo].Count / 2;
            List<int> right = part[lo].GetRange(half, part[lo].Count - half);
            part[lo] = part[lo].GetRange(0, half - 0);
            part.Insert((int)(lo + 1), right);
            low.Insert((int)(lo + 1), right[0]);
        }
    }
    return part;
}
```
