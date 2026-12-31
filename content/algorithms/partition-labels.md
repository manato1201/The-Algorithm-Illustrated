---
name: 文字の区切り分け
category: 貪欲法
subcategory: 基本貪欲法
complexity: O(n)
summary: 同じ文字が 1 つの区切りだけに入るように、文字列をできるだけ細かく分ける。
---

## 概要

ある文字を区切りに入れたら、その文字の最後の場所までは切れない。最後の場所をあらかじめ調べておけば、「いまの区切りがどこまで延びるか」を持って 1 回なぞるだけで、最も細かい分け方が決まる。

## 仕組み

1. 文字ごとに、最後に出る場所を調べる
2. 左から見て、区切りの終わりを「見た文字の最後の場所」まで延ばす
3. いまの場所が終わりに追いついたら、そこで切る

## 特性・トレードオフ

- **計算量**: 2 回なぞるだけの O(n)
- **見方**: 文字ごとの「最初〜最後」の区間を合併しているのと同じ

## 実装例

`partitionLabels("ababcbacadefegde")` の結果は `[9,7]`(図と同じ入力)。

```python
def partition_labels(s: str) -> list[int]:
    last: dict[str, int] = {}
    out: list[int] = []
    for i in range(len(s)):
        last[s[i]] = i
    start = 0
    end = 0
    for i in range(len(s)):
        end = max(end, last[s[i]])
        if i == end:
            out.append(end - start + 1)
            start = i + 1
    return out
```

```typescript
function partitionLabels(s: string): number[] {
  const last = new Map<string, number>();
  const out: number[] = [];
  for (let i = 0; i < s.length; i++) {
    last.set(s[i], i);
  }
  let start = 0;
  let end = 0;
  for (let i = 0; i < s.length; i++) {
    end = Math.max(end, last.get(s[i])!);
    if (i === end) {
      out.push(end - start + 1);
      start = i + 1;
    }
  }
  return out;
}
```

```cpp
#include <algorithm>
#include <map>
#include <string>
#include <vector>

std::vector<int> partitionLabels(const std::string& s) {
    std::map<char, int> last;
    std::vector<int> out;
    for (int i = 0; i < (int)s.size(); i++) {
        last[s[i]] = i;
    }
    int start = 0;
    int end = 0;
    for (int i = 0; i < (int)s.size(); i++) {
        end = std::max(end, last.at(s[i]));
        if (i == end) {
            out.push_back(end - start + 1);
            start = i + 1;
        }
    }
    return out;
}
```

```rust
use std::collections::BTreeMap;

fn partition_labels(s: &str) -> Vec<i32> {
    let mut last: BTreeMap<char, i32> = BTreeMap::new();
    let mut out: Vec<i32> = vec![];
    for i in 0..s.len() as i32 {
        last.insert(s.as_bytes()[i as usize] as char, i);
    }
    let mut start: i32 = 0;
    let mut end: i32 = 0;
    for i in 0..s.len() as i32 {
        end = end.max(last[&(s.as_bytes()[i as usize] as char)]);
        if i == end {
            out.push(end - start + 1);
            start = i + 1;
        }
    }
    out
}
```

```csharp
static List<int> PartitionLabels(string s)
{
    var last = new Dictionary<char, int>();
    var @out = new List<int>();
    for (int i = 0; i < s.Length; i++)
    {
        last[s[i]] = i;
    }
    int start = 0;
    int end = 0;
    for (int i = 0; i < s.Length; i++)
    {
        end = Math.Max(end, last[s[i]]);
        if (i == end)
        {
            @out.Add(end - start + 1);
            start = i + 1;
        }
    }
    return @out;
}
```
