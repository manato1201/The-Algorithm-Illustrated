---
name: 回した語の索引(あいまいな検索)
category: 情報検索・ランキング
subcategory: 近似検索
complexity: "1 回の二分探索 + 当たりの数"
summary: 語の後ろに印を付け、回した形を全部並べておくと、「b*n」のような真ん中が抜けた検索も、先頭が同じ物を探すだけになる。
---

## 概要

語を並べておけば「ban*」のような先頭の一致はすぐ探せるが、「*na」や「b*n」では並び順が役に立たない。1976 年、ガーフィールドは、語をぐるぐる回した形を全部索引に入れておき、調べる方も「*」が最後に来るように回せばよいと考えた。場所は増えるが、探し方は 1 通りで済む。

## 仕組み

1. 語に終わりの印 $ を付け、回した形を全部並べる
2. 調べる形にも $ を付け、「*」が最後に来るまで回す
3. 「*」より前の部分で始まる物を、二分探索で探す
4. 見つかった形の、元の語を答える

## 特性・トレードオフ

- **場所**: 語の長さの倍だけ索引が大きくなる。2 文字ずつの索引なら小さく済む

## 実装例

`permuterm(["ban","bin","bean","tan"],"b*n")` の結果は `["ban","bean","bin"]`(図と同じ入力)。

```python
def permuterm(words: list[str], ask: str) -> list[str]:
    turned: list[str] = []
    from2: list[str] = []
    out: list[str] = []
    for w in words:
        s = w + "$"
        for k in range(len(s)):
            turned.append(s[k:] + s[0:k])
            from2.append(w)
    order = list(range(len(turned)))
    for i in range(1, len(order)):
        j = i
        while j > 0 and turned[order[j]] < turned[order[j - 1]]:
            t = order[j]
            order[j] = order[j - 1]
            order[j - 1] = t
            j -= 1
    star = 0
    while ask[star] != "*":
        star += 1
    key = ask[star + 1:] + "$" + ask[0:star]
    lo = 0
    hi = len(order)
    while lo < hi:
        mid = (lo + hi) // 2
        if turned[order[mid]] < key:
            lo = mid + 1
        else:
            hi = mid
    while lo < len(order) and turned[order[lo]][0:len(key)] == key:
        out.append(from2[order[lo]])
        lo += 1
    return out
```

```typescript
function permuterm(words: string[], ask: string): string[] {
  const turned: string[] = [];
  const from2: string[] = [];
  const out: string[] = [];
  for (const w of words) {
    const s = w + "$";
    for (let k = 0; k < s.length; k++) {
      turned.push(s.slice(k) + s.slice(0, k));
      from2.push(w);
    }
  }
  const order = Array.from({ length: turned.length }, (_, i) => i);
  for (let i = 1; i < order.length; i++) {
    let j = i;
    while (j > 0 && turned[order[j]] < turned[order[j - 1]]) {
      const t = order[j];
      order[j] = order[j - 1];
      order[j - 1] = t;
      j--;
    }
  }
  let star = 0;
  while (ask[star] !== "*") {
    star++;
  }
  const key = ask.slice(star + 1) + "$" + ask.slice(0, star);
  let lo = 0;
  let hi = order.length;
  while (lo < hi) {
    const mid = Math.floor((lo + hi) / 2);
    if (turned[order[mid]] < key) {
      lo = mid + 1;
    } else {
      hi = mid;
    }
  }
  while (lo < order.length && turned[order[lo]].slice(0, key.length) === key) {
    out.push(from2[order[lo]]);
    lo++;
  }
  return out;
}
```

