---
name: つなぐと回文になる組
category: 文字列
subcategory: 回文・圧縮その他
complexity: O(語の数 × 長さ²)
summary: "2 つの語をつないで回文になる組を、「残りが回文なら、相手は逆さまの語」と考えて、表を引くだけで全部見つける。"
---

## 概要

全部の組をつないで調べると、語が 1 万個で 1 億回になる。つないで回文になるなら、長い方の語は「相手の逆さま」と「それだけで回文の部分」に分かれるはずだ。その切れ目を全部試して、逆さまの語があるかを表で引けば、語の数に比例する手間で済む。

## 仕組み

1. 語を前と後ろに切る
2. 前が回文なら、後ろの逆さまを左に付けられる
3. 後ろが回文なら、前の逆さまを右に付けられる
4. 逆さまの語があるかを、表で調べる

## 特性・トレードオフ

- **注意**: 自分自身と組まないこと、同じ組を 2 度数えないこと

## 実装例

`palindromePairs(["abcd","dcba","lls","s","sssll"])` の結果は `[[0,1],[1,0],[3,2],[2,4]]`(図と同じ入力)。

```python
def palindrome_pairs(words: list[str]) -> list[list[int]]:
    book: dict[str, int] = {}
    out: list[list[int]] = []
    for i in range(len(words)):
        book[words[i]] = i
    for i in range(len(words)):
        w = words[i]
        n = len(w)
        for k in range(n + 1):
            # side = 0: 前 [0, k) が回文 / 1: 後ろ [k, n) が回文
            for side in range(2):
                if side == 0 and k == 0:
                    continue
                lo = 0 if side == 0 else k
                hi = k if side == 0 else n
                good = True
                for q in range(hi - lo):
                    if w[lo + q] != w[hi - 1 - q]:
                        good = False
                if not good:
                    continue
                from_ = k if side == 0 else 0
                to = n if side == 0 else k
                turned = ""
                for q in range(to - 1, from_ - 1, -1):
                    turned += w[q]
                has = turned in book and book[turned] != i
                if has:
                    out.append([book[turned], i] if side == 0 else [i, book[turned]])
    return out
```

```typescript
function palindromePairs(words: string[]): number[][] {
  const book = new Map<string, number>();
  const out: number[][] = [];
  for (let i = 0; i < words.length; i++) {
    book.set(words[i], i);
  }
  for (let i = 0; i < words.length; i++) {
    const w = words[i];
    const n = w.length;
    for (let k = 0; k <= n; k++) {
      // side = 0: 前 [0, k) が回文 / 1: 後ろ [k, n) が回文
      for (let side = 0; side < 2; side++) {
        if (side === 0 && k === 0) {
          continue;
        }
        const lo = side === 0 ? 0 : k;
        const hi = side === 0 ? k : n;
        let good = true;
        for (let q = 0; q < hi - lo; q++) {
          if (w[lo + q] !== w[hi - 1 - q]) {
            good = false;
          }
        }
        if (!good) {
          continue;
        }
        const from = side === 0 ? k : 0;
        const to = side === 0 ? n : k;
        let turned = "";
        for (let q = to - 1; q >= from; q--) {
          turned += w[q];
        }
        const has = book.has(turned) && book.get(turned)! !== i;
        if (has) {
          out.push(side === 0 ? [book.get(turned)!, i] : [i, book.get(turned)!]);
        }
      }
    }
  }
  return out;
}
```

