---
name: rANS 符号
category: 文字列
subcategory: 回文・圧縮その他
complexity: O(n)
summary: 文字の並び全体を、1 つの大きな数に積み上げて圧縮する。
---

## 概要

ハフマン符号は 1 文字に最低 1 ビット使うので、出やすさが 90% の文字で損をする。算術符号は無駄がないが遅い。2014 年ごろに広まったこの方法は、整数の掛け算と割り算だけで、算術符号と同じくらい縮み、ハフマン符号のように速い。

## 仕組み

1. 文字ごとの回数から、区間の始まりと幅を決める
2. いまの数 x を、文字の回数で割った商と余りで、新しい x に置きかえる
3. 戻すときは、x を合計で割った余りから文字が分かる

## 特性・トレードオフ

- **順番**: 積み上げなので、最後に入れた文字が最初に出てくる
- **名前**: 非対称数体系(ANS)の、範囲を使う形
- **使いどころ**: Zstandard、JPEG XL など

## 実装例

`rans("abacaba",[4,2,1])` の結果は `"abacaba"`(図と同じ入力)。

```python
def rans(s: str, freq: list[int]) -> str:
    start = [0]
    for f0 in freq:
        start.append(start[len(start) - 1] + f0)
    total = start[len(start) - 1]
    x = 1
    for i in range(len(s) - 1, -1, -1):
        c = ord(s[i]) - ord("a")
        x = x // freq[c] * total + x % freq[c] + start[c]
    out: list[str] = []
    while len(out) < len(s):
        r = x % total
        c = 0
        while start[c + 1] <= r:
            c += 1
        x = freq[c] * (x // total) + r - start[c]
        out.append(chr(ord("a") + c))
    return "".join(out)
```

```typescript
function rans(s: string, freq: number[]): string {
  const start: number[] = [0];
  for (const f0 of freq) {
    start.push(start[start.length - 1] + f0);
  }
  const total = start[start.length - 1];
  let x = 1;
  for (let i = s.length - 1; i >= 0; i--) {
    const c = s[i].charCodeAt(0) - "a".charCodeAt(0);
    x = Math.floor(x / freq[c]) * total + x % freq[c] + start[c];
  }
  const out: string[] = [];
  while (out.length < s.length) {
    const r = x % total;
    let c = 0;
    while (start[c + 1] <= r) {
      c++;
    }
    x = freq[c] * Math.floor(x / total) + r - start[c];
    out.push(String.fromCharCode("a".charCodeAt(0) + c));
  }
  return out.join("");
}
```

```cpp
#include <string>
#include <vector>

std::string rans(const std::string& s, const std::vector<long long>& freq) {
    std::vector<long long> start = {0};
    for (long long f0 : freq) {
        start.push_back(start[(long long)start.size() - 1] + f0);
    }
    long long total = start[(long long)start.size() - 1];
    long long x = 1;
    for (long long i = (long long)s.size() - 1; i >= 0; i--) {
        long long c = (long long)s[i] - (long long)'a';
        x = x / freq[c] * total + x % freq[c] + start[c];
    }
    std::vector<char> out;
    while ((long long)out.size() < (long long)s.size()) {
        long long r = x % total;
        long long c = 0;
        while (start[c + 1] <= r) {
            c++;
        }
        x = freq[c] * (x / total) + r - start[c];
        out.push_back((char)((long long)'a' + c));
    }
    return std::string(out.begin(), out.end());
}
```

```rust
fn rans(s: &str, freq: &[i64]) -> String {
    let mut start = vec![0];
    for &f0 in freq {
        start.push(start[(start.len() as i64 - 1) as usize] + f0);
    }
    let total = start[(start.len() as i64 - 1) as usize];
    let mut x: i64 = 1;
    for i in (0..=s.len() as i64 - 1).rev() {
        let mut c = (s.as_bytes()[i as usize] as char) as i64 - 'a' as i64;
        x = x / freq[c as usize] * total + x % freq[c as usize] + start[c as usize];
    }
    let mut out: Vec<char> = vec![];
    while (out.len() as i64) < s.len() as i64 {
        let r = x % total;
        let mut c: i64 = 0;
        while start[(c + 1) as usize] <= r {
            c += 1;
        }
        x = freq[c as usize] * (x / total) + r - start[c as usize];
        out.push(('a' as i64 + c) as u8 as char);
    }
    out.iter().collect::<String>()
}
```

```csharp
static string Rans(string s, List<long> freq)
{
    var start = new List<long> { 0 };
    foreach (long f0 in freq)
    {
        start.Add(start[(int)(start.Count - 1)] + f0);
    }
    long total = start[(int)(start.Count - 1)];
    long x = 1;
    for (long i = s.Length - 1; i >= 0; i--)
    {
        long c = (long)s[(int)i] - (long)'a';
        x = x / freq[(int)c] * total + x % freq[(int)c] + start[(int)c];
    }
    var @out = new List<char>();
    while (@out.Count < s.Length)
    {
        long r = x % total;
        long c = 0;
        while (start[(int)(c + 1)] <= r)
        {
            c++;
        }
        x = freq[(int)c] * (x / total) + r - start[(int)c];
        @out.Add((char)((long)'a' + c));
    }
    return string.Concat(@out);
}
```