```cpp
#include <numeric>
#include <string>
#include <vector>

// 0, 1, …, n-1
std::vector<int> range(int n) {
    std::vector<int> v(n);
    std::iota(v.begin(), v.end(), 0);
    return v;
}

std::vector<std::string> permuterm(const std::vector<std::string>& words, const std::string& ask) {
    std::vector<std::string> turned;
    std::vector<std::string> from2;
    std::vector<std::string> out;
    for (const std::string& w : words) {
        std::string s = w + "$";
        for (int k = 0; k < (int)s.size(); k++) {
            turned.push_back(s.substr(k) + s.substr(0, k - 0));
            from2.push_back(w);
        }
    }
    std::vector<int> order = range((int)turned.size());
    for (int i = 1; i < (int)order.size(); i++) {
        int j = i;
        while (j > 0 && turned[order[j]] < turned[order[j - 1]]) {
            int t = order[j];
            order[j] = order[j - 1];
            order[j - 1] = t;
            j--;
        }
    }
    int star = 0;
    while (ask[star] != '*') {
        star++;
    }
    std::string key = ask.substr(star + 1) + "$" + ask.substr(0, star - 0);
    int lo = 0;
    int hi = (int)order.size();
    while (lo < hi) {
        int mid = (lo + hi) / 2;
        if (turned[order[mid]] < key) {
            lo = mid + 1;
        } else {
            hi = mid;
        }
    }
    while (lo < (int)order.size() && turned[order[lo]].substr(0, (int)key.size() - 0) == key) {
        out.push_back(from2[order[lo]]);
        lo++;
    }
    return out;
}
```

```rust
fn permuterm(words: &[String], ask: &str) -> Vec<String> {
    let mut turned: Vec<String> = vec![];
    let mut from2: Vec<String> = vec![];
    let mut out: Vec<String> = vec![];
    for w in words {
        let s = format!("{}$", w);
        for k in 0..s.len() as i32 {
            turned.push(format!("{}{}", s[k as usize..].to_string(), s[0..k as usize].to_string()));
            from2.push(w.to_string());
        }
    }
    let mut order = (0..turned.len() as i32).collect::<Vec<i32>>();
    for i in 1..order.len() as i32 {
        let mut j = i;
        while j > 0 && turned[order[j as usize] as usize][..] < turned[order[(j - 1) as usize] as usize][..] {
            let t = order[j as usize];
            order[j as usize] = order[(j - 1) as usize];
            order[(j - 1) as usize] = t;
            j -= 1;
        }
    }
    let mut star: i32 = 0;
    while ask.as_bytes()[star as usize] as char != '*' {
        star += 1;
    }
    let key = format!("{}${}", ask[(star + 1) as usize..].to_string(), ask[0..star as usize].to_string());
    let mut lo: i32 = 0;
    let mut hi = order.len() as i32;
    while lo < hi {
        let mid = (lo + hi) / 2;
        if turned[order[mid as usize] as usize][..] < key[..] {
            lo = mid + 1;
        } else {
            hi = mid;
        }
    }
    while lo < order.len() as i32 && turned[order[lo as usize] as usize][0..(key.len() as i32) as usize].to_string()[..] == key[..] {
        out.push(from2[order[lo as usize] as usize].clone());
        lo += 1;
    }
    out
}
```

```csharp
static List<string> Permuterm(List<string> words, string ask)
{
    var turned = new List<string>();
    var from2 = new List<string>();
    var @out = new List<string>();
    foreach (string w in words)
    {
        string s = w + "$";
        for (int k = 0; k < s.Length; k++)
        {
            turned.Add(s.Substring(k) + s.Substring(0, k - 0));
            from2.Add(w);
        }
    }
    List<int> order = Enumerable.Range(0, turned.Count).ToList();
    for (int i = 1; i < order.Count; i++)
    {
        int j = i;
        while (j > 0 && string.CompareOrdinal(turned[order[j]], turned[order[j - 1]]) < 0)
        {
            int t = order[j];
            order[j] = order[j - 1];
            order[j - 1] = t;
            j--;
        }
    }
    int star = 0;
    while (ask[star] != '*')
    {
        star++;
    }
    string key = ask.Substring(star + 1) + "$" + ask.Substring(0, star - 0);
    int lo = 0;
    int hi = order.Count;
    while (lo < hi)
    {
        int mid = (lo + hi) / 2;
        if (string.CompareOrdinal(turned[order[mid]], key) < 0)
        {
            lo = mid + 1;
        }
        else
        {
            hi = mid;
        }
    }
    while (lo < order.Count && turned[order[lo]].Substring(0, key.Length - 0) == key)
    {
        @out.Add(from2[order[lo]]);
        lo++;
    }
    return @out;
}
```
