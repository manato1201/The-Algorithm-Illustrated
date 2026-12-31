---
name: q グラム距離
category: 文字列
subcategory: パターンマッチング
complexity: O(文字数)
summary: 文字列を q 文字ずつの切れ端に分け、切れ端の個数の違いだけで似ている度合いを測る。編集距離よりずっと速い。
---

## 概要

編集距離は正確だが、長さの積に比例する手間がかかり、何百万件とは比べられない。1992 年、ウッコネンは、1 文字の違いは多くても 2q 個の切れ端しか変えないことから、切れ端の数の差が「編集距離はこれ以上」という下の限りになることを示した。候補をしぼるふるいとして使われる。

## 仕組み

1. 片方の文字列を q 文字ずつずらして切る
2. 切れ端ごとの個数を足す
3. もう片方の切れ端を引く
4. 残った数の大きさを足す

## 特性・トレードオフ

- **関係**: 編集距離は、q グラム距離 ÷ 2q 以上
- **弱点**: 並び方が違っても、切れ端が同じなら 0 になる

## 実装例

`qgram("banana","bandana",2)` の結果は `3`(図と同じ入力)。

```python
def qgram(a: str, b: str, q: int) -> int:
    count: dict[str, int] = {}
    i = 0
    while i + q <= len(a):
        g = a[i:i + q]
        count[g] = (count[g] if g in count else 0) + 1
        i += 1
    i = 0
    while i + q <= len(b):
        g = b[i:i + q]
        count[g] = (count[g] if g in count else 0) - 1
        i += 1
    out = 0
    for g in sorted(count):
        out += abs(count[g])
    return out
```

```typescript
function qgram(a: string, b: string, q: number): number {
  const count = new Map<string, number>();
  for (let i = 0; i + q <= a.length; i++) {
    const g = a.slice(i, i + q);
    count.set(g, (count.has(g) ? count.get(g)! : 0) + 1);
  }
  for (let i = 0; i + q <= b.length; i++) {
    const g = b.slice(i, i + q);
    count.set(g, (count.has(g) ? count.get(g)! : 0) - 1);
  }
  let out = 0;
  for (const g of [...count.keys()].sort()) {
    out += Math.abs(count.get(g)!);
  }
  return out;
}
```

```cpp
#include <cmath>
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

int qgram(const std::string& a, const std::string& b, int q) {
    std::map<std::string, int> count;
    for (int i = 0; i + q <= (int)a.size(); i++) {
        std::string g = a.substr(i, i + q - i);
        count[g] = (count.count(g) > 0 ? count.at(g) : 0) + 1;
    }
    for (int i = 0; i + q <= (int)b.size(); i++) {
        std::string g = b.substr(i, i + q - i);
        count[g] = (count.count(g) > 0 ? count.at(g) : 0) - 1;
    }
    int out = 0;
    for (const std::string& g : keys(count)) {
        out += std::abs(count.at(g));
    }
    return out;
}
```

```rust
use std::collections::BTreeMap;

fn qgram(a: &str, b: &str, q: i32) -> i32 {
    let mut count: BTreeMap<String, i32> = BTreeMap::new();
    let mut i: i32 = 0;
    while i + q <= a.len() as i32 {
        let g = a[i as usize..(i + q) as usize].to_string();
        count.insert(g.clone(), (if count.contains_key(&g) { count[&g] } else { 0 }) + 1);
        i += 1;
    }
    let mut i: i32 = 0;
    while i + q <= b.len() as i32 {
        let g = b[i as usize..(i + q) as usize].to_string();
        count.insert(g.clone(), (if count.contains_key(&g) { count[&g] } else { 0 }) - 1);
        i += 1;
    }
    let mut out: i32 = 0;
    for g in count.keys().cloned().collect::<Vec<String>>() {
        out += count[&g].abs();
    }
    out
}
```

```csharp
static int Qgram(string a, string b, int q)
{
    var count = new Dictionary<string, int>();
    for (int i = 0; i + q <= a.Length; i++)
    {
        string g = a.Substring(i, i + q - i);
        count[g] = (count.ContainsKey(g) ? count[g] : 0) + 1;
    }
    for (int i = 0; i + q <= b.Length; i++)
    {
        string g = b.Substring(i, i + q - i);
        count[g] = (count.ContainsKey(g) ? count[g] : 0) - 1;
    }
    int @out = 0;
    foreach (string g in count.Keys.Order().ToList())
    {
        @out += Math.Abs(count[g]);
    }
    return @out;
}
```
