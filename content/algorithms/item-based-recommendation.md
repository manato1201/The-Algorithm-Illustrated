---
name: 商品どうしの似方でおすすめ
category: 情報検索・ランキング
subcategory: スコアリング
complexity: 表作りに O(商品² × 人)
summary: 「この品を買った人は、これも買っています」を、商品の組ごとの似方をあらかじめ計算しておいて、すぐに出す。
---

## 概要

似た人を探す方法は、人が増えるほど遅く、好みもすぐ変わる。商品の数は人よりずっと少なく、商品どうしの関係は長持ちする。2003 年にアマゾンの技術者たちが発表したこの考えは、似方の表を夜のうちに作り、昼は引くだけにして、大きな店でも間に合わせた。

## 仕組み

1. 商品の組ごとに、両方を買った人の数を数える
2. それぞれの人気で割って、似方にする
3. 買った品と似ている品の、似方を足す
4. まだ買っていない品を、大きい順に出す

## 特性・トレードオフ

- **割る理由**: だれもが買う品が、何とでも似てしまうのを防ぐ
- **弱点**: 出たばかりの品は、だれも買っていないので出てこない

## 実装例

`recommend([[1,1,0,0,1],[1,1,1,0,0],[0,1,1,0,0],[0,0,1,1,0],[1,1,0,0,0],[0,0,0,1,1]],[0])` の結果は `1`(図と同じ入力)。

```python
import math

def recommend(buy: list[list[int]], mine: list[int]) -> int:
    n = len(buy[0])
    like = [[0.0] * n for _ in range(n)]
    many = [0] * n
    for r in buy:
        for i in range(n):
            many[i] += r[i]
    for i in range(n):
        for j in range(i + 1, n):
            both = 0
            for r in buy:
                both += r[i] * r[j]
            like[i][j] = both / math.sqrt(many[i] * many[j])
            like[j][i] = like[i][j]
    score = [0.0] * n
    best = -1
    for j in range(n):
        if j in mine:
            continue
        for i in mine:
            score[j] += like[i][j]
        if best < 0 or score[j] > score[best]:
            best = j
    return best
```

```typescript
function recommend(buy: number[][], mine: number[]): number {
  const n = buy[0].length;
  const like = Array.from({ length: n }, () => Array<number>(n).fill(0.0));
  const many = Array<number>(n).fill(0);
  for (const r of buy) {
    for (let i = 0; i < n; i++) {
      many[i] += r[i];
    }
  }
  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      let both = 0;
      for (const r of buy) {
        both += r[i] * r[j];
      }
      like[i][j] = both / Math.sqrt(many[i] * many[j]);
      like[j][i] = like[i][j];
    }
  }
  const score = Array<number>(n).fill(0.0);
  let best = -1;
  for (let j = 0; j < n; j++) {
    if (mine.includes(j)) {
      continue;
    }
    for (const i of mine) {
      score[j] += like[i][j];
    }
    if (best < 0 || score[j] > score[best]) {
      best = j;
    }
  }
  return best;
}
```

```cpp
#include <algorithm>
#include <cmath>
#include <vector>

int recommend(const std::vector<std::vector<int>>& buy, const std::vector<int>& mine) {
    int n = (int)buy[0].size();
    std::vector<std::vector<double>> like(n, std::vector<double>(n, 0.0));
    std::vector<int> many(n, 0);
    for (const std::vector<int>& r : buy) {
        for (int i = 0; i < n; i++) {
            many[i] += r[i];
        }
    }
    for (int i = 0; i < n; i++) {
        for (int j = i + 1; j < n; j++) {
            int both = 0;
            for (const std::vector<int>& r : buy) {
                both += r[i] * r[j];
            }
            like[i][j] = both / std::sqrt(many[i] * many[j]);
            like[j][i] = like[i][j];
        }
    }
    std::vector<double> score(n, 0.0);
    int best = -1;
    for (int j = 0; j < n; j++) {
        if (std::find(mine.begin(), mine.end(), j) != mine.end()) {
            continue;
        }
        for (int i : mine) {
            score[j] += like[i][j];
        }
        if (best < 0 || score[j] > score[best]) {
            best = j;
        }
    }
    return best;
}
```

```rust
fn recommend(buy: &[Vec<i32>], mine: &[i32]) -> i32 {
    let n = buy[0].len() as i32;
    let mut like = vec![vec![0.0_f64; n as usize]; n as usize];
    let mut many = vec![0; n as usize];
    for r in buy {
        for i in 0..n {
            many[i as usize] += r[i as usize];
        }
    }
    for i in 0..n {
        for j in i + 1..n {
            let mut both: i32 = 0;
            for r in buy {
                both += r[i as usize] * r[j as usize];
            }
            like[i as usize][j as usize] = both as f64 / ((many[i as usize] * many[j as usize]) as f64).sqrt();
            like[j as usize][i as usize] = like[i as usize][j as usize];
        }
    }
    let mut score = vec![0.0_f64; n as usize];
    let mut best: i32 = -1;
    for j in 0..n {
        if mine.contains(&j) {
            continue;
        }
        for &i in mine {
            score[j as usize] += like[i as usize][j as usize];
        }
        if best < 0 || score[j as usize] > score[best as usize] {
            best = j;
        }
    }
    best
}
```

```csharp
static int Recommend(List<List<int>> buy, List<int> mine)
{
    int n = buy[0].Count;
    List<List<double>> like = Enumerable.Range(0, n).Select(_ => Enumerable.Repeat(0.0, n).ToList()).ToList();
    List<int> many = Enumerable.Repeat(0, n).ToList();
    foreach (List<int> r in buy)
    {
        for (int i = 0; i < n; i++)
        {
            many[i] += r[i];
        }
    }
    for (int i = 0; i < n; i++)
    {
        for (int j = i + 1; j < n; j++)
        {
            int both = 0;
            foreach (List<int> r in buy)
            {
                both += r[i] * r[j];
            }
            like[i][j] = both / Math.Sqrt(many[i] * many[j]);
            like[j][i] = like[i][j];
        }
    }
    List<double> score = Enumerable.Repeat(0.0, n).ToList();
    int best = -1;
    for (int j = 0; j < n; j++)
    {
        if (mine.Contains(j))
        {
            continue;
        }
        foreach (int i in mine)
        {
            score[j] += like[i][j];
        }
        if (best < 0 || score[j] > score[best])
        {
            best = j;
        }
    }
    return best;
}
```
