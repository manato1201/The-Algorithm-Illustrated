---
name: LZSS 圧縮
category: 文字列
subcategory: 回文・圧縮その他
complexity: O(n × 窓)
summary: 前に出た並びを「何文字前から何文字」で書くが、短すぎて損なときはそのまま書く。
---

## 概要

LZ77 は、一致がなくても必ず「距離・長さ・次の文字」の組を書くので、短い一致で損をする。LZSS は「そのままの文字か、組か」を 1 ビットで区別し、得になるときだけ組を使う。いまの ZIP などの圧縮も、この考えを受け継いでいる。

## 仕組み

1. いまの場所と同じ並びを、前の方から探す
2. 決めた長さ以上なら(距離, 長さ)を書く
3. 短ければ、文字をそのまま書く

## 特性・トレードオフ

- **計算量**: ハッシュ表を使えば、ほぼ O(n)
- **組を使う目安**: 書く大きさが、もとの文字より小さくなる長さ
- **あとの工夫**: DEFLATE は、結果をさらにハフマン符号で縮める

## 実装例

`lzss("abracadabra abracad",3)` の結果は `[[0,97],[0,98],[0,114],[0,97],[0,99],[0,97],[0,100],[7,4],[0,32],[12,7]]`(図と同じ入力)。

```python
def lzss(s: str, least: int) -> list[list[int]]:
    out: list[list[int]] = []
    i = 0
    while i < len(s):
        best = 0
        at = 0
        for j in range(i):
            k = 0
            while i + k < len(s) and s[j + k] == s[i + k]:
                k += 1
            if k > best:
                best = k
                at = j
        use = best >= least
        step = best if use else 1
        out.append([i - at, best] if use else [0, ord(s[i])])
        i += step
    return out
```

```typescript
function lzss(s: string, least: number): number[][] {
  const out: number[][] = [];
  let i = 0;
  while (i < s.length) {
    let best = 0;
    let at = 0;
    for (let j = 0; j < i; j++) {
      let k = 0;
      while (i + k < s.length && s[j + k] === s[i + k]) {
        k++;
      }
      if (k > best) {
        best = k;
        at = j;
      }
    }
    const use = best >= least;
    const step = use ? best : 1;
    out.push(use ? [i - at, best] : [0, s[i].charCodeAt(0)]);
    i += step;
  }
  return out;
}
```

```cpp
#include <string>
#include <vector>

std::vector<std::vector<int>> lzss(const std::string& s, int least) {
    std::vector<std::vector<int>> out;
    int i = 0;
    while (i < (int)s.size()) {
        int best = 0;
        int at = 0;
        for (int j = 0; j < i; j++) {
            int k = 0;
            while (i + k < (int)s.size() && s[j + k] == s[i + k]) {
                k++;
            }
            if (k > best) {
                best = k;
                at = j;
            }
        }
        bool use = best >= least;
        int step = use ? best : 1;
        out.push_back(use ? std::vector<int>{i - at, best} : std::vector<int>{0, (int)s[i]});
        i += step;
    }
    return out;
}
```

```rust
fn lzss(s: &str, least: i32) -> Vec<Vec<i32>> {
    let mut out: Vec<Vec<i32>> = vec![];
    let mut i: i32 = 0;
    while i < s.len() as i32 {
        let mut best: i32 = 0;
        let mut at: i32 = 0;
        for j in 0..i {
            let mut k: i32 = 0;
            while i + k < s.len() as i32 && s.as_bytes()[(j + k) as usize] as char == s.as_bytes()[(i + k) as usize] as char {
                k += 1;
            }
            if k > best {
                best = k;
                at = j;
            }
        }
        let use_ = best >= least;
        let step = if use_ { best } else { 1 };
        out.push(if use_ { vec![i - at, best] } else { vec![0, (s.as_bytes()[i as usize] as char) as i32] });
        i += step;
    }
    out
}
```

```csharp
static List<List<int>> Lzss(string s, int least)
{
    var @out = new List<List<int>>();
    int i = 0;
    while (i < s.Length)
    {
        int best = 0;
        int at = 0;
        for (int j = 0; j < i; j++)
        {
            int k = 0;
            while (i + k < s.Length && s[j + k] == s[i + k])
            {
                k++;
            }
            if (k > best)
            {
                best = k;
                at = j;
            }
        }
        bool use = best >= least;
        int step = use ? best : 1;
        @out.Add(use ? new List<int> { i - at, best } : new List<int> { 0, (int)s[i] });
        i += step;
    }
    return @out;
}
```
