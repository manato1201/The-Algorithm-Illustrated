---
name: ジョンソンの規則
category: スケジューリング
subcategory: タスク・ジョブスケジューリング
complexity: O(n log n)
summary: "2 つの機械を順に通る仕事を、最も早く全部終わるように並べる、短くて正しい規則。"
---

## 概要

1954 年、ジョンソンは印刷と製本のような 2 段の仕事の並べ方を調べた。「1 台目が短い仕事は前へ、2 台目が短い仕事は後ろへ」という簡単な規則で、必ず最短になることを示した。スケジューリングの理論の出発点とされる。3 台になると、急に難しい問題になる。

## 仕組み

1. 残った仕事の中で、いちばん短い時間を探す
2. 1 台目の時間なら前から、2 台目の時間なら後ろから詰める
3. 全部並べたら、その順に機械へ流す

## 特性・トレードオフ

- **計算量**: 並べ替えだけの O(n log n)
- **意味**: 1 台目を早く動かし、2 台目の空き時間を減らす

## 実装例

`johnson([[3,6],[5,2],[1,2],[6,6],[7,5]])` の結果は `24`(図と同じ入力)。

```python
def johnson(job: list[list[int]]) -> int:
    n = len(job)
    order = [-1] * n
    used = [False] * n
    head = 0
    tail = n - 1
    while head <= tail:
        best = -1
        low = 10**9
        for i in range(n):
            m = min(job[i][0], job[i][1])
            if not used[i] and m < low:
                low = m
                best = i
        used[best] = True
        front = job[best][0] <= job[best][1]
        if front:
            order[head] = best
            head += 1
        else:
            order[tail] = best
            tail -= 1
    a = 0
    b = 0
    for i in order:
        a += job[i][0]
        b = max(a, b) + job[i][1]
    return b
```

```typescript
function johnson(job: number[][]): number {
  const n = job.length;
  const order = Array<number>(n).fill(-1);
  const used = Array<boolean>(n).fill(false);
  let head = 0;
  let tail = n - 1;
  while (head <= tail) {
    let best = -1;
    let low = 1e9;
    for (let i = 0; i < n; i++) {
      const m = Math.min(job[i][0], job[i][1]);
      if (!used[i] && m < low) {
        low = m;
        best = i;
      }
    }
    used[best] = true;
    const front = job[best][0] <= job[best][1];
    if (front) {
      order[head] = best;
      head++;
    } else {
      order[tail] = best;
      tail--;
    }
  }
  let a = 0;
  let b = 0;
  for (const i of order) {
    a += job[i][0];
    b = Math.max(a, b) + job[i][1];
  }
  return b;
}
```

```cpp
#include <algorithm>
#include <vector>

int johnson(const std::vector<std::vector<int>>& job) {
    int n = (int)job.size();
    std::vector<int> order(n, -1);
    std::vector<bool> used(n, false);
    int head = 0;
    int tail = n - 1;
    while (head <= tail) {
        int best = -1;
        int low = 1000000000;
        for (int i = 0; i < n; i++) {
            int m = std::min(job[i][0], job[i][1]);
            if (!used[i] && m < low) {
                low = m;
                best = i;
            }
        }
        used[best] = true;
        bool front = job[best][0] <= job[best][1];
        if (front) {
            order[head] = best;
            head++;
        } else {
            order[tail] = best;
            tail--;
        }
    }
    int a = 0;
    int b = 0;
    for (int i : order) {
        a += job[i][0];
        b = std::max(a, b) + job[i][1];
    }
    return b;
}
```

```rust
fn johnson(job: &[Vec<i32>]) -> i32 {
    let n = job.len() as i32;
    let mut order = vec![-1; n as usize];
    let mut used = vec![false; n as usize];
    let mut head: i32 = 0;
    let mut tail = n - 1;
    while head <= tail {
        let mut best: i32 = -1;
        let mut low = 1_000_000_000;
        for i in 0..n {
            let m = job[i as usize][0].min(job[i as usize][1]);
            if !used[i as usize] && m < low {
                low = m;
                best = i;
            }
        }
        used[best as usize] = true;
        let front = job[best as usize][0] <= job[best as usize][1];
        if front {
            order[head as usize] = best;
            head += 1;
        } else {
            order[tail as usize] = best;
            tail -= 1;
        }
    }
    let mut a: i32 = 0;
    let mut b: i32 = 0;
    for &i in &order {
        a += job[i as usize][0];
        b = a.max(b) + job[i as usize][1];
    }
    b
}
```

```csharp
static int Johnson(List<List<int>> job)
{
    int n = job.Count;
    List<int> order = Enumerable.Repeat(-1, n).ToList();
    List<bool> used = Enumerable.Repeat(false, n).ToList();
    int head = 0;
    int tail = n - 1;
    while (head <= tail)
    {
        int best = -1;
        int low = 1_000_000_000;
        for (int i = 0; i < n; i++)
        {
            int m = Math.Min(job[i][0], job[i][1]);
            if (!used[i] && m < low)
            {
                low = m;
                best = i;
            }
        }
        used[best] = true;
        bool front = job[best][0] <= job[best][1];
        if (front)
        {
            order[head] = best;
            head++;
        }
        else
        {
            order[tail] = best;
            tail--;
        }
    }
    int a = 0;
    int b = 0;
    foreach (int i in order)
    {
        a += job[i][0];
        b = Math.Max(a, b) + job[i][1];
    }
    return b;
}
```
