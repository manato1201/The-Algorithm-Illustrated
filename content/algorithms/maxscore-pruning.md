---
name: マックススコア(足りない文書を飛ばす)
category: 情報検索・ランキング
subcategory: スコアリング
complexity: 全部を計算するより大幅に少ない
summary: 語ごとの点数の上限を先に知っておき、残りを全部足しても上位に入れない文書は、途中で計算をやめる。
---

## 概要

検索では、上位 10 件だけが見たいのに、語を 1 つでも含む文書の全部に点を付けるのは無駄が多い。1995 年、タートルとフラッドは、語ごとの最大の点を使えば、結果を少しも変えずに多くの計算を省けることを示した。いまの検索の道具にも、この考えを進めた方法が入っている。

## 仕組み

1. 語を、点の上限の小さい順に並べる
2. 上限を足しても、いまの k 位に届かない語の集まりを決める
3. その語だけの文書は、見なくてよい
4. 残りの語を含む文書だけに点を付け、途中で届かなくなったらやめる

## 特性・トレードオフ

- **結果**: 上位 k 件は、全部計算したときと必ず同じ

## 実装例

`maxScore([[1,0,2,0,1,2,0,1],[0,3,0,2,3,0,1,0],[0,6,0,0,5,7,0,2]],2)` の結果は `[1,4]`(図と同じ入力)。

```python
def max_score(score: list[list[int]], k: int) -> list[int]:
    words = len(score)
    docs = len(score[0])
    top = [0] * words
    best: list[int] = []
    point: list[int] = []
    for w in range(words):
        for v in score[w]:
            top[w] = max(top[w], v)
    skipped = 0
    for d in range(docs):
        bar = -1 if len(best) < k else point[len(point) - 1]
        total = 0
        rest = 0
        alive = True
        for t in top:
            rest += t
        # 上限の大きい語から調べる
        for w in range(words - 1, -1, -1):
            if total + rest <= bar:
                alive = False
            if not alive:
                skipped += 1
                continue
            total += score[w][d]
            rest -= top[w]
        if alive and total > bar:
            best.append(d)
            point.append(total)
            i = len(best) - 1
            while i > 0 and point[i - 1] < point[i]:
                t = point[i]
                q = best[i]
                point[i] = point[i - 1]
                best[i] = best[i - 1]
                point[i - 1] = t
                best[i - 1] = q
                i -= 1
            if len(best) > k:
                best.pop()
                point.pop()
    return best
```

```typescript
function maxScore(score: number[][], k: number): number[] {
  const words = score.length;
  const docs = score[0].length;
  const top = Array<number>(words).fill(0);
  const best: number[] = [];
  const point: number[] = [];
  for (let w = 0; w < words; w++) {
    for (const v of score[w]) {
      top[w] = Math.max(top[w], v);
    }
  }
  let skipped = 0;
  for (let d = 0; d < docs; d++) {
    const bar = best.length < k ? -1 : point[point.length - 1];
    let total = 0;
    let rest = 0;
    let alive = true;
    for (const t of top) {
      rest += t;
    }
    // 上限の大きい語から調べる
    for (let w = words - 1; w >= 0; w--) {
      if (total + rest <= bar) {
        alive = false;
      }
      if (!alive) {
        skipped++;
        continue;
      }
      total += score[w][d];
      rest -= top[w];
    }
    if (alive && total > bar) {
      best.push(d);
      point.push(total);
      let i = best.length - 1;
      while (i > 0 && point[i - 1] < point[i]) {
        const t = point[i];
        const q = best[i];
        point[i] = point[i - 1];
        best[i] = best[i - 1];
        point[i - 1] = t;
        best[i - 1] = q;
        i--;
      }
      if (best.length > k) {
        best.pop()!;
        point.pop()!;
      }
    }
  }
  return best;
}
```

