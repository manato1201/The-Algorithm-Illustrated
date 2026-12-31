---
name: 前に足して回文にする
category: 文字列
subcategory: 回文・圧縮その他
complexity: O(文字数)
summary: 文の前に、できるだけ少ない文字を足して回文にする。「先頭からの最長の回文」を、KMP 法の表で一気に求める。
---

## 概要

先頭から始まる最長の回文が分かれば、残りを逆さにして前に付けるだけでよい。だが 1 つずつ調べると 2 乗の手間がかかる。「元の文 + 区切り + 逆さの文」を作って KMP 法の失敗の表を求めると、最後の値が、そのまま最長の回文の長さになる。1 つの道具の、思いがけない使い方。

## 仕組み

1. 文と、逆さの文を、区切りの記号でつなぐ
2. KMP 法の失敗の表を作る
3. 最後の値 = 先頭からの最長の回文の長さ
4. 残りを逆さにして前に付ける

## 特性・トレードオフ

- **区切りが要る理由**: 元の文より長く一致してしまうのを防ぐ

## 実装例

`shortestPalindrome("abacbd")` の結果は `"dbcabacbd"`(図と同じ入力)。

```python
def shortest_palindrome(s: str) -> str:
    turned = ""
    for i in range(len(s) - 1, -1, -1):
        turned += s[i]
    t = s + "#" + turned
    n = len(t)
    fail = [0] * n
    for i in range(1, n):
        k = fail[i - 1]
        while k > 0 and t[k] != t[i]:
            k = fail[k - 1]
        if t[k] == t[i]:
            k += 1
        fail[i] = k
    keep = fail[n - 1]
    out = ""
    for i in range(len(s) - 1, keep - 1, -1):
        out += s[i]
    out += s
    return out
```

```typescript
function shortestPalindrome(s: string): string {
  let turned = "";
  for (let i = s.length - 1; i >= 0; i--) {
    turned += s[i];
  }
  const t = s + "#" + turned;
  const n = t.length;
  const fail = Array<number>(n).fill(0);
  for (let i = 1; i < n; i++) {
    let k = fail[i - 1];
    while (k > 0 && t[k] !== t[i]) {
      k = fail[k - 1];
    }
    if (t[k] === t[i]) {
      k++;
    }
    fail[i] = k;
  }
  const keep = fail[n - 1];
  let out = "";
  for (let i = s.length - 1; i >= keep; i--) {
    out += s[i];
  }
  out += s;
  return out;
}
```

```cpp
#include <string>
#include <vector>

std::string shortestPalindrome(const std::string& s) {
    std::string turned = "";
    for (int i = (int)s.size() - 1; i >= 0; i--) {
        turned += s[i];
    }
    std::string t = s + "#" + turned;
    int n = (int)t.size();
    std::vector<int> fail(n, 0);
    for (int i = 1; i < n; i++) {
        int k = fail[i - 1];
        while (k > 0 && t[k] != t[i]) {
            k = fail[k - 1];
        }
        if (t[k] == t[i]) {
            k++;
        }
        fail[i] = k;
    }
    int keep = fail[n - 1];
    std::string out = "";
    for (int i = (int)s.size() - 1; i >= keep; i--) {
        out += s[i];
    }
    out += s;
    return out;
}
```

```rust
fn shortest_palindrome(s: &str) -> String {
    let mut turned = "".to_string();
    for i in (0..=s.len() as i32 - 1).rev() {
        turned.push(s.as_bytes()[i as usize] as char);
    }
    let t = format!("{}#{}", s, turned);
    let n = t.len() as i32;
    let mut fail = vec![0; n as usize];
    for i in 1..n {
        let mut k = fail[(i - 1) as usize];
        while k > 0 && t.as_bytes()[k as usize] as char != t.as_bytes()[i as usize] as char {
            k = fail[(k - 1) as usize];
        }
        if t.as_bytes()[k as usize] as char == t.as_bytes()[i as usize] as char {
            k += 1;
        }
        fail[i as usize] = k;
    }
    let keep = fail[(n - 1) as usize];
    let mut out = "".to_string();
    for i in (keep..=s.len() as i32 - 1).rev() {
        out.push(s.as_bytes()[i as usize] as char);
    }
    out.push_str(&s);
    out
}
```

```csharp
static string ShortestPalindrome(string s)
{
    string turned = "";
    for (int i = s.Length - 1; i >= 0; i--)
    {
        turned += s[i];
    }
    string t = s + "#" + turned;
    int n = t.Length;
    List<int> fail = Enumerable.Repeat(0, n).ToList();
    for (int i = 1; i < n; i++)
    {
        int k = fail[i - 1];
        while (k > 0 && t[k] != t[i])
        {
            k = fail[k - 1];
        }
        if (t[k] == t[i])
        {
            k++;
        }
        fail[i] = k;
    }
    int keep = fail[n - 1];
    string @out = "";
    for (int i = s.Length - 1; i >= keep; i--)
    {
        @out += s[i];
    }
    @out += s;
    return @out;
}
```
