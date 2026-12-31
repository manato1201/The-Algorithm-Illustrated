---
name: 頻度によるキーワード抽出
category: 自然言語処理
subcategory: 要約・訂正
complexity: O(単語の数)
summary: 文章によく出る言葉を数え、どの文章にも出る言葉を除いて、話題の言葉を取り出す。
---

## 概要

1958 年、IBM のルーンは、論文の要約を機械に作らせようとした。よく出る言葉が話題を表しそうだが、いちばん多いのは「の」や「は」のような言葉。そこで、ありふれた言葉を先に除いてから数えることにした。自動要約の始まりとされる。

## 仕組み

1. 文を単語に分ける
2. ありふれた言葉(ストップワード)を除く
3. 残りの言葉を数え、多い順に選ぶ

## 特性・トレードオフ

- **計算量**: 単語の数に比例(並べ替えを除く)
- **発展**: ほかの文章での多さも考えるのが TF-IDF

## 実装例

`keywords(["the","cat","saw","the","fish","and","the","cat","ate","fish","the","fish","was","good"],["the","and","was"],2)` の結果は `["fish","cat"]`(図と同じ入力)。

```python
def keywords(word: list[str], stop: list[str], want: int) -> list[str]:
    skip: set[str] = set()
    count: dict[str, int] = {}
    order: list[str] = []
    for s in stop:
        skip.add(s)
    for i in range(len(word)):
        if word[i] in skip:
            continue
        if not word[i] in count:
            order.append(word[i])
        count[word[i]] = count.get(word[i], 0) + 1
    order.sort(key=lambda w: -count.get(w, 0))
    return order[0:want]
```

```typescript
function keywords(word: string[], stop: string[], want: number): string[] {
  const skip = new Set<string>();
  const count = new Map<string, number>();
  const order: string[] = [];
  for (const s of stop) {
    skip.add(s);
  }
  for (let i = 0; i < word.length; i++) {
    if (skip.has(word[i])) {
      continue;
    }
    if (!count.has(word[i])) {
      order.push(word[i]);
    }
    count.set(word[i], (count.get(word[i]) ?? 0) + 1);
  }
  order.sort((x, y) => -(count.get(x) ?? 0) - -(count.get(y) ?? 0));
  return order.slice(0, want);
}
```

```cpp
#include <algorithm>
#include <map>
#include <set>
#include <string>
#include <vector>

std::vector<std::string> keywords(const std::vector<std::string>& word, const std::vector<std::string>& stop, int want) {
    std::set<std::string> skip;
    std::map<std::string, int> count;
    std::vector<std::string> order;
    for (const std::string& s : stop) {
        skip.insert(s);
    }
    for (int i = 0; i < (int)word.size(); i++) {
        if (skip.count(word[i]) > 0) {
            continue;
        }
        if (!(count.count(word[i]) > 0)) {
            order.push_back(word[i]);
        }
        count[word[i]] = (count.count(word[i]) ? count.at(word[i]) : 0) + 1;
    }
    std::stable_sort(order.begin(), order.end(), [&](const auto& x, const auto& y) { return -(count.count(x) ? count.at(x) : 0) < -(count.count(y) ? count.at(y) : 0); });
    return std::vector<std::string>(order.begin() + 0, order.begin() + want);
}
```

```rust
use std::collections::{BTreeMap, BTreeSet};

fn keywords(word: &[String], stop: &[String], want: i32) -> Vec<String> {
    let mut skip: BTreeSet<String> = BTreeSet::new();
    let mut count: BTreeMap<String, i32> = BTreeMap::new();
    let mut order: Vec<String> = vec![];
    for s in stop {
        skip.insert(s.to_string());
    }
    for i in 0..word.len() as i32 {
        if skip.contains(&word[i as usize]) {
            continue;
        }
        if !count.contains_key(&word[i as usize]) {
            order.push(word[i as usize].clone());
        }
        count.insert(word[i as usize].clone(), count.get(&word[i as usize]).cloned().unwrap_or(0) + 1);
    }
    order.sort_by_key(|w| -count.get(w).cloned().unwrap_or(0));
    order[0..want as usize].to_vec()
}
```

```csharp
static List<string> Keywords(List<string> word, List<string> stop, int want)
{
    var skip = new HashSet<string>();
    var count = new Dictionary<string, int>();
    var order = new List<string>();
    foreach (string s in stop)
    {
        skip.Add(s);
    }
    for (int i = 0; i < word.Count; i++)
    {
        if (skip.Contains(word[i]))
        {
            continue;
        }
        if (!count.ContainsKey(word[i]))
        {
            order.Add(word[i]);
        }
        count[word[i]] = count.GetValueOrDefault(word[i], 0) + 1;
    }
    order = order.OrderBy(w => -count.GetValueOrDefault(w, 0)).ToList();
    return order.GetRange(0, want - 0);
}
```
