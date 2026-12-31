---
name: クヌース・プラスの改行
category: 文字列
subcategory: 回文・圧縮その他
complexity: O(語の数 × 1 行の語数)
summary: 段落の全部の行を見渡して、すき間のばらつきの合計がいちばん小さくなる改行の場所を選ぶ。
---

## 概要

1 行ずつ詰められるだけ詰めると、その行はよくても、次の行がすかすかになることがある。1981 年、クヌースとプラスは、組版の道具 TeX のために、段落全体を 1 つの最短経路の問題として解く方法を発表した。いまも本や論文の、美しい改行の手本になっている。

## 仕組み

1. 「ここまでの語で改行したときの、最小の悪さ」を覚える
2. 最後の行の始まりを、いくつも試す
3. 悪さ = 余った幅の 3 乗(最後の行は数えない)
4. 後ろから、改行の場所をたどる

## 特性・トレードオフ

- **1 行ずつ詰める方法との違い**: 後の行のために、わざと早く改行できる
- **本物では**: 単語の途中の切れ目や、続けて切らない決まりも、悪さに入れる

## 実装例

`breakLines([3,2,2,5,4,3,2,6,3],9)` の結果は `[0,2,4,6,8]`(図と同じ入力)。

```python
def break_lines(word: list[int], width: int) -> list[int]:
    n = len(word)
    best = [10**9] * (n + 1)
    back = [0] * (n + 1)
    best[0] = 0
    for e in range(1, n + 1):
        len_ = -1
        for s in range(e - 1, -1, -1):
            len_ += word[s] + 1
            if len_ > width:
                break
            gap = width - len_
            bad = 0 if e == n else gap * gap * gap
            if best[s] + bad < best[e]:
                best[e] = best[s] + bad
                back[e] = s
    out: list[int] = []
    x = n
    while x > 0:
        x = back[x]
        out.append(x)
    out.reverse()
    return out
```

```typescript
function breakLines(word: number[], width: number): number[] {
  const n = word.length;
  const best = Array<number>(n + 1).fill(1e9);
  const back = Array<number>(n + 1).fill(0);
  best[0] = 0;
  for (let e = 1; e <= n; e++) {
    let len = -1;
    for (let s = e - 1; s >= 0; s--) {
      len += word[s] + 1;
      if (len > width) {
        break;
      }
      const gap = width - len;
      const bad = e === n ? 0 : gap * gap * gap;
      if (best[s] + bad < best[e]) {
        best[e] = best[s] + bad;
        back[e] = s;
      }
    }
  }
  const out: number[] = [];
  let x = n;
  while (x > 0) {
    x = back[x];
    out.push(x);
  }
  out.reverse();
  return out;
}
```

```cpp
#include <algorithm>
#include <vector>

std::vector<int> breakLines(const std::vector<int>& word, int width) {
    int n = (int)word.size();
    std::vector<int> best(n + 1, 1000000000);
    std::vector<int> back(n + 1, 0);
    best[0] = 0;
    for (int e = 1; e <= n; e++) {
        int len = -1;
        for (int s = e - 1; s >= 0; s--) {
            len += word[s] + 1;
            if (len > width) {
                break;
            }
            int gap = width - len;
            int bad = e == n ? 0 : gap * gap * gap;
            if (best[s] + bad < best[e]) {
                best[e] = best[s] + bad;
                back[e] = s;
            }
        }
    }
    std::vector<int> out;
    int x = n;
    while (x > 0) {
        x = back[x];
        out.push_back(x);
    }
    std::reverse(out.begin(), out.end());
    return out;
}
```

```rust
fn break_lines(word: &[i32], width: i32) -> Vec<i32> {
    let n = word.len() as i32;
    let mut best = vec![1_000_000_000; (n + 1) as usize];
    let mut back = vec![0; (n + 1) as usize];
    best[0] = 0;
    for e in 1..=n {
        let mut len: i32 = -1;
        for s in (0..=e - 1).rev() {
            len += word[s as usize] + 1;
            if len > width {
                break;
            }
            let gap = width - len;
            let bad = if e == n { 0 } else { gap * gap * gap };
            if best[s as usize] + bad < best[e as usize] {
                best[e as usize] = best[s as usize] + bad;
                back[e as usize] = s;
            }
        }
    }
    let mut out: Vec<i32> = vec![];
    let mut x = n;
    while x > 0 {
        x = back[x as usize];
        out.push(x);
    }
    out.reverse();
    out
}
```

```csharp
static List<int> BreakLines(List<int> word, int width)
{
    int n = word.Count;
    List<int> best = Enumerable.Repeat(1_000_000_000, n + 1).ToList();
    List<int> back = Enumerable.Repeat(0, n + 1).ToList();
    best[0] = 0;
    for (int e = 1; e <= n; e++)
    {
        int len = -1;
        for (int s = e - 1; s >= 0; s--)
        {
            len += word[s] + 1;
            if (len > width)
            {
                break;
            }
            int gap = width - len;
            int bad = e == n ? 0 : gap * gap * gap;
            if (best[s] + bad < best[e])
            {
                best[e] = best[s] + bad;
                back[e] = s;
            }
        }
    }
    var @out = new List<int>();
    int x = n;
    while (x > 0)
    {
        x = back[x];
        @out.Add(x);
    }
    @out.Reverse();
    return @out;
}
```
