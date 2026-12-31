---
name: ミスラ・グリースのアルゴリズム
category: データ構造
subcategory: 確率的・キャッシュ構造
complexity: O(n)、場所 O(k)
summary: k 個の数え札だけで、全体の 1/(k+1) を超えて現れる値を逃さず見つける。
---

## 概要

何億件もの記録から「よく出るもの」を探したいが、全部の種類を数える場所はない。札を持たない値が来たら、全部の札から 1 ずつ引く。よく出る値は、引かれても引かれても残る。多数決のアルゴリズムを、k 個に広げた形(1982 年)。

## 仕組み

1. 値の札があれば 1 足す。なくて札が余っていれば、新しく作る
2. 札が全部使われていたら、全部の札から 1 引き、0 になった札を捨てる
3. 最後に残った札が候補

## 特性・トレードオフ

- **保証**: 出る回数が n/(k+1) を超える値は、必ず残る
- **足りない分**: 札の数は、本当の回数より多くて n/(k+1) 少ない
- **仕上げ**: もう 1 回読めば、正しい回数が分かる

## 実装例

`heavyHitters("abacabadaebaf",2)` の結果は `["a","f"]`(図と同じ入力)。

```python
def heavy_hitters(s: str, k: int) -> list[str]:
    count: dict[str, int] = {}
    for c in s:
        if c in count:
            count[c] = count[c] + 1
        elif len(count) < k:
            count[c] = 1
        else:
            for x in sorted(count):
                left = count[x] - 1
                if left == 0:
                    del count[x]
                else:
                    count[x] = left
    out = sorted(count)
    out.sort()
    return out
```

```typescript
function heavyHitters(s: string, k: number): string[] {
  const count = new Map<string, number>();
  for (const c of s) {
    if (count.has(c)) {
      count.set(c, count.get(c)! + 1);
    } else if (count.size < k) {
      count.set(c, 1);
    } else {
      for (const x of [...count.keys()].sort()) {
        const left = count.get(x)! - 1;
        if (left === 0) {
          count.delete(x);
        } else {
          count.set(x, left);
        }
      }
    }
  }
  const out = [...count.keys()].sort();
  out.sort();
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

std::vector<char> heavyHitters(const std::string& s, int k) {
    std::map<char, int> count;
    for (char c : s) {
        if (count.count(c) > 0) {
            count[c] = count.at(c) + 1;
        } else if ((int)count.size() < k) {
            count[c] = 1;
        } else {
            for (char x : keys(count)) {
                int left = count.at(x) - 1;
                if (left == 0) {
                    count.erase(x);
                } else {
                    count[x] = left;
                }
            }
        }
    }
    std::vector<char> out = keys(count);
    std::sort(out.begin(), out.end());
    return out;
}
```

```rust
use std::collections::BTreeMap;

fn heavy_hitters(s: &str, k: i32) -> Vec<char> {
    let mut count: BTreeMap<char, i32> = BTreeMap::new();
    for c in s.chars() {
        if count.contains_key(&c) {
            count.insert(c, count[&c] + 1);
        } else if (count.len() as i32) < k {
            count.insert(c, 1);
        } else {
            for x in count.keys().cloned().collect::<Vec<char>>() {
                let left = count[&x] - 1;
                if left == 0 {
                    count.remove(&x);
                } else {
                    count.insert(x, left);
                }
            }
        }
    }
    let mut out = count.keys().cloned().collect::<Vec<char>>();
    out.sort();
    out
}
```

```csharp
static List<char> HeavyHitters(string s, int k)
{
    var count = new Dictionary<char, int>();
    foreach (char c in s)
    {
        if (count.ContainsKey(c))
        {
            count[c] = count[c] + 1;
        }
        else if (count.Count < k)
        {
            count[c] = 1;
        }
        else
        {
            foreach (char x in count.Keys.Order().ToList())
            {
                int left = count[x] - 1;
                if (left == 0)
                {
                    count.Remove(x);
                }
                else
                {
                    count[x] = left;
                }
            }
        }
    }
    List<char> @out = count.Keys.Order().ToList();
    @out.Sort();
    return @out;
}
```
