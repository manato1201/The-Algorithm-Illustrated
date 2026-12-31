---
name: 表と裏で得点と体力を替える
category: 貪欲法
subcategory: 基本貪欲法
complexity: O(n log n)
summary: 体力を払って点を得るか、点を払って体力を得るか。安い札で点を取り、高い札で体力を戻すと、点が最大になる。
---

## 概要

どの札も、2 通りの使い方ができる。点を取るのに使う札は安いほどよく、体力を戻すのに使う札は高いほどよい。だから並べて、両はしから使えばよい。「1 つの物に 2 つの役があるときは、両はしに分ける」という考え方が身につく問題。

## 仕組み

1. 札を小さい順に並べる
2. 左の札の分の体力があれば、払って 1 点得る
3. 足りなければ、1 点払って、右の札の分の体力を得る
4. 途中の点の最大が答え

## 特性・トレードオフ

- **注意**: 最後に点を払って終わると損なので、最大を覚えておく

## 実装例

`bagOfTokens([100,200,300,400,150,350],350)` の結果は `3`(図と同じ入力)。

```python
def bag_of_tokens(cards: list[int], first: int) -> int:
    v = cards[:]
    v.sort()
    power = first
    score = 0
    best = 0
    lo = 0
    hi = len(v) - 1
    while lo <= hi:
        if power >= v[lo]:
            power -= v[lo]
            score += 1
            lo += 1
            if score > best:
                best = score
        elif score > 0 and lo < hi:
            power += v[hi]
            score -= 1
            hi -= 1
        else:
            break
    return best
```

```typescript
function bagOfTokens(cards: number[], first: number): number {
  const v = [...cards];
  v.sort((x, y) => x - y);
  let power = first;
  let score = 0;
  let best = 0;
  let lo = 0;
  let hi = v.length - 1;
  while (lo <= hi) {
    if (power >= v[lo]) {
      power -= v[lo];
      score++;
      lo++;
      if (score > best) {
        best = score;
      }
    } else if (score > 0 && lo < hi) {
      power += v[hi];
      score--;
      hi--;
    } else {
      break;
    }
  }
  return best;
}
```

```cpp
#include <algorithm>
#include <vector>

int bagOfTokens(const std::vector<int>& cards, int first) {
    std::vector<int> v = cards;
    std::sort(v.begin(), v.end());
    int power = first;
    int score = 0;
    int best = 0;
    int lo = 0;
    int hi = (int)v.size() - 1;
    while (lo <= hi) {
        if (power >= v[lo]) {
            power -= v[lo];
            score++;
            lo++;
            if (score > best) {
                best = score;
            }
        } else if (score > 0 && lo < hi) {
            power += v[hi];
            score--;
            hi--;
        } else {
            break;
        }
    }
    return best;
}
```

```rust
fn bag_of_tokens(cards: &[i32], first: i32) -> i32 {
    let mut v = cards.to_vec();
    v.sort();
    let mut power = first;
    let mut score: i32 = 0;
    let mut best: i32 = 0;
    let mut lo: i32 = 0;
    let mut hi = v.len() as i32 - 1;
    while lo <= hi {
        if power >= v[lo as usize] {
            power -= v[lo as usize];
            score += 1;
            lo += 1;
            if score > best {
                best = score;
            }
        } else if score > 0 && lo < hi {
            power += v[hi as usize];
            score -= 1;
            hi -= 1;
        } else {
            break;
        }
    }
    best
}
```

```csharp
static int BagOfTokens(List<int> cards, int first)
{
    var v = new List<int>(cards);
    v.Sort();
    int power = first;
    int score = 0;
    int best = 0;
    int lo = 0;
    int hi = v.Count - 1;
    while (lo <= hi)
    {
        if (power >= v[lo])
        {
            power -= v[lo];
            score++;
            lo++;
            if (score > best)
            {
                best = score;
            }
        }
        else if (score > 0 && lo < hi)
        {
            power += v[hi];
            score--;
            hi--;
        }
        else
        {
            break;
        }
    }
    return best;
}
```
