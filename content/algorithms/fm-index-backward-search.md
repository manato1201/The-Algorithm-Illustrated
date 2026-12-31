---
name: FM インデックスの後ろ向き探索
category: 文字列
subcategory: 接尾辞構造
complexity: O(m)
summary: BWT で並べ替えた文字列だけを使い、語を後ろから 1 文字ずつ絞り込んで探す。
---

## 概要

接尾辞配列は速いが、本文の何倍もの場所を取る。BWT をかけた列と文字の出た回数だけで、辞書順の範囲を後ろから 1 文字ずつ狭められることが 2000 年に示された。圧縮したまま検索でき、ヒトゲノムの検索を手元の計算機で可能にした。

## 仕組み

1. 範囲を全体から始める
2. 語の最後の文字から、前へ 1 文字ずつ読む
3. 「その文字で始まる場所 + 範囲より上に出た回数」で、新しい範囲を作る
4. 範囲の大きさが、現れる回数

## 特性・トレードオフ

- **計算量**: 語の長さだけ。本文の長さに関係しない
- **必要なもの**: BWT と、文字ごとの途中までの回数の表

## 実装例

`backwardSearch("annb$aa","$aaabnn","ana")` の結果は `2`(図と同じ入力)。

```python
def count_before(bwt: str, c: str, end: int) -> int:
    n = 0
    for i in range(end):
        if bwt[i] == c:
            n += 1
    return n


def backward_search(bwt: str, first: str, word: str) -> int:
    lo = 0
    hi = len(bwt)
    for i in range(len(word) - 1, -1, -1):
        c = word[i]
        start = first.index(c)
        next_lo = start + count_before(bwt, c, lo)
        next_hi = start + count_before(bwt, c, hi)
        lo = next_lo
        hi = next_hi
        if lo >= hi:
            return 0
    return hi - lo
```

```typescript
function countBefore(bwt: string, c: string, end: number): number {
  let n = 0;
  for (let i = 0; i < end; i++) {
    if (bwt[i] === c) {
      n++;
    }
  }
  return n;
}

function backwardSearch(bwt: string, first: string, word: string): number {
  let lo = 0;
  let hi = bwt.length;
  for (let i = word.length - 1; i >= 0; i--) {
    const c = word[i];
    const start = first.indexOf(c);
    const nextLo = start + countBefore(bwt, c, lo);
    const nextHi = start + countBefore(bwt, c, hi);
    lo = nextLo;
    hi = nextHi;
    if (lo >= hi) {
      return 0;
    }
  }
  return hi - lo;
}
```

```cpp
#include <algorithm>
#include <string>

int countBefore(const std::string& bwt, char c, int end) {
    int n = 0;
    for (int i = 0; i < end; i++) {
        if (bwt[i] == c) {
            n++;
        }
    }
    return n;
}

int backwardSearch(const std::string& bwt, const std::string& first, const std::string& word) {
    int lo = 0;
    int hi = (int)bwt.size();
    for (int i = (int)word.size() - 1; i >= 0; i--) {
        char c = word[i];
        int start = (int)(std::find(first.begin(), first.end(), c) - first.begin());
        int nextLo = start + countBefore(bwt, c, lo);
        int nextHi = start + countBefore(bwt, c, hi);
        lo = nextLo;
        hi = nextHi;
        if (lo >= hi) {
            return 0;
        }
    }
    return hi - lo;
}
```

```rust
fn count_before(bwt: &str, c: char, end: i32) -> i32 {
    let mut n: i32 = 0;
    for i in 0..end {
        if bwt.as_bytes()[i as usize] as char == c {
            n += 1;
        }
    }
    n
}

fn backward_search(bwt: &str, first: &str, word: &str) -> i32 {
    let mut lo: i32 = 0;
    let mut hi = bwt.len() as i32;
    for i in (0..=word.len() as i32 - 1).rev() {
        let c = word.as_bytes()[i as usize] as char;
        let start = first.find(c).unwrap() as i32;
        let next_lo = start + count_before(bwt, c, lo);
        let next_hi = start + count_before(bwt, c, hi);
        lo = next_lo;
        hi = next_hi;
        if lo >= hi {
            return 0;
        }
    }
    hi - lo
}
```

```csharp
static int CountBefore(string bwt, char c, int end)
{
    int n = 0;
    for (int i = 0; i < end; i++)
    {
        if (bwt[i] == c)
        {
            n++;
        }
    }
    return n;
}

static int BackwardSearch(string bwt, string first, string word)
{
    int lo = 0;
    int hi = bwt.Length;
    for (int i = word.Length - 1; i >= 0; i--)
    {
        char c = word[i];
        int start = first.IndexOf(c);
        int nextLo = start + CountBefore(bwt, c, lo);
        int nextHi = start + CountBefore(bwt, c, hi);
        lo = nextLo;
        hi = nextHi;
        if (lo >= hi)
        {
            return 0;
        }
    }
    return hi - lo;
}
```
