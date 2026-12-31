---
name: 擬似適合性フィードバック
category: 情報検索・ランキング
subcategory: スコアリング
complexity: O(上位の文書の語数)
summary: 最初の検索の上位を「たぶん正しい」と決めつけ、そこによく出る語を検索語に足す。
---

## 概要

人は短い言葉で検索するので、別の言い方で書かれた文書を取りこぼす。利用者に正しい文書を選んでもらえばよいが、面倒でやってくれない。上位の数件は正しいことが多いので、勝手に使ってしまう。

## 仕組み

1. 1 回目の検索をする
2. 上位の文書で、全体に比べてよく出る語を選ぶ
3. それを検索語に足して、2 回目の検索をする

## 特性・トレードオフ

- **長所**: 利用者に何も頼まない
- **危険**: 上位が間違っていると、どんどん外れる(クエリドリフト)

## 実装例

`feedback([[1,1,0,0,1],[1,1,1,0,0],[0,1,1,0,0],[0,0,0,1,1],[0,0,1,0,0]],0,2)` の結果は `[2,2,1,0,0]`(図と同じ入力)。

```python
def feedback(docs: list[list[int]], query: int, top: int) -> list[int]:
    n = len(docs)
    m = len(docs[0])
    picked: list[int] = []
    i = 0
    while i < n and len(picked) < top:
        if docs[i][query] > 0:
            picked.append(i)
        i += 1
    word = -1
    best = 0.0
    for w in range(m):
        inside = 0
        all = 0
        for i in range(n):
            all += docs[i][w]
            if i in picked:
                inside += docs[i][w]
        lift = 0 if w == query else inside * inside / (all * top)
        if lift > best:
            best = lift
            word = w
    score: list[int] = []
    for i in range(n):
        score.append(docs[i][query] + docs[i][word])
    return score
```

```typescript
function feedback(docs: number[][], query: number, top: number): number[] {
  const n = docs.length;
  const m = docs[0].length;
  const picked: number[] = [];
  for (let i = 0; i < n && picked.length < top; i++) {
    if (docs[i][query] > 0) {
      picked.push(i);
    }
  }
  let word = -1;
  let best = 0.0;
  for (let w = 0; w < m; w++) {
    let inside = 0;
    let all = 0;
    for (let i = 0; i < n; i++) {
      all += docs[i][w];
      if (picked.includes(i)) {
        inside += docs[i][w];
      }
    }
    const lift = w === query ? 0 : inside * inside / (all * top);
    if (lift > best) {
      best = lift;
      word = w;
    }
  }
  const score: number[] = [];
  for (let i = 0; i < n; i++) {
    score.push(docs[i][query] + docs[i][word]);
  }
  return score;
}
```

```cpp
#include <algorithm>
#include <vector>

std::vector<int> feedback(const std::vector<std::vector<int>>& docs, int query, int top) {
    int n = (int)docs.size();
    int m = (int)docs[0].size();
    std::vector<int> picked;
    for (int i = 0; i < n && (int)picked.size() < top; i++) {
        if (docs[i][query] > 0) {
            picked.push_back(i);
        }
    }
    int word = -1;
    double best = 0.0;
    for (int w = 0; w < m; w++) {
        int inside = 0;
        int all = 0;
        for (int i = 0; i < n; i++) {
            all += docs[i][w];
            if (std::find(picked.begin(), picked.end(), i) != picked.end()) {
                inside += docs[i][w];
            }
        }
        double lift = w == query ? 0.0 : (double)(inside * inside) / (all * top);
        if (lift > best) {
            best = lift;
            word = w;
        }
    }
    std::vector<int> score;
    for (int i = 0; i < n; i++) {
        score.push_back(docs[i][query] + docs[i][word]);
    }
    return score;
}
```

```rust
fn feedback(docs: &[Vec<i32>], query: i32, top: i32) -> Vec<i32> {
    let n = docs.len() as i32;
    let m = docs[0].len() as i32;
    let mut picked: Vec<i32> = vec![];
    let mut i: i32 = 0;
    while i < n && (picked.len() as i32) < top {
        if docs[i as usize][query as usize] > 0 {
            picked.push(i);
        }
        i += 1;
    }
    let mut word: i32 = -1;
    let mut best: f64 = 0.0;
    for w in 0..m {
        let mut inside: i32 = 0;
        let mut all: i32 = 0;
        for i in 0..n {
            all += docs[i as usize][w as usize];
            if picked.contains(&i) {
                inside += docs[i as usize][w as usize];
            }
        }
        let lift = if w == query { 0.0 } else { (inside * inside) as f64 / (all * top) as f64 };
        if lift > best {
            best = lift;
            word = w;
        }
    }
    let mut score: Vec<i32> = vec![];
    for i in 0..n {
        score.push(docs[i as usize][query as usize] + docs[i as usize][word as usize]);
    }
    score
}
```

```csharp
static List<int> Feedback(List<List<int>> docs, int query, int top)
{
    int n = docs.Count;
    int m = docs[0].Count;
    var picked = new List<int>();
    for (int i = 0; i < n && picked.Count < top; i++)
    {
        if (docs[i][query] > 0)
        {
            picked.Add(i);
        }
    }
    int word = -1;
    double best = 0.0;
    for (int w = 0; w < m; w++)
    {
        int inside = 0;
        int all = 0;
        for (int i = 0; i < n; i++)
        {
            all += docs[i][w];
            if (picked.Contains(i))
            {
                inside += docs[i][w];
            }
        }
        double lift = w == query ? 0.0 : (double)(inside * inside) / (all * top);
        if (lift > best)
        {
            best = lift;
            word = w;
        }
    }
    var score = new List<int>();
    for (int i = 0; i < n; i++)
    {
        score.Add(docs[i][query] + docs[i][word]);
    }
    return score;
}
```
