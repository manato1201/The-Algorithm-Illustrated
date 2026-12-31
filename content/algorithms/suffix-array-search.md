---
name: 接尾辞配列での検索
category: 文字列
subcategory: 接尾辞構造
complexity: O(m log n)
summary: 接尾辞配列の上を二分探索して、語の現れる場所をまとめて見つける。
---

## 概要

語が本文のどこかにあれば、その語で始まる接尾辞が必ずある。接尾辞は辞書順に並んでいるので、同じ語で始まるものは 1 か所に固まる。始まりと終わりを二分探索すれば、何回現れるかも一度に分かる。

## 仕組み

1. 真ん中の接尾辞の先頭と、語を比べる
2. 語より小さければ右へ、そうでなければ左へ絞る
3. 「語より大きくなる場所」も同じように探し、間が答え

## 特性・トレードオフ

- **計算量**: 語の長さ m × log n
- **準備**: 接尾辞配列を 1 回作れば、何度でも引ける
- **LCP 配列を使うと**: O(m + log n) まで速くなる

## 実装例

`search("abracadabra",[10,7,0,3,5,8,1,4,6,9,2],"abra")` の結果は `[7,0]`(図と同じ入力)。

```python
def lower_bound(s: str, sa: list[int], word: str, after: bool) -> int:
    lo = 0
    hi = len(sa)
    while lo < hi:
        mid = (lo + hi) // 2
        head = s[sa[mid]:min(len(s), sa[mid] + len(word))]
        right = head <= word if after else head < word
        if right:
            lo = mid + 1
        else:
            hi = mid
    return lo


def search(s: str, sa: list[int], word: str) -> list[int]:
    from_ = lower_bound(s, sa, word, False)
    to = lower_bound(s, sa, word, True)
    return sa[from_:to]
```

```typescript
function lowerBound(s: string, sa: number[], word: string, after: boolean): number {
  let lo = 0;
  let hi = sa.length;
  while (lo < hi) {
    const mid = Math.floor((lo + hi) / 2);
    const head = s.slice(sa[mid], Math.min(s.length, sa[mid] + word.length));
    const right = after ? head <= word : head < word;
    if (right) {
      lo = mid + 1;
    } else {
      hi = mid;
    }
  }
  return lo;
}

function search(s: string, sa: number[], word: string): number[] {
  const from = lowerBound(s, sa, word, false);
  const to = lowerBound(s, sa, word, true);
  return sa.slice(from, to);
}
```

```cpp
#include <algorithm>
#include <string>
#include <vector>

int lowerBound(const std::string& s, const std::vector<int>& sa, const std::string& word, bool after) {
    int lo = 0;
    int hi = (int)sa.size();
    while (lo < hi) {
        int mid = (lo + hi) / 2;
        std::string head = s.substr(sa[mid], std::min((int)s.size(), sa[mid] + (int)word.size()) - sa[mid]);
        bool right = after ? head <= word : head < word;
        if (right) {
            lo = mid + 1;
        } else {
            hi = mid;
        }
    }
    return lo;
}

std::vector<int> search(const std::string& s, const std::vector<int>& sa, const std::string& word) {
    int from = lowerBound(s, sa, word, false);
    int to = lowerBound(s, sa, word, true);
    return std::vector<int>(sa.begin() + from, sa.begin() + to);
}
```

```rust
fn lower_bound(s: &str, sa: &[i32], word: &str, after: bool) -> i32 {
    let mut lo: i32 = 0;
    let mut hi = sa.len() as i32;
    while lo < hi {
        let mid = (lo + hi) / 2;
        let head = s[sa[mid as usize] as usize..(s.len() as i32).min(sa[mid as usize] + word.len() as i32) as usize].to_string();
        let right = if after { head[..] <= word[..] } else { head[..] < word[..] };
        if right {
            lo = mid + 1;
        } else {
            hi = mid;
        }
    }
    lo
}

fn search(s: &str, sa: &[i32], word: &str) -> Vec<i32> {
    let from = lower_bound(s, sa, word, false);
    let to = lower_bound(s, sa, word, true);
    sa[from as usize..to as usize].to_vec()
}
```

```csharp
static int LowerBound(string s, List<int> sa, string word, bool after)
{
    int lo = 0;
    int hi = sa.Count;
    while (lo < hi)
    {
        int mid = (lo + hi) / 2;
        string head = s.Substring(sa[mid], Math.Min(s.Length, sa[mid] + word.Length) - sa[mid]);
        bool right = after ? string.CompareOrdinal(head, word) <= 0 : string.CompareOrdinal(head, word) < 0;
        if (right)
        {
            lo = mid + 1;
        }
        else
        {
            hi = mid;
        }
    }
    return lo;
}

static List<int> Search(string s, List<int> sa, string word)
{
    int from = LowerBound(s, sa, word, false);
    int to = LowerBound(s, sa, word, true);
    return sa.GetRange(from, to - from);
}
```
