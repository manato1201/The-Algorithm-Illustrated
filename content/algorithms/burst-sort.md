---
name: バーストソート
category: ソート
subcategory: 非比較ベース
complexity: O(文字の総数)に近い
summary: 文字列を木の入れ物に放り込み、いっぱいになった入れ物を 1 文字ぶん細かくするソート。
---

## 概要

大量の文字列の整列では、キャッシュに乗るかどうかが速さを決める。小さい入れ物に集めておき、あふれたとき(バースト)だけ次の文字で分ける。最後に、小さい入れ物の中だけを整列すれば、どれもキャッシュに収まる。

## 仕組み

1. 先頭の文字ごとの入れ物に、単語を順に入れる
2. 入れ物が決めた数を超えたら、次の文字で細かい入れ物に分ける
3. 最後に、入れ物の名前の順にたどり、中身を整列して並べる

## 特性・トレードオフ

- **計算量**: 見る文字の数にほぼ比例する
- **速さの理由**: 1 つの入れ物だけを触る時間が長く、キャッシュの外を読むことが少ない
- **簡単化**: ここでは入れ物を「先頭の文字列」の一覧で表している

## 実装例

`burstSort(["cat","car","dog","cab","cow","can","cap","do"],3)` の結果は `["cab","can","cap","car","cat","cow","do","dog"]`(図と同じ入力)。

```python
def burst_sort(words: list[str], limit: int) -> list[str]:
    bucket: dict[str, list[str]] = {}
    for w in words:
        key = w[0:1]
        # 分けた入れ物があれば、長い名前の方へ進む
        while len(key) < len(w) and not key in bucket and key + "*" in bucket:
            key = w[0:len(key) + 1]
        if not key in bucket:
            bucket[key] = []
        bucket[key].append(w)
        if len(bucket[key]) > limit:
            full = bucket[key]
            del bucket[key]
            bucket[key + "*"] = []
            for x in full:
                longer = x[0:len(key) + 1] if len(x) > len(key) else key + "*"
                if not longer in bucket:
                    bucket[longer] = []
                bucket[longer].append(x)
    out: list[str] = []
    for key in sorted(bucket):
        part = bucket[key]
        part.sort()
        for x in part:
            out.append(x)
    return out
```

```typescript
function burstSort(words: string[], limit: number): string[] {
  const bucket = new Map<string, string[]>();
  for (const w of words) {
    let key = w.slice(0, 1);
    // 分けた入れ物があれば、長い名前の方へ進む
    while (key.length < w.length && !bucket.has(key) && bucket.has(key + "*")) {
      key = w.slice(0, key.length + 1);
    }
    if (!bucket.has(key)) {
      bucket.set(key, []);
    }
    bucket.get(key)!.push(w);
    if (bucket.get(key)!.length > limit) {
      const full: string[] = bucket.get(key)!;
      bucket.delete(key);
      bucket.set(key + "*", []);
      for (const x of full) {
        const longer = x.length > key.length ? x.slice(0, key.length + 1) : key + "*";
        if (!bucket.has(longer)) {
          bucket.set(longer, []);
        }
        bucket.get(longer)!.push(x);
      }
    }
  }
  const out: string[] = [];
  for (const key of [...bucket.keys()].sort()) {
    const part: string[] = bucket.get(key)!;
    part.sort();
    for (const x of part) {
      out.push(x);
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

// 小さい順のキー
template <class K, class V>
std::vector<K> keys(const std::map<K, V>& m) {
    std::vector<K> out;
    for (const auto& [key, value] : m) out.push_back(key);
    return out;
}

std::vector<std::string> burstSort(const std::vector<std::string>& words, int limit) {
    std::map<std::string, std::vector<std::string>> bucket;
    for (const std::string& w : words) {
        std::string key = w.substr(0, 1 - 0);
        // 分けた入れ物があれば、長い名前の方へ進む
        while ((int)key.size() < (int)w.size() && !(bucket.count(key) > 0) && bucket.count(key + "*") > 0) {
            key = w.substr(0, (int)key.size() + 1 - 0);
        }
        if (!(bucket.count(key) > 0)) {
            bucket[key] = std::vector<std::string>{};
        }
        bucket.at(key).push_back(w);
        if ((int)bucket.at(key).size() > limit) {
            std::vector<std::string> full = bucket.at(key);
            bucket.erase(key);
            bucket[key + "*"] = std::vector<std::string>{};
            for (const std::string& x : full) {
                std::string longer = (int)x.size() > (int)key.size() ? x.substr(0, (int)key.size() + 1 - 0) : key + "*";
                if (!(bucket.count(longer) > 0)) {
                    bucket[longer] = std::vector<std::string>{};
                }
                bucket.at(longer).push_back(x);
            }
        }
    }
    std::vector<std::string> out;
    for (const std::string& key : keys(bucket)) {
        std::vector<std::string> part = bucket.at(key);
        std::sort(part.begin(), part.end());
        for (const std::string& x : part) {
            out.push_back(x);
        }
    }
    return out;
}
```

