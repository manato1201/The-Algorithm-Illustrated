---
name: ファギンのしきい値法
category: 情報検索・ランキング
subcategory: スコアリング
complexity: 途中で止まれる
summary: 点数の順に並んだいくつもの表を上から同時に読み、「これより上は、もうありえない」と分かった所でやめて、上位を決める。
---

## 概要

料理の味・値段・近さのように、別々の点数の合計で上位を選びたい。全部の店の合計を計算してから並べるのは大変だ。2001 年、ファギンたちは、それぞれの表の「いま読んでいる行」の点数の合計が、まだ見ていない店の上限になることを使い、必要最小限の読みで済む方法を示した。

## 仕組み

1. それぞれの表を、上から 1 行ずつ読む
2. 出てきた店は、ほかの表の点数も調べて合計を出す
3. いまの行の点数の合計を、しきい値とする
4. 上位 k 件が全部しきい値以上になったら、終わり

## 特性・トレードオフ

- **長所**: どんなデータでも、ほぼ最小の読みで済むことが証明されている
- **条件**: 合計が、どの点数についても増える式であること

## 実装例

`threshold([[9,8,7,6,5,4,3,2],[2,3,4,7,5,8,6,9]],2)` の結果は `[3,5]`(図と同じ入力)。

```python
def threshold(score: list[list[int]], k: int) -> list[int]:
    n = len(score[0])
    order: list[list[int]] = []
    total = [-1] * n
    best: list[int] = []
    for row in score:
        o = list(range(n))
        o.sort(key=lambda i: -row[i] * 10 + i)
        order.append(o)
    for r in range(n):
        limit = 0
        for t in range(len(score)):
            i = order[t][r]
            limit += score[t][i]
            if total[i] < 0:
                total[i] = 0
                for row in score:
                    total[i] += row[i]
                best.append(i)
                best.sort(key=lambda q: -total[q] * 10 + q)
                if len(best) > k:
                    best = best[0:k]
        done = len(best) == k and total[best[k - 1]] >= limit
        if done:
            break
    return best
```

```typescript
function threshold(score: number[][], k: number): number[] {
  const n = score[0].length;
  const order: number[][] = [];
  const total = Array<number>(n).fill(-1);
  let best: number[] = [];
  for (const row of score) {
    const o = Array.from({ length: n }, (_, i) => i);
    o.sort((x, y) => -row[x] * 10 + x - (-row[y] * 10 + y));
    order.push(o);
  }
  for (let r = 0; r < n; r++) {
    let limit = 0;
    for (let t = 0; t < score.length; t++) {
      const i = order[t][r];
      limit += score[t][i];
      if (total[i] < 0) {
        total[i] = 0;
        for (const row of score) {
          total[i] += row[i];
        }
        best.push(i);
        best.sort((x, y) => -total[x] * 10 + x - (-total[y] * 10 + y));
        if (best.length > k) {
          best = best.slice(0, k);
        }
      }
    }
    const done = best.length === k && total[best[k - 1]] >= limit;
    if (done) {
      break;
    }
  }
  return best;
}
```

```cpp
#include <algorithm>
#include <numeric>
#include <vector>

// 0, 1, …, n-1
std::vector<int> range(int n) {
    std::vector<int> v(n);
    std::iota(v.begin(), v.end(), 0);
    return v;
}

std::vector<int> threshold(const std::vector<std::vector<int>>& score, int k) {
    int n = (int)score[0].size();
    std::vector<std::vector<int>> order;
    std::vector<int> total(n, -1);
    std::vector<int> best;
    for (const std::vector<int>& row : score) {
        std::vector<int> o = range(n);
        std::stable_sort(o.begin(), o.end(), [&](const auto& x, const auto& y) { return -row[x] * 10 + x < -row[y] * 10 + y; });
        order.push_back(o);
    }
    for (int r = 0; r < n; r++) {
        int limit = 0;
        for (int t = 0; t < (int)score.size(); t++) {
            int i = order[t][r];
            limit += score[t][i];
            if (total[i] < 0) {
                total[i] = 0;
                for (const std::vector<int>& row : score) {
                    total[i] += row[i];
                }
                best.push_back(i);
                std::stable_sort(best.begin(), best.end(), [&](const auto& x, const auto& y) { return -total[x] * 10 + x < -total[y] * 10 + y; });
                if ((int)best.size() > k) {
                    best = std::vector<int>(best.begin() + 0, best.begin() + k);
                }
            }
        }
        bool done = (int)best.size() == k && total[best[k - 1]] >= limit;
        if (done) {
            break;
        }
    }
    return best;
}
```

```rust
fn threshold(score: &[Vec<i32>], k: i32) -> Vec<i32> {
    let n = score[0].len() as i32;
    let mut order: Vec<Vec<i32>> = vec![];
    let mut total = vec![-1; n as usize];
    let mut best: Vec<i32> = vec![];
    for row in score {
        let mut o = (0..n).collect::<Vec<i32>>();
        o.sort_by_key(|&i| -row[i as usize] * 10 + i);
        order.push(o.clone());
    }
    for r in 0..n {
        let mut limit: i32 = 0;
        for t in 0..score.len() as i32 {
            let i = order[t as usize][r as usize];
            limit += score[t as usize][i as usize];
            if total[i as usize] < 0 {
                total[i as usize] = 0;
                for row in score {
                    total[i as usize] += row[i as usize];
                }
                best.push(i);
                best.sort_by_key(|&q| -total[q as usize] * 10 + q);
                if best.len() as i32 > k {
                    best = best[0..k as usize].to_vec();
                }
            }
        }
        let done = best.len() as i32 == k && total[best[(k - 1) as usize] as usize] >= limit;
        if done {
            break;
        }
    }
    best
}
```

```csharp
static List<int> Threshold(List<List<int>> score, int k)
{
    int n = score[0].Count;
    var order = new List<List<int>>();
    List<int> total = Enumerable.Repeat(-1, n).ToList();
    var best = new List<int>();
    foreach (List<int> row in score)
    {
        List<int> o = Enumerable.Range(0, n).ToList();
        o = o.OrderBy(i => -row[i] * 10 + i).ToList();
        order.Add(o);
    }
    for (int r = 0; r < n; r++)
    {
        int limit = 0;
        for (int t = 0; t < score.Count; t++)
        {
            int i = order[t][r];
            limit += score[t][i];
            if (total[i] < 0)
            {
                total[i] = 0;
                foreach (List<int> row in score)
                {
                    total[i] += row[i];
                }
                best.Add(i);
                best = best.OrderBy(q => -total[q] * 10 + q).ToList();
                if (best.Count > k)
                {
                    best = best.GetRange(0, k - 0);
                }
            }
        }
        bool done = best.Count == k && total[best[k - 1]] >= limit;
        if (done)
        {
            break;
        }
    }
    return best;
}
```
