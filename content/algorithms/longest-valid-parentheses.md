---
name: 最長の正しい括弧
category: 動的計画法
subcategory: 数列・部分列
complexity: O(n)
summary: 括弧の列の中で、正しく対応している最も長い続いた部分を求める。
---

## 概要

「対応しているか」だけなら数えれば分かるが、最長の区間となると工夫が要る。閉じ括弧ごとに「ここで終わる正しい長さ」を求めておくと、その長さだけ左へ飛んだ所に、対応する開き括弧があるかを見るだけで決まる。

## 仕組み

1. 閉じ括弧 i について、直前で終わる長さの分だけ左へ飛ぶ
2. そこが開き括弧なら、長さは +2
3. さらにその左で終わる長さがあれば、つなげて足す

## 特性・トレードオフ

- **計算量**: O(n)
- **別の方法**: スタックに「対応しない位置」を積む
- **考え方**: 直前の答えを使うと、遠くの相手の場所が計算で分かる

## 実装例

`longestValid(")(()())(()")` の結果は `6`(図と同じ入力)。

```python
def longest_valid(s: str) -> int:
    n = len(s)
    len_ = [0] * n
    best = 0
    for i in range(1, n):
        mate = i - len_[i - 1] - 1
        if s[i] == ")" and mate >= 0 and s[mate] == "(":
            len_[i] = len_[i - 1] + 2
            if mate > 0:
                len_[i] += len_[mate - 1]
            best = max(best, len_[i])
    return best
```

```typescript
function longestValid(s: string): number {
  const n = s.length;
  const len = Array<number>(n).fill(0);
  let best = 0;
  for (let i = 1; i < n; i++) {
    const mate = i - len[i - 1] - 1;
    if (s[i] === ")" && mate >= 0 && s[mate] === "(") {
      len[i] = len[i - 1] + 2;
      if (mate > 0) {
        len[i] += len[mate - 1];
      }
      best = Math.max(best, len[i]);
    }
  }
  return best;
}
```

```cpp
#include <algorithm>
#include <string>
#include <vector>

int longestValid(const std::string& s) {
    int n = (int)s.size();
    std::vector<int> len(n, 0);
    int best = 0;
    for (int i = 1; i < n; i++) {
        int mate = i - len[i - 1] - 1;
        if (s[i] == ')' && mate >= 0 && s[mate] == '(') {
            len[i] = len[i - 1] + 2;
            if (mate > 0) {
                len[i] += len[mate - 1];
            }
            best = std::max(best, len[i]);
        }
    }
    return best;
}
```

```rust
fn longest_valid(s: &str) -> i32 {
    let n = s.len() as i32;
    let mut len = vec![0; n as usize];
    let mut best: i32 = 0;
    for i in 1..n {
        let mate = i - len[(i - 1) as usize] - 1;
        if s.as_bytes()[i as usize] as char == ')' && mate >= 0 && s.as_bytes()[mate as usize] as char == '(' {
            len[i as usize] = len[(i - 1) as usize] + 2;
            if mate > 0 {
                len[i as usize] += len[(mate - 1) as usize];
            }
            best = best.max(len[i as usize]);
        }
    }
    best
}
```

```csharp
static int LongestValid(string s)
{
    int n = s.Length;
    List<int> len = Enumerable.Repeat(0, n).ToList();
    int best = 0;
    for (int i = 1; i < n; i++)
    {
        int mate = i - len[i - 1] - 1;
        if (s[i] == ')' && mate >= 0 && s[mate] == '(')
        {
            len[i] = len[i - 1] + 2;
            if (mate > 0)
            {
                len[i] += len[mate - 1];
            }
            best = Math.Max(best, len[i]);
        }
    }
    return best;
}
```
