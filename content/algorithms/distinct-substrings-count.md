---
name: 違う部分文字列の数
category: 文字列
subcategory: 接尾辞構造
complexity: O(n log n)
summary: 文字列に含まれる、違う部分文字列が全部で何種類あるかを数える。
---

## 概要

部分文字列を全部集めると n² 個ほどになる。接尾辞を辞書順に並べると、同じ部分文字列はとなり合う接尾辞の「共通の先頭」としてだけ重なる。だから、全部の数から共通の長さの合計を引けばよい。

## 仕組み

1. 接尾辞を辞書順に並べる
2. それぞれの接尾辞は、長さの数だけ部分文字列を増やす
3. 1 つ前の接尾辞と共通の先頭の分は、もう数えたので引く

## 特性・トレードオフ

- **計算量**: 接尾辞配列と LCP 配列があれば O(n)
- **別の方法**: 接尾辞オートマトンの状態の長さの差を足す

## 実装例

`countDistinct("banana")` の結果は `15`(図と同じ入力)。

```python
def count_distinct(s: str) -> int:
    n = len(s)
    suffix: list[str] = []
    for i in range(n):
        suffix.append(s[i:])
    suffix.sort()
    total = 0
    for i in range(n):
        common = 0
        if i > 0:
            while common < len(suffix[i - 1]) and common < len(suffix[i]) and suffix[i - 1][common] == suffix[i][common]:
                common += 1
        total += len(suffix[i]) - common
    return total
```

```typescript
function countDistinct(s: string): number {
  const n = s.length;
  const suffix: string[] = [];
  for (let i = 0; i < n; i++) {
    suffix.push(s.slice(i));
  }
  suffix.sort();
  let total = 0;
  for (let i = 0; i < n; i++) {
    let common = 0;
    if (i > 0) {
      while (common < suffix[i - 1].length && common < suffix[i].length && suffix[i - 1][common] === suffix[i][common]) {
        common++;
      }
    }
    total += suffix[i].length - common;
  }
  return total;
}
```

```cpp
#include <algorithm>
#include <string>
#include <vector>

int countDistinct(const std::string& s) {
    int n = (int)s.size();
    std::vector<std::string> suffix;
    for (int i = 0; i < n; i++) {
        suffix.push_back(s.substr(i));
    }
    std::sort(suffix.begin(), suffix.end());
    int total = 0;
    for (int i = 0; i < n; i++) {
        int common = 0;
        if (i > 0) {
            while (common < (int)suffix[i - 1].size() && common < (int)suffix[i].size() && suffix[i - 1][common] == suffix[i][common]) {
                common++;
            }
        }
        total += (int)suffix[i].size() - common;
    }
    return total;
}
```

```rust
fn count_distinct(s: &str) -> i32 {
    let n = s.len() as i32;
    let mut suffix: Vec<String> = vec![];
    for i in 0..n {
        suffix.push(s[i as usize..].to_string());
    }
    suffix.sort();
    let mut total: i32 = 0;
    for i in 0..n {
        let mut common: i32 = 0;
        if i > 0 {
            while common < suffix[(i - 1) as usize].len() as i32 && common < suffix[i as usize].len() as i32 && suffix[(i - 1) as usize].as_bytes()[common as usize] as char == suffix[i as usize].as_bytes()[common as usize] as char {
                common += 1;
            }
        }
        total += suffix[i as usize].len() as i32 - common;
    }
    total
}
```

```csharp
static int CountDistinct(string s)
{
    int n = s.Length;
    var suffix = new List<string>();
    for (int i = 0; i < n; i++)
    {
        suffix.Add(s.Substring(i));
    }
    suffix.Sort(string.CompareOrdinal);
    int total = 0;
    for (int i = 0; i < n; i++)
    {
        int common = 0;
        if (i > 0)
        {
            while (common < suffix[i - 1].Length && common < suffix[i].Length && suffix[i - 1][common] == suffix[i][common])
            {
                common++;
            }
        }
        total += suffix[i].Length - common;
    }
    return total;
}
```
