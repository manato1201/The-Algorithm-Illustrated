---
name: 時間で薄れる人気順
category: 情報検索・ランキング
subcategory: スコアリング
complexity: "1 件が O(1)"
summary: 票の数を「投稿からの時間」のべき乗で割り、古い人気の記事が居すわらず、新しい話題が上に来る順位を作る。
---

## 概要

票の合計だけで並べると、昔の人気記事がいつまでも 1 位に残る。新しい順だけでは、つまらない記事が並ぶ。2000 年代のニュース共有サイトは、票を重力のような式で割って沈めていく方法を使った。式の数字 1 つで、入れ替わりの速さを調整できる。

## 仕組み

1. 点数 = (票 − 1) ÷ (時間 + 2)^1.8
2. 時間がたつほど、点数が下がる
3. 点数の順に並べ直す

## 特性・トレードオフ

- **指数を上げる**: 入れ替わりが速くなる
- **+2 の意味**: 出たばかりで割る数が 0 に近づくのを防ぐ

## 実装例

`hotness([[0,40,12],[3,8,30],[6,2,45],[9,20,5]],18)` の結果は `[0,0,0,1,1,1,2,2,2,2,2,2,2,2,2,2,2,2]`(図と同じ入力)。

```python
import math

def hotness(posts: list[list[int]], hours: int) -> list[int]:
    # [出た時刻, 初めの票, 1 時間ごとに増える票(だんだん減る)]
    out: list[int] = []
    for t in range(1, hours + 1):
        best = 0
        top = -1.0
        for i in range(len(posts)):
            age = t - posts[i][0]
            votes = 0.0
            score = 0.0
            if age > 0:
                votes = posts[i][1] + posts[i][2] * 6 * (1 - math.exp(-age / 6))
                score = (votes - 1) / math.pow(age + 2, 1.8)
            if score > top:
                top = score
                best = i
        out.append(best)
    return out
```

```typescript
function hotness(posts: number[][], hours: number): number[] {
  // [出た時刻, 初めの票, 1 時間ごとに増える票(だんだん減る)]
  const out: number[] = [];
  for (let t = 1; t <= hours; t++) {
    let best = 0;
    let top = -1.0;
    for (let i = 0; i < posts.length; i++) {
      const age = t - posts[i][0];
      let votes = 0.0;
      let score = 0.0;
      if (age > 0) {
        votes = posts[i][1] + posts[i][2] * 6 * (1 - Math.exp(-age / 6));
        score = (votes - 1) / Math.pow(age + 2, 1.8);
      }
      if (score > top) {
        top = score;
        best = i;
      }
    }
    out.push(best);
  }
  return out;
}
```

```cpp
#include <cmath>
#include <vector>

std::vector<int> hotness(const std::vector<std::vector<int>>& posts, int hours) {
    // [出た時刻, 初めの票, 1 時間ごとに増える票(だんだん減る)]
    std::vector<int> out;
    for (int t = 1; t <= hours; t++) {
        int best = 0;
        double top = -1.0;
        for (int i = 0; i < (int)posts.size(); i++) {
            int age = t - posts[i][0];
            double votes = 0.0;
            double score = 0.0;
            if (age > 0) {
                votes = posts[i][1] + posts[i][2] * 6 * (1 - std::exp(-age / 6.0));
                score = (votes - 1) / std::pow(age + 2, 1.8);
            }
            if (score > top) {
                top = score;
                best = i;
            }
        }
        out.push_back(best);
    }
    return out;
}
```

```rust
fn hotness(posts: &[Vec<i32>], hours: i32) -> Vec<i32> {
    // [出た時刻, 初めの票, 1 時間ごとに増える票(だんだん減る)]
    let mut out: Vec<i32> = vec![];
    for t in 1..=hours {
        let mut best: i32 = 0;
        let mut top: f64 = -1.0;
        for i in 0..posts.len() as i32 {
            let age = t - posts[i as usize][0];
            let mut votes: f64 = 0.0;
            let mut score: f64 = 0.0;
            if age > 0 {
                votes = posts[i as usize][1] as f64 + (posts[i as usize][2] * 6) as f64 * (1.0 - (-age as f64 / 6.0).exp());
                score = (votes - 1.0) / ((age + 2) as f64).powf(1.8);
            }
            if score > top {
                top = score;
                best = i;
            }
        }
        out.push(best);
    }
    out
}
```

```csharp
static List<int> Hotness(List<List<int>> posts, int hours)
{
    // [出た時刻, 初めの票, 1 時間ごとに増える票(だんだん減る)]
    var @out = new List<int>();
    for (int t = 1; t <= hours; t++)
    {
        int best = 0;
        double top = -1.0;
        for (int i = 0; i < posts.Count; i++)
        {
            int age = t - posts[i][0];
            double votes = 0.0;
            double score = 0.0;
            if (age > 0)
            {
                votes = posts[i][1] + posts[i][2] * 6 * (1 - Math.Exp(-age / 6.0));
                score = (votes - 1) / Math.Pow(age + 2, 1.8);
            }
            if (score > top)
            {
                top = score;
                best = i;
            }
        }
        @out.Add(best);
    }
    return @out;
}
```