```rust
use std::collections::BTreeMap;

fn burst_sort(words: &[String], limit: i32) -> Vec<String> {
    let mut bucket: BTreeMap<String, Vec<String>> = BTreeMap::new();
    for w in words {
        let mut key = w[0..1].to_string();
        // 分けた入れ物があれば、長い名前の方へ進む
        while (key.len() as i32) < w.len() as i32 && !bucket.contains_key(&key) && bucket.contains_key(&format!("{}*", key)) {
            key = w[0..(key.len() as i32 + 1) as usize].to_string();
        }
        if !bucket.contains_key(&key) {
            bucket.insert(key.clone(), vec![]);
        }
        bucket.get_mut(&key).unwrap().push(w.to_string());
        if bucket[&key].len() as i32 > limit {
            let full = bucket[&key].clone();
            bucket.remove(&key);
            bucket.insert(format!("{}*", key), vec![]);
            for x in &full {
                let longer = if x.len() as i32 > key.len() as i32 { x[0..(key.len() as i32 + 1) as usize].to_string() } else { format!("{}*", key) };
                if !bucket.contains_key(&longer) {
                    bucket.insert(longer.clone(), vec![]);
                }
                bucket.get_mut(&longer).unwrap().push(x.to_string());
            }
        }
    }
    let mut out: Vec<String> = vec![];
    for key in bucket.keys().cloned().collect::<Vec<String>>() {
        let mut part = bucket[&key].clone();
        part.sort();
        for x in &part {
            out.push(x.to_string());
        }
    }
    out
}
```

```csharp
static List<string> BurstSort(List<string> words, int limit)
{
    var bucket = new Dictionary<string, List<string>>();
    foreach (string w in words)
    {
        string key = w.Substring(0, 1 - 0);
        // 分けた入れ物があれば、長い名前の方へ進む
        while (key.Length < w.Length && !bucket.ContainsKey(key) && bucket.ContainsKey(key + "*"))
        {
            key = w.Substring(0, key.Length + 1 - 0);
        }
        if (!bucket.ContainsKey(key))
        {
            bucket[key] = new List<string>();
        }
        bucket[key].Add(w);
        if (bucket[key].Count > limit)
        {
            List<string> full = bucket[key];
            bucket.Remove(key);
            bucket[key + "*"] = new List<string>();
            foreach (string x in full)
            {
                string longer = x.Length > key.Length ? x.Substring(0, key.Length + 1 - 0) : key + "*";
                if (!bucket.ContainsKey(longer))
                {
                    bucket[longer] = new List<string>();
                }
                bucket[longer].Add(x);
            }
        }
    }
    var @out = new List<string>();
    foreach (string key in bucket.Keys.Order().ToList())
    {
        List<string> part = bucket[key];
        part.Sort(string.CompareOrdinal);
        foreach (string x in part)
        {
            @out.Add(x);
        }
    }
    return @out;
}
```
