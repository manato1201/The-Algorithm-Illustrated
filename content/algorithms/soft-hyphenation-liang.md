---
name: リアンのハイフネーション
category: 自然言語処理
subcategory: トークン化・前処理
complexity: O(文字数 × 型の長さ)
summary: 「ここは切ってよい・だめ」と書いた短い型を重ね、英単語を行の終わりで切る場所を決める。
---

## 概要

英語の本では、行の終わりに入りきらない単語をハイフンで切る。どこで切れるかを全部の単語について覚えるのは大変。1983 年、リアンは数字入りの短い型を重ねて最大の数を取るだけで、9 割近くを正しく切れることを示した。TeX の組版で使われている。

## 仕組み

1. 単語の前後に点を付け、合う型をすべて探す
2. 型の数字を文字の間に書き、大きい方を残す
3. 数が奇数の所で切ってよい

## 特性・トレードオフ

- **数字の意味**: 奇数は「切ってよい」、偶数は「だめ」。大きいほど強い
- **長所**: 数千個の型だけで、知らない単語にも使える

## 実装例

`hyphenate(".hyphenation.",["hy3ph","he2n","hena4","hen5at","1na","n2at","1tio","2io","o2n"])` の結果は `"hy-phen-ation"`(図と同じ入力)。

```python
def hyphenate(word: str, patterns: list[str]) -> str:
    w = list(word)
    n = len(w)
    level = [0] * (n + 1)
    for p in patterns:
        letter: list[str] = []
        at = [0]
        for c in list(p):
            d = ord(c) - 48
            last = len(at) - 1
            if d >= 0 and d <= 9:
                at[last] = d
            else:
                letter.append(c)
                at.append(0)
        i = 0
        while i + len(letter) <= n:
            if "".join(w[i:i + len(letter)]) != "".join(letter):
                i += 1
                continue
            for k in range(len(at)):
                level[i + k] = max(level[i + k], at[k])
            i += 1
    out: list[str] = []
    for i in range(1, n - 1):
        # 端の 2 文字以内では切らない
        if level[i] % 2 == 1 and i > 2 and i < n - 3:
            out.append("-")
        out.append(w[i])
    return "".join(out)
```

```typescript
function hyphenate(word: string, patterns: string[]): string {
  const w = [...word];
  const n = w.length;
  const level = Array<number>(n + 1).fill(0);
  for (const p of patterns) {
    const letter: string[] = [];
    const at: number[] = [0];
    for (const c of [...p]) {
      const d = c.charCodeAt(0) - 48;
      const last = at.length - 1;
      if (d >= 0 && d <= 9) {
        at[last] = d;
      } else {
        letter.push(c);
        at.push(0);
      }
    }
    for (let i = 0; i + letter.length <= n; i++) {
      if (w.slice(i, i + letter.length).join("") !== letter.join("")) {
        continue;
      }
      for (let k = 0; k < at.length; k++) {
        level[i + k] = Math.max(level[i + k], at[k]);
      }
    }
  }
  const out: string[] = [];
  for (let i = 1; i < n - 1; i++) {
    // 端の 2 文字以内では切らない
    if (level[i] % 2 === 1 && i > 2 && i < n - 3) {
      out.push("-");
    }
    out.push(w[i]);
  }
  return out.join("");
}
```

```cpp
#include <algorithm>
#include <string>
#include <vector>

std::string hyphenate(const std::string& word, const std::vector<std::string>& patterns) {
    std::vector<char> w = std::vector<char>(word.begin(), word.end());
    int n = (int)w.size();
    std::vector<int> level(n + 1, 0);
    for (const std::string& p : patterns) {
        std::vector<char> letter;
        std::vector<int> at = {0};
        for (char c : std::vector<char>(p.begin(), p.end())) {
            int d = (int)c - 48;
            int last = (int)at.size() - 1;
            if (d >= 0 && d <= 9) {
                at[last] = d;
            } else {
                letter.push_back(c);
                at.push_back(0);
            }
        }
        for (int i = 0; i + (int)letter.size() <= n; i++) {
            if (std::string(w.begin() + i, w.begin() + (i + (int)letter.size())) != std::string(letter.begin(), letter.end())) {
                continue;
            }
            for (int k = 0; k < (int)at.size(); k++) {
                level[i + k] = std::max(level[i + k], at[k]);
            }
        }
    }
    std::vector<char> out;
    for (int i = 1; i < n - 1; i++) {
        // 端の 2 文字以内では切らない
        if (level[i] % 2 == 1 && i > 2 && i < n - 3) {
            out.push_back('-');
        }
        out.push_back(w[i]);
    }
    return std::string(out.begin(), out.end());
}
```

```rust
fn hyphenate(word: &str, patterns: &[String]) -> String {
    let w = word.chars().collect::<Vec<char>>();
    let n = w.len() as i32;
    let mut level = vec![0; (n + 1) as usize];
    for p in patterns {
        let mut letter: Vec<char> = vec![];
        let mut at = vec![0];
        for c in p.chars().collect::<Vec<char>>() {
            let d = c as i32 - 48;
            let last = at.len() as i32 - 1;
            if d >= 0 && d <= 9 {
                at[last as usize] = d;
            } else {
                letter.push(c);
                at.push(0);
            }
        }
        let mut i: i32 = 0;
        while i + letter.len() as i32 <= n {
            if w[i as usize..(i + letter.len() as i32) as usize].to_vec().iter().collect::<String>()[..] != letter.iter().collect::<String>()[..] {
                i += 1;
                continue;
            }
            for k in 0..at.len() as i32 {
                level[(i + k) as usize] = level[(i + k) as usize].max(at[k as usize]);
            }
            i += 1;
        }
    }
    let mut out: Vec<char> = vec![];
    for i in 1..n - 1 {
        // 端の 2 文字以内では切らない
        if level[i as usize] % 2 == 1 && i > 2 && i < n - 3 {
            out.push('-');
        }
        out.push(w[i as usize]);
    }
    out.iter().collect::<String>()
}
```

```csharp
static string Hyphenate(string word, List<string> patterns)
{
    List<char> w = word.ToList();
    int n = w.Count;
    List<int> level = Enumerable.Repeat(0, n + 1).ToList();
    foreach (string p in patterns)
    {
        var letter = new List<char>();
        var at = new List<int> { 0 };
        foreach (char c in p.ToList())
        {
            int d = (int)c - 48;
            int last = at.Count - 1;
            if (d >= 0 && d <= 9)
            {
                at[last] = d;
            }
            else
            {
                letter.Add(c);
                at.Add(0);
            }
        }
        for (int i = 0; i + letter.Count <= n; i++)
        {
            if (string.Concat(w.GetRange(i, i + letter.Count - i)) != string.Concat(letter))
            {
                continue;
            }
            for (int k = 0; k < at.Count; k++)
            {
                level[i + k] = Math.Max(level[i + k], at[k]);
            }
        }
    }
    var @out = new List<char>();
    for (int i = 1; i < n - 1; i++)
    {
        // 端の 2 文字以内では切らない
        if (level[i] % 2 == 1 && i > 2 && i < n - 3)
        {
            @out.Add('-');
        }
        @out.Add(w[i]);
    }
    return string.Concat(@out);
}
```
