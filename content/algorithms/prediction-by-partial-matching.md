---
name: PPM(前の文字から次を当てる圧縮)
category: 文字列
subcategory: 回文・圧縮その他
complexity: O(文字数 × 文脈の長さ)
summary: 直前の 2 文字が同じだった所で、次に何が来たかを数えておき、よく当たる文字ほど短く書く圧縮。
---

## 概要

「q」の次はほとんど「u」のように、前の文字を見れば次をかなり当てられる。1984 年、クリアリーとウィッテンは、長い文脈から試し、だめなら短い文脈へ下りる方法を作った。当時の圧縮の中でとびぬけて小さくなり、文章の圧縮の目標とされてきた。いまの言葉を扱う AI の「次の語を当てる」考えにも通じる。

## 仕組み

1. 直前の 2 文字の後に来た文字の数を見る
2. 次の文字がその中にあれば、その割合で書く
3. なければ「逃げる」印を書いて、直前の 1 文字で試す
4. 割合が大きいほど、使うビットは少ない(−log2)

## 特性・トレードオフ

- **仕上げ**: 割合を、算術符号でビットにする

## 実装例

`ppm("abracadabraabracadabra")` の結果は `55.4546`(図と同じ入力)。

```python
import math

def ppm(s: str) -> float:
    bits = 0.0
    book: dict[str, int] = {}
    for i in range(len(s)):
        cost = 0.0
        done = False
        for k in range(min(2, i), -1, -1):
            ctx = s[i - k:i] + ">"
            # この文脈の後に出た文字の数と種類
            all = 0
            kinds = 0
            for c in range(97, 123):
                key = ctx + chr(c)
                if key in book:
                    all += book[key]
                    kinds += 1
            if all == 0:
                continue
            key = ctx + s[i]
            if key in book:
                cost -= math.log2(book[key] / (all + kinds))
                done = True
                break
            cost -= math.log2(kinds / (all + kinds))
        if not done:
            cost += 4.7
        bits += cost
        for k in range(min(2, i) + 1):
            key = s[i - k:i] + ">" + s[i]
            book[key] = (book[key] if key in book else 0) + 1
    return bits
```

```typescript
function ppm(s: string): number {
  let bits = 0.0;
  const book = new Map<string, number>();
  for (let i = 0; i < s.length; i++) {
    let cost = 0.0;
    let done = false;
    for (let k = Math.min(2, i); k >= 0; k--) {
      const ctx = s.slice(i - k, i) + ">";
      // この文脈の後に出た文字の数と種類
      let all = 0;
      let kinds = 0;
      for (let c = 97; c < 123; c++) {
        const key = ctx + String.fromCharCode(c);
        if (book.has(key)) {
          all += book.get(key)!;
          kinds++;
        }
      }
      if (all === 0) {
        continue;
      }
      const key = ctx + s[i];
      if (book.has(key)) {
        cost -= Math.log2(book.get(key)! / (all + kinds));
        done = true;
        break;
      }
      cost -= Math.log2(kinds / (all + kinds));
    }
    if (!done) {
      cost += 4.7;
    }
    bits += cost;
    for (let k = 0; k <= Math.min(2, i); k++) {
      const key = s.slice(i - k, i) + ">" + s[i];
      book.set(key, (book.has(key) ? book.get(key)! : 0) + 1);
    }
  }
  return bits;
}
```

```cpp
#include <algorithm>
#include <cmath>
#include <map>
#include <string>

double ppm(const std::string& s) {
    double bits = 0.0;
    std::map<std::string, int> book;
    for (int i = 0; i < (int)s.size(); i++) {
        double cost = 0.0;
        bool done = false;
        for (int k = std::min(2, i); k >= 0; k--) {
            std::string ctx = s.substr(i - k, i - (i - k)) + ">";
            // この文脈の後に出た文字の数と種類
            int all = 0;
            int kinds = 0;
            for (int c = 97; c < 123; c++) {
                std::string key = ctx + (char)c;
                if (book.count(key) > 0) {
                    all += book.at(key);
                    kinds++;
                }
            }
            if (all == 0) {
                continue;
            }
            std::string key = ctx + s[i];
            if (book.count(key) > 0) {
                cost -= std::log2((double)book.at(key) / (all + kinds));
                done = true;
                break;
            }
            cost -= std::log2((double)kinds / (all + kinds));
        }
        if (!done) {
            cost += 4.7;
        }
        bits += cost;
        for (int k = 0; k <= std::min(2, i); k++) {
            std::string key = s.substr(i - k, i - (i - k)) + ">" + s[i];
            book[key] = (book.count(key) > 0 ? book.at(key) : 0) + 1;
        }
    }
    return bits;
}
```

```rust
use std::collections::BTreeMap;

fn ppm(s: &str) -> f64 {
    let mut bits: f64 = 0.0;
    let mut book: BTreeMap<String, i32> = BTreeMap::new();
    for i in 0..s.len() as i32 {
        let mut cost: f64 = 0.0;
        let mut done = false;
        for k in (0..=2_i32.min(i)).rev() {
            let ctx = format!("{}>", s[(i - k) as usize..i as usize].to_string());
            // この文脈の後に出た文字の数と種類
            let mut all: i32 = 0;
            let mut kinds: i32 = 0;
            for c in 97..123 {
                let key = format!("{}{}", ctx, c as u8 as char);
                if book.contains_key(&key) {
                    all += book[&key];
                    kinds += 1;
                }
            }
            if all == 0 {
                continue;
            }
            let key = format!("{}{}", ctx, s.as_bytes()[i as usize] as char);
            if book.contains_key(&key) {
                cost -= (book[&key] as f64 / (all + kinds) as f64).log2();
                done = true;
                break;
            }
            cost -= (kinds as f64 / (all + kinds) as f64).log2();
        }
        if !done {
            cost += 4.7;
        }
        bits += cost;
        for k in 0..=2_i32.min(i) {
            let key = format!("{}>{}", s[(i - k) as usize..i as usize].to_string(), s.as_bytes()[i as usize] as char);
            book.insert(key.clone(), (if book.contains_key(&key) { book[&key] } else { 0 }) + 1);
        }
    }
    bits
}
```

```csharp
static double Ppm(string s)
{
    double bits = 0.0;
    var book = new Dictionary<string, int>();
    for (int i = 0; i < s.Length; i++)
    {
        double cost = 0.0;
        bool done = false;
        for (int k = Math.Min(2, i); k >= 0; k--)
        {
            string ctx = s.Substring(i - k, i - (i - k)) + ">";
            // この文脈の後に出た文字の数と種類
            int all = 0;
            int kinds = 0;
            for (int c = 97; c < 123; c++)
            {
                string key2 = ctx + (char)c;
                if (book.ContainsKey(key2))
                {
                    all += book[key2];
                    kinds++;
                }
            }
            if (all == 0)
            {
                continue;
            }
            string key = ctx + s[i];
            if (book.ContainsKey(key))
            {
                cost -= Math.Log2((double)book[key] / (all + kinds));
                done = true;
                break;
            }
            cost -= Math.Log2((double)kinds / (all + kinds));
        }
        if (!done)
        {
            cost += 4.7;
        }
        bits += cost;
        for (int k = 0; k <= Math.Min(2, i); k++)
        {
            string key = s.Substring(i - k, i - (i - k)) + ">" + s[i];
            book[key] = (book.ContainsKey(key) ? book[key] : 0) + 1;
        }
    }
    return bits;
}
```
