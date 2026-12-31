---
name: 同じ文字のない最長の部分
category: 文字列
subcategory: 回文・圧縮その他
complexity: O(n)
summary: 同じ文字が 2 回出ない、最も長い部分文字列を求める。
---

## 概要

部分文字列を全部調べると O(n²) 以上かかる。窓を右に広げ、同じ文字が入ったら、前に出た場所のすぐ後ろまで左端を飛ばす。窓の端はどちらも右にしか動かないので、1 回なぞるだけで済む。

## 仕組み

1. 文字ごとに、最後に見た場所を覚える
2. 右端を 1 つ進める。窓の中に同じ文字があれば、左端をその次へ飛ばす
3. 窓の長さの最大を覚える

## 特性・トレードオフ

- **計算量**: O(n)
- **窓の考え方**: 「条件を満たす、いちばん長い窓」をいつも保つ

## 実装例

`longestUnique("pwabwkeabw")` の結果は `5`(図と同じ入力)。

```python
def longest_unique(s: str) -> int:
    last: dict[str, int] = {}
    left = 0
    best = 0
    for i in range(len(s)):
        seen = last.get(s[i], -1)
        dup = seen >= left
        if dup:
            left = seen + 1
        last[s[i]] = i
        best = max(best, i - left + 1)
    return best
```

```typescript
function longestUnique(s: string): number {
  const last = new Map<string, number>();
  let left = 0;
  let best = 0;
  for (let i = 0; i < s.length; i++) {
    const seen = last.get(s[i]) ?? -1;
    const dup = seen >= left;
    if (dup) {
      left = seen + 1;
    }
    last.set(s[i], i);
    best = Math.max(best, i - left + 1);
  }
  return best;
}
```

```cpp
#include <algorithm>
#include <map>
#include <string>

int longestUnique(const std::string& s) {
    std::map<char, int> last;
    int left = 0;
    int best = 0;
    for (int i = 0; i < (int)s.size(); i++) {
        int seen = last.count(s[i]) ? last.at(s[i]) : -1;
        bool dup = seen >= left;
        if (dup) {
            left = seen + 1;
        }
        last[s[i]] = i;
        best = std::max(best, i - left + 1);
    }
    return best;
}
```

```rust
use std::collections::BTreeMap;

fn longest_unique(s: &str) -> i32 {
    let mut last: BTreeMap<char, i32> = BTreeMap::new();
    let mut left: i32 = 0;
    let mut best: i32 = 0;
    for i in 0..s.len() as i32 {
        let seen = last.get(&(s.as_bytes()[i as usize] as char)).cloned().unwrap_or(-1);
        let dup = seen >= left;
        if dup {
            left = seen + 1;
        }
        last.insert(s.as_bytes()[i as usize] as char, i);
        best = best.max(i - left + 1);
    }
    best
}
```

```csharp
static int LongestUnique(string s)
{
    var last = new Dictionary<char, int>();
    int left = 0;
    int best = 0;
    for (int i = 0; i < s.Length; i++)
    {
        int seen = last.GetValueOrDefault(s[i], -1);
        bool dup = seen >= left;
        if (dup)
        {
            left = seen + 1;
        }
        last[s[i]] = i;
        best = Math.Max(best, i - left + 1);
    }
    return best;
}
```