```cpp
#include <map>
#include <string>
#include <vector>

std::vector<std::vector<int>> palindromePairs(const std::vector<std::string>& words) {
    std::map<std::string, int> book;
    std::vector<std::vector<int>> out;
    for (int i = 0; i < (int)words.size(); i++) {
        book[words[i]] = i;
    }
    for (int i = 0; i < (int)words.size(); i++) {
        std::string w = words[i];
        int n = (int)w.size();
        for (int k = 0; k <= n; k++) {
            // side = 0: 前 [0, k) が回文 / 1: 後ろ [k, n) が回文
            for (int side = 0; side < 2; side++) {
                if (side == 0 && k == 0) {
                    continue;
                }
                int lo = side == 0 ? 0 : k;
                int hi = side == 0 ? k : n;
                bool good = true;
                for (int q = 0; q < hi - lo; q++) {
                    if (w[lo + q] != w[hi - 1 - q]) {
                        good = false;
                    }
                }
                if (!good) {
                    continue;
                }
                int from = side == 0 ? k : 0;
                int to = side == 0 ? n : k;
                std::string turned = "";
                for (int q = to - 1; q >= from; q--) {
                    turned += w[q];
                }
                bool has = book.count(turned) > 0 && book.at(turned) != i;
                if (has) {
                    out.push_back(side == 0 ? std::vector<int>{book.at(turned), i} : std::vector<int>{i, book.at(turned)});
                }
            }
        }
    }
    return out;
}
```

```rust
use std::collections::BTreeMap;

fn palindrome_pairs(words: &[String]) -> Vec<Vec<i32>> {
    let mut book: BTreeMap<String, i32> = BTreeMap::new();
    let mut out: Vec<Vec<i32>> = vec![];
    for i in 0..words.len() as i32 {
        book.insert(words[i as usize].clone(), i);
    }
    for i in 0..words.len() as i32 {
        let w = words[i as usize].clone();
        let n = w.len() as i32;
        for k in 0..=n {
            // side = 0: 前 [0, k) が回文 / 1: 後ろ [k, n) が回文
            for side in 0..2 {
                if side == 0 && k == 0 {
                    continue;
                }
                let lo = if side == 0 { 0 } else { k };
                let hi = if side == 0 { k } else { n };
                let mut good = true;
                for q in 0..hi - lo {
                    if w.as_bytes()[(lo + q) as usize] as char != w.as_bytes()[(hi - 1 - q) as usize] as char {
                        good = false;
                    }
                }
                if !good {
                    continue;
                }
                let from = if side == 0 { k } else { 0 };
                let to = if side == 0 { n } else { k };
                let mut turned = "".to_string();
                for q in (from..=to - 1).rev() {
                    turned.push(w.as_bytes()[q as usize] as char);
                }
                let has = book.contains_key(&turned) && book[&turned] != i;
                if has {
                    out.push(if side == 0 { vec![book[&turned], i] } else { vec![i, book[&turned]] });
                }
            }
        }
    }
    out
}
```

```csharp
static List<List<int>> PalindromePairs(List<string> words)
{
    var book = new Dictionary<string, int>();
    var @out = new List<List<int>>();
    for (int i = 0; i < words.Count; i++)
    {
        book[words[i]] = i;
    }
    for (int i = 0; i < words.Count; i++)
    {
        string w = words[i];
        int n = w.Length;
        for (int k = 0; k <= n; k++)
        {
            // side = 0: 前 [0, k) が回文 / 1: 後ろ [k, n) が回文
            for (int side = 0; side < 2; side++)
            {
                if (side == 0 && k == 0)
                {
                    continue;
                }
                int lo = side == 0 ? 0 : k;
                int hi = side == 0 ? k : n;
                bool good = true;
                for (int q = 0; q < hi - lo; q++)
                {
                    if (w[lo + q] != w[hi - 1 - q])
                    {
                        good = false;
                    }
                }
                if (!good)
                {
                    continue;
                }
                int from = side == 0 ? k : 0;
                int to = side == 0 ? n : k;
                string turned = "";
                for (int q = to - 1; q >= from; q--)
                {
                    turned += w[q];
                }
                bool has = book.ContainsKey(turned) && book[turned] != i;
                if (has)
                {
                    @out.Add(side == 0 ? new List<int> { book[turned], i } : new List<int> { i, book[turned] });
                }
            }
        }
    }
    return @out;
}
```