```cpp
#include <algorithm>
#include <vector>

std::vector<int> maxScore(const std::vector<std::vector<int>>& score, int k) {
    int words = (int)score.size();
    int docs = (int)score[0].size();
    std::vector<int> top(words, 0);
    std::vector<int> best;
    std::vector<int> point;
    for (int w = 0; w < words; w++) {
        for (int v : score[w]) {
            top[w] = std::max(top[w], v);
        }
    }
    int skipped = 0;
    for (int d = 0; d < docs; d++) {
        int bar = (int)best.size() < k ? -1 : point[(int)point.size() - 1];
        int total = 0;
        int rest = 0;
        bool alive = true;
        for (int t : top) {
            rest += t;
        }
        // 上限の大きい語から調べる
        for (int w = words - 1; w >= 0; w--) {
            if (total + rest <= bar) {
                alive = false;
            }
            if (!alive) {
                skipped++;
                continue;
            }
            total += score[w][d];
            rest -= top[w];
        }
        if (alive && total > bar) {
            best.push_back(d);
            point.push_back(total);
            int i = (int)best.size() - 1;
            while (i > 0 && point[i - 1] < point[i]) {
                int t = point[i];
                int q = best[i];
                point[i] = point[i - 1];
                best[i] = best[i - 1];
                point[i - 1] = t;
                best[i - 1] = q;
                i--;
            }
            if ((int)best.size() > k) {
                best.pop_back();
                point.pop_back();
            }
        }
    }
    return best;
}
```

```rust
fn max_score(score: &[Vec<i32>], k: i32) -> Vec<i32> {
    let words = score.len() as i32;
    let docs = score[0].len() as i32;
    let mut top = vec![0; words as usize];
    let mut best: Vec<i32> = vec![];
    let mut point: Vec<i32> = vec![];
    for w in 0..words {
        for &v in &score[w as usize] {
            top[w as usize] = top[w as usize].max(v);
        }
    }
    let mut skipped: i32 = 0;
    for d in 0..docs {
        let bar = if (best.len() as i32) < k { -1 } else { point[(point.len() as i32 - 1) as usize] };
        let mut total: i32 = 0;
        let mut rest: i32 = 0;
        let mut alive = true;
        for &t in &top {
            rest += t;
        }
        // 上限の大きい語から調べる
        for w in (0..=words - 1).rev() {
            if total + rest <= bar {
                alive = false;
            }
            if !alive {
                skipped += 1;
                continue;
            }
            total += score[w as usize][d as usize];
            rest -= top[w as usize];
        }
        if alive && total > bar {
            best.push(d);
            point.push(total);
            let mut i = best.len() as i32 - 1;
            while i > 0 && point[(i - 1) as usize] < point[i as usize] {
                let t = point[i as usize];
                let q = best[i as usize];
                point[i as usize] = point[(i - 1) as usize];
                best[i as usize] = best[(i - 1) as usize];
                point[(i - 1) as usize] = t;
                best[(i - 1) as usize] = q;
                i -= 1;
            }
            if best.len() as i32 > k {
                best.pop().unwrap();
                point.pop().unwrap();
            }
        }
    }
    best
}
```

```csharp
static List<int> MaxScore(List<List<int>> score, int k)
{
    int words = score.Count;
    int docs = score[0].Count;
    List<int> top = Enumerable.Repeat(0, words).ToList();
    var best = new List<int>();
    var point = new List<int>();
    for (int w = 0; w < words; w++)
    {
        foreach (int v in score[w])
        {
            top[w] = Math.Max(top[w], v);
        }
    }
    int skipped = 0;
    for (int d = 0; d < docs; d++)
    {
        int bar = best.Count < k ? -1 : point[point.Count - 1];
        int total = 0;
        int rest = 0;
        bool alive = true;
        foreach (int t in top)
        {
            rest += t;
        }
        // 上限の大きい語から調べる
        for (int w = words - 1; w >= 0; w--)
        {
            if (total + rest <= bar)
            {
                alive = false;
            }
            if (!alive)
            {
                skipped++;
                continue;
            }
            total += score[w][d];
            rest -= top[w];
        }
        if (alive && total > bar)
        {
            best.Add(d);
            point.Add(total);
            int i = best.Count - 1;
            while (i > 0 && point[i - 1] < point[i])
            {
                int t = point[i];
                int q = best[i];
                point[i] = point[i - 1];
                best[i] = best[i - 1];
                point[i - 1] = t;
                best[i - 1] = q;
                i--;
            }
            if (best.Count > k)
            {
                best.RemoveAt(best.Count - 1);
                point.RemoveAt(point.Count - 1);
            }
        }
    }
    return best;
}
```
