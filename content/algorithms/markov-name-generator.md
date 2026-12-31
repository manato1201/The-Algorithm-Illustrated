---
name: マルコフ連鎖による名前作り
category: ゲーム
subcategory: 手続き型コンテンツ生成
complexity: "1 文字が O(1)"
summary: お手本の名前から「この文字の次に来やすい文字」を数え、それらしい新しい名前を作る。
---

## 概要

何千もの町や人の名前を手で考えるのは大変だが、でたらめに文字を並べると読めない名前になる。1948 年、シャノンは、英語の文字のつながりを数えるだけで、英語らしい文字列ができることを示した。北欧風の名前を集めて数えれば、北欧風の新しい名前が出てくる。

## 仕組み

1. お手本の名前で、文字の次に来た文字を数える
2. 始まりの印から、数の割合に合わせて次の文字をくじで選ぶ
3. 終わりの印が出たら、名前のできあがり

## 特性・トレードオフ

- **調整**: 前の 2 文字まで見ると、本物に近いがお手本と同じになりやすい
- **注意**: できた名前がお手本と同じなら、作り直す

## 実装例

`makeNames(["arin","elna","rina","lara","nael","erin"],6,9)` の結果は `["n","el","na","elarina","a","a"]`(図と同じ入力)。

```python
def make_names(sample: list[str], n: int, seed: int) -> list[str]:
    letters = list("^aeilnr$")
    m = len(letters)
    next_ = [[0] * m for _ in range(m)]
    out: list[str] = []
    for w in sample:
        last = 0
        for c in w:
            k = letters.index(c)
            next_[last][k] += 1
            last = k
        next_[last][m - 1] += 1
    s = seed
    while len(out) < n:
        at = 0
        name: list[str] = []
        while len(name) < 8:
            s = s * 16807 % 2147483647
            r = s // 32 % sum(next_[at])
            k = 0
            while r >= next_[at][k]:
                r -= next_[at][k]
                k += 1
            if k == m - 1:
                break
            name.append(letters[k])
            at = k
        out.append("".join(name))
    return out
```

```typescript
function makeNames(sample: string[], n: number, seed: number): string[] {
  const letters = [..."^aeilnr$"];
  const m = letters.length;
  const next = Array.from({ length: m }, () => Array<number>(m).fill(0));
  const out: string[] = [];
  for (const w of sample) {
    let last = 0;
    for (const c of w) {
      const k = letters.indexOf(c);
      next[last][k]++;
      last = k;
    }
    next[last][m - 1]++;
  }
  let s = seed;
  while (out.length < n) {
    let at = 0;
    const name: string[] = [];
    while (name.length < 8) {
      s = (s * 16807) % 2147483647;
      let r = Math.floor(s / 32) % next[at].reduce((s, x) => s + x, 0);
      let k = 0;
      while (r >= next[at][k]) {
        r -= next[at][k];
        k++;
      }
      if (k === m - 1) {
        break;
      }
      name.push(letters[k]);
      at = k;
    }
    out.push(name.join(""));
  }
  return out;
}
```

```cpp
#include <algorithm>
#include <numeric>
#include <string>
#include <vector>

std::vector<std::string> makeNames(const std::vector<std::string>& sample, long long n, long long seed) {
    std::vector<char> letters = std::vector<char>{'^', 'a', 'e', 'i', 'l', 'n', 'r', '$'};
    long long m = (long long)letters.size();
    std::vector<std::vector<long long>> next(m, std::vector<long long>(m, 0));
    std::vector<std::string> out;
    for (const std::string& w : sample) {
        long long last = 0;
        for (char c : w) {
            long long k = (long long)(std::find(letters.begin(), letters.end(), c) - letters.begin());
            next[last][k]++;
            last = k;
        }
        next[last][m - 1]++;
    }
    long long s = seed;
    while ((long long)out.size() < n) {
        long long at = 0;
        std::vector<char> name;
        while ((long long)name.size() < 8) {
            s = s * 16807 % 2147483647;
            long long r = s / 32 % std::accumulate(next[at].begin(), next[at].end(), 0LL);
            long long k = 0;
            while (r >= next[at][k]) {
                r -= next[at][k];
                k++;
            }
            if (k == m - 1) {
                break;
            }
            name.push_back(letters[k]);
            at = k;
        }
        out.push_back(std::string(name.begin(), name.end()));
    }
    return out;
}
```

```rust
fn make_names(sample: &[String], n: i64, seed: i64) -> Vec<String> {
    let letters = "^aeilnr$".chars().collect::<Vec<char>>();
    let m = letters.len() as i64;
    let mut next = vec![vec![0; m as usize]; m as usize];
    let mut out: Vec<String> = vec![];
    for w in sample {
        let mut last: i64 = 0;
        for c in w.chars() {
            let mut k = letters.iter().position(|v| *v == c).unwrap() as i64;
            next[last as usize][k as usize] += 1;
            last = k;
        }
        next[last as usize][(m - 1) as usize] += 1;
    }
    let mut s = seed;
    while (out.len() as i64) < n {
        let mut at: i64 = 0;
        let mut name: Vec<char> = vec![];
        while (name.len() as i64) < 8 {
            s = s * 16807 % 2147483647;
            let mut r = s / 32 % next[at as usize].iter().sum::<i64>();
            let mut k: i64 = 0;
            while r >= next[at as usize][k as usize] {
                r -= next[at as usize][k as usize];
                k += 1;
            }
            if k == m - 1 {
                break;
            }
            name.push(letters[k as usize]);
            at = k;
        }
        out.push(name.iter().collect::<String>());
    }
    out
}
```

```csharp
static List<string> MakeNames(List<string> sample, long n, long seed)
{
    List<char> letters = "^aeilnr$".ToList();
    long m = letters.Count;
    List<List<long>> next = Enumerable.Range(0, (int)m).Select(_ => Enumerable.Repeat((long)0, (int)m).ToList()).ToList();
    var @out = new List<string>();
    foreach (string w in sample)
    {
        long last = 0;
        foreach (char c in w)
        {
            long k = letters.IndexOf(c);
            next[(int)last][(int)k]++;
            last = k;
        }
        next[(int)last][(int)(m - 1)]++;
    }
    long s = seed;
    while (@out.Count < n)
    {
        long at = 0;
        var name = new List<char>();
        while (name.Count < 8)
        {
            s = s * 16807 % 2147483647;
            long r = s / 32 % next[(int)at].Sum();
            long k = 0;
            while (r >= next[(int)at][(int)k])
            {
                r -= next[(int)at][(int)k];
                k++;
            }
            if (k == m - 1)
            {
                break;
            }
            name.Add(letters[(int)k]);
            at = k;
        }
        @out.Add(string.Concat(name));
    }
    return @out;
}
```
