---
name: トーナメント選択
category: 最適化・確率的手法
subcategory: 進化的・確率的手法
complexity: O(k)
summary: でたらめに数個を選び、その中でいちばんよいものだけを親にする。
---

## 概要

ルーレット選択は、点数の合計を計算し直す手間があり、点数の付け方で強さも変わってしまう。くじで選んだ数個を戦わせるだけなら、順位しか使わず、人数で厳しさも調節できる。いまの遺伝的アルゴリズムでいちばんよく使われる。

## 仕組み

1. k 個をくじで選ぶ
2. いちばん点数の高いものを親にする
3. ほしい数だけくり返す

## 特性・トレードオフ

- **厳しさ**: k が大きいほど、よいものに片寄る
- **長所**: 合計がいらず、並列にできる。負の点数でもよい

## 実装例

`tournament([12,35,8,27,41,19,5,30],3,6,17)` の結果は `[7,1,1,4,3,1]`(図と同じ入力)。

```python
def tournament(score: list[int], k: int, times: int, seed: int) -> list[int]:
    out: list[int] = []
    s = seed
    for t in range(times):
        win = -1
        for i in range(k):
            s = s * 16807 % 2147483647
            v = s % len(score)
            if win < 0 or score[v] > score[win]:
                win = v
        out.append(win)
    return out
```

```typescript
function tournament(score: number[], k: number, times: number, seed: number): number[] {
  const out: number[] = [];
  let s = seed;
  for (let t = 0; t < times; t++) {
    let win = -1;
    for (let i = 0; i < k; i++) {
      s = (s * 16807) % 2147483647;
      const v = s % score.length;
      if (win < 0 || score[v] > score[win]) {
        win = v;
      }
    }
    out.push(win);
  }
  return out;
}
```

```cpp
#include <vector>

std::vector<long long> tournament(const std::vector<long long>& score, long long k, long long times, long long seed) {
    std::vector<long long> out;
    long long s = seed;
    for (long long t = 0; t < times; t++) {
        long long win = -1;
        for (long long i = 0; i < k; i++) {
            s = s * 16807 % 2147483647;
            long long v = s % (long long)score.size();
            if (win < 0 || score[v] > score[win]) {
                win = v;
            }
        }
        out.push_back(win);
    }
    return out;
}
```

```rust
fn tournament(score: &[i64], k: i64, times: i64, seed: i64) -> Vec<i64> {
    let mut out: Vec<i64> = vec![];
    let mut s = seed;
    for t in 0..times {
        let mut win: i64 = -1;
        for i in 0..k {
            s = s * 16807 % 2147483647;
            let v = s % score.len() as i64;
            if win < 0 || score[v as usize] > score[win as usize] {
                win = v;
            }
        }
        out.push(win);
    }
    out
}
```

```csharp
static List<long> Tournament(List<long> score, long k, long times, long seed)
{
    var @out = new List<long>();
    long s = seed;
    for (long t = 0; t < times; t++)
    {
        long win = -1;
        for (long i = 0; i < k; i++)
        {
            s = s * 16807 % 2147483647;
            long v = s % score.Count;
            if (win < 0 || score[(int)v] > score[(int)win])
            {
                win = v;
            }
        }
        @out.Add(win);
    }
    return @out;
}
```
