---
name: 禁止の言葉を含まない文字列の数
category: 動的計画法
subcategory: 数列・部分列
complexity: O(長さ × 言葉の長さ)
summary: 決まった並びが 1 度も出てこない文字列が何通りあるかを、「いま言葉の何文字目まで合っているか」だけを覚えて数える。
---

## 概要

長さ 100 の 0 と 1 の列は 2 の 100 乗通りあり、1 つずつ調べられない。だが、この先に関係するのは「最後の数文字が、禁止の言葉の先頭と何文字合っているか」だけだ。文字列検索の状態の図と、動的計画法を組み合わせると、長さに比例する計算で済む。

## 仕組み

1. 状態 = 禁止の言葉と、何文字目まで合っているか
2. 状態ごとに、0 と 1 を足した後の行き先を作る
3. 長さを 1 ずつのばし、通り数を行き先へ配る
4. 全部合った状態には入れない

## 特性・トレードオフ

- **行き先の作り方**: 合っている所の末尾と、言葉の先頭が重なる最大の長さ
- **言葉がいくつもあるとき**: エイホ・コラシック法の状態を使う

## 実装例

`avoid([1,0,1],7)` の結果は `65`(図と同じ入力)。

```python
def avoid(bad: list[int], len_: int) -> int:
    m = len(bad)
    next_ = [[0] * 2 for _ in range(m)]
    for s in range(m):
        for c in range(2):
            seen: list[int] = []
            for i in range(s):
                seen.append(bad[i])
            seen.append(c)
            for k in range(1, s + 1 + 1):
                same = True
                for i in range(k):
                    if seen[len(seen) - k + i] != bad[i]:
                        same = False
                if same:
                    next_[s][c] = k
    ways = [[0] * m for _ in range(len_ + 1)]
    ways[0][0] = 1
    for t in range(len_):
        for s in range(m):
            for c in range(2):
                if next_[s][c] < m:
                    ways[t + 1][next_[s][c]] += ways[t][s]
    return sum(ways[len_])
```

```typescript
function avoid(bad: number[], len: number): number {
  const m = bad.length;
  const next = Array.from({ length: m }, () => Array<number>(2).fill(0));
  for (let s = 0; s < m; s++) {
    for (let c = 0; c < 2; c++) {
      const seen: number[] = [];
      for (let i = 0; i < s; i++) {
        seen.push(bad[i]);
      }
      seen.push(c);
      for (let k = 1; k <= s + 1; k++) {
        let same = true;
        for (let i = 0; i < k; i++) {
          if (seen[seen.length - k + i] !== bad[i]) {
            same = false;
          }
        }
        if (same) {
          next[s][c] = k;
        }
      }
    }
  }
  const ways = Array.from({ length: len + 1 }, () => Array<number>(m).fill(0));
  ways[0][0] = 1;
  for (let t = 0; t < len; t++) {
    for (let s = 0; s < m; s++) {
      for (let c = 0; c < 2; c++) {
        if (next[s][c] < m) {
          ways[t + 1][next[s][c]] += ways[t][s];
        }
      }
    }
  }
  return ways[len].reduce((s, x) => s + x, 0);
}
```

```cpp
#include <numeric>
#include <vector>

int avoid(const std::vector<int>& bad, int len) {
    int m = (int)bad.size();
    std::vector<std::vector<int>> next(m, std::vector<int>(2, 0));
    for (int s = 0; s < m; s++) {
        for (int c = 0; c < 2; c++) {
            std::vector<int> seen;
            for (int i = 0; i < s; i++) {
                seen.push_back(bad[i]);
            }
            seen.push_back(c);
            for (int k = 1; k <= s + 1; k++) {
                bool same = true;
                for (int i = 0; i < k; i++) {
                    if (seen[(int)seen.size() - k + i] != bad[i]) {
                        same = false;
                    }
                }
                if (same) {
                    next[s][c] = k;
                }
            }
        }
    }
    std::vector<std::vector<int>> ways(len + 1, std::vector<int>(m, 0));
    ways[0][0] = 1;
    for (int t = 0; t < len; t++) {
        for (int s = 0; s < m; s++) {
            for (int c = 0; c < 2; c++) {
                if (next[s][c] < m) {
                    ways[t + 1][next[s][c]] += ways[t][s];
                }
            }
        }
    }
    return std::accumulate(ways[len].begin(), ways[len].end(), 0);
}
```

```rust
fn avoid(bad: &[i32], len: i32) -> i32 {
    let m = bad.len() as i32;
    let mut next = vec![vec![0; 2]; m as usize];
    for s in 0..m {
        for c in 0..2 {
            let mut seen: Vec<i32> = vec![];
            for i in 0..s {
                seen.push(bad[i as usize]);
            }
            seen.push(c);
            for k in 1..=s + 1 {
                let mut same = true;
                for i in 0..k {
                    if seen[(seen.len() as i32 - k + i) as usize] != bad[i as usize] {
                        same = false;
                    }
                }
                if same {
                    next[s as usize][c as usize] = k;
                }
            }
        }
    }
    let mut ways = vec![vec![0; m as usize]; (len + 1) as usize];
    ways[0][0] = 1;
    for t in 0..len {
        for s in 0..m {
            for c in 0..2 {
                if next[s as usize][c as usize] < m {
                    ways[(t + 1) as usize][next[s as usize][c as usize] as usize] += ways[t as usize][s as usize];
                }
            }
        }
    }
    ways[len as usize].iter().sum::<i32>()
}
```

```csharp
static int Avoid(List<int> bad, int len)
{
    int m = bad.Count;
    List<List<int>> next = Enumerable.Range(0, m).Select(_ => Enumerable.Repeat(0, 2).ToList()).ToList();
    for (int s = 0; s < m; s++)
    {
        for (int c = 0; c < 2; c++)
        {
            var seen = new List<int>();
            for (int i = 0; i < s; i++)
            {
                seen.Add(bad[i]);
            }
            seen.Add(c);
            for (int k = 1; k <= s + 1; k++)
            {
                bool same = true;
                for (int i = 0; i < k; i++)
                {
                    if (seen[seen.Count - k + i] != bad[i])
                    {
                        same = false;
                    }
                }
                if (same)
                {
                    next[s][c] = k;
                }
            }
        }
    }
    List<List<int>> ways = Enumerable.Range(0, len + 1).Select(_ => Enumerable.Repeat(0, m).ToList()).ToList();
    ways[0][0] = 1;
    for (int t = 0; t < len; t++)
    {
        for (int s = 0; s < m; s++)
        {
            for (int c = 0; c < 2; c++)
            {
                if (next[s][c] < m)
                {
                    ways[t + 1][next[s][c]] += ways[t][s];
                }
            }
        }
    }
    return ways[len].Sum();
}
```
