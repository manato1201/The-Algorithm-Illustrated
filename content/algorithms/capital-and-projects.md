---
name: 元手を増やしながら仕事を選ぶ
category: 貪欲法
subcategory: 基本貪欲法
complexity: O(n log n)
summary: いまの元手で始められる仕事を山に入れ、もうけのいちばん大きい物から k 個こなして、元手をできるだけ増やす。
---

## 概要

仕事を始めるには元手が要り、終えるともうけが元手に加わる。手の届く仕事の中で、もうけが最も大きい物を選べば、次に手の届く仕事が必ずいちばん多くなる。だから先のことを考えなくても最良になる。2 つの山を使い分ける、応用の広い形。

## 仕組み

1. 必要な元手の小さい順に並べる
2. いまの元手で始められる物を、もうけの山に移す
3. 山のいちばん大きい物をこなし、元手に足す
4. k 回くり返す

## 特性・トレードオフ

- **条件**: 始めるときの元手は、減らずに戻ってくる

## 実装例

`maxCapital(3,1,[[0,1],[1,2],[2,5],[3,4],[6,9],[8,12],[4,3]])` の結果は `20`(図と同じ入力)。

```python
def max_capital(k: int, first: int, jobs: list[list[int]]) -> int:
    order = list(range(len(jobs)))
    pool: list[int] = []
    order.sort(key=lambda i: jobs[i][0])
    w = first
    at = 0
    for t in range(k):
        while at < len(order) and jobs[order[at]][0] <= w:
            pool.append(order[at])
            at += 1
        if len(pool) == 0:
            break
        top = 0
        for q in range(1, len(pool)):
            if jobs[pool[q]][1] > jobs[pool[top]][1]:
                top = q
        j = pool[top]
        pool.pop(top)
        w += jobs[j][1]
    return w
```

```typescript
function maxCapital(k: number, first: number, jobs: number[][]): number {
  const order = Array.from({ length: jobs.length }, (_, i) => i);
  const pool: number[] = [];
  order.sort((x, y) => jobs[x][0] - jobs[y][0]);
  let w = first;
  let at = 0;
  for (let t = 0; t < k; t++) {
    while (at < order.length && jobs[order[at]][0] <= w) {
      pool.push(order[at]);
      at++;
    }
    if (pool.length === 0) {
      break;
    }
    let top = 0;
    for (let q = 1; q < pool.length; q++) {
      if (jobs[pool[q]][1] > jobs[pool[top]][1]) {
        top = q;
      }
    }
    const j = pool[top];
    pool.splice(top, 1);
    w += jobs[j][1];
  }
  return w;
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

int maxCapital(int k, int first, const std::vector<std::vector<int>>& jobs) {
    std::vector<int> order = range((int)jobs.size());
    std::vector<int> pool;
    std::stable_sort(order.begin(), order.end(), [&](const auto& x, const auto& y) { return jobs[x][0] < jobs[y][0]; });
    int w = first;
    int at = 0;
    for (int t = 0; t < k; t++) {
        while (at < (int)order.size() && jobs[order[at]][0] <= w) {
            pool.push_back(order[at]);
            at++;
        }
        if ((int)pool.size() == 0) {
            break;
        }
        int top = 0;
        for (int q = 1; q < (int)pool.size(); q++) {
            if (jobs[pool[q]][1] > jobs[pool[top]][1]) {
                top = q;
            }
        }
        int j = pool[top];
        pool.erase(pool.begin() + top);
        w += jobs[j][1];
    }
    return w;
}
```

```rust
fn max_capital(k: i32, first: i32, jobs: &[Vec<i32>]) -> i32 {
    let mut order = (0..jobs.len() as i32).collect::<Vec<i32>>();
    let mut pool: Vec<i32> = vec![];
    order.sort_by_key(|&i| jobs[i as usize][0]);
    let mut w = first;
    let mut at: i32 = 0;
    for t in 0..k {
        while at < order.len() as i32 && jobs[order[at as usize] as usize][0] <= w {
            pool.push(order[at as usize]);
            at += 1;
        }
        if pool.len() as i32 == 0 {
            break;
        }
        let mut top: i32 = 0;
        for q in 1..pool.len() as i32 {
            if jobs[pool[q as usize] as usize][1] > jobs[pool[top as usize] as usize][1] {
                top = q;
            }
        }
        let j = pool[top as usize];
        pool.remove(top as usize);
        w += jobs[j as usize][1];
    }
    w
}
```

```csharp
static int MaxCapital(int k, int first, List<List<int>> jobs)
{
    List<int> order = Enumerable.Range(0, jobs.Count).ToList();
    var pool = new List<int>();
    order = order.OrderBy(i => jobs[i][0]).ToList();
    int w = first;
    int at = 0;
    for (int t = 0; t < k; t++)
    {
        while (at < order.Count && jobs[order[at]][0] <= w)
        {
            pool.Add(order[at]);
            at++;
        }
        if (pool.Count == 0)
        {
            break;
        }
        int top = 0;
        for (int q = 1; q < pool.Count; q++)
        {
            if (jobs[pool[q]][1] > jobs[pool[top]][1])
            {
                top = q;
            }
        }
        int j = pool[top];
        pool.RemoveAt((int)(top));
        w += jobs[j][1];
    }
    return w;
}
```
