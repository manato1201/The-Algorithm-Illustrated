---
name: NEH 法
category: スケジューリング
subcategory: タスク・ジョブスケジューリング
complexity: O(n³ × 機械の数)
summary: 時間のかかる仕事から順に、いちばんよい場所へ差しこんでいき、何段もの流れ作業の順番を決める。
---

## 概要

機械が 2 台ならジョンソンの規則で最適が求まるが、3 台以上では急に難しくなる。1983 年、ナワズ・エンスコア・ハムは「合計の長い仕事ほど先に場所を決める」差しこみの方法を示した。40 年たった今も、短い計算でこれに勝つ簡単な方法はほとんどない。

## 仕組み

1. 仕事を、全部の機械での合計が長い順に並べる
2. いまの並びのすべてのすき間に、次の仕事を差しこんで試す
3. 終わりが最も早くなる場所に決め、次の仕事へ進む

## 特性・トレードオフ

- **計算量**: O(n³ × 機械の数)。計算を使い回すと O(n² × 機械の数)
- **使いどころ**: もっと時間をかける方法の、よい出発点

## 実装例

`neh([[5,9,8],[9,3,10],[9,4,5],[4,8,8]])` の結果は `[3,1,0,2]`(図と同じ入力)。

```python
def finish(job: list[list[int]], order: list[int]) -> int:
    m = len(job[0])
    end = [0] * m
    for i in order:
        end[0] += job[i][0]
        for k in range(1, m):
            end[k] = max(end[k], end[k - 1]) + job[i][k]
    return end[m - 1]


def neh(job: list[list[int]]) -> list[int]:
    n = len(job)
    rank = list(range(n))
    rank.sort(key=lambda i: -sum(job[i]))
    order: list[int] = []
    for i in rank:
        best: list[int] = []
        low = 10**9
        for k in range(len(order) + 1):
            a: list[int] = []
            for q in range(k):
                a.append(order[q])
            a.append(i)
            for q in range(k, len(order)):
                a.append(order[q])
            v = finish(job, a)
            if v < low:
                low = v
                best = a
        order = best
    return order
```

```typescript
function finish(job: number[][], order: number[]): number {
  const m = job[0].length;
  const end = Array<number>(m).fill(0);
  for (const i of order) {
    end[0] += job[i][0];
    for (let k = 1; k < m; k++) {
      end[k] = Math.max(end[k], end[k - 1]) + job[i][k];
    }
  }
  return end[m - 1];
}

function neh(job: number[][]): number[] {
  const n = job.length;
  const rank = Array.from({ length: n }, (_, i) => i);
  rank.sort((x, y) => -job[x].reduce((s, x) => s + x, 0) - -job[y].reduce((s, x) => s + x, 0));
  let order: number[] = [];
  for (const i of rank) {
    let best: number[] = [];
    let low = 1e9;
    for (let k = 0; k <= order.length; k++) {
      const a: number[] = [];
      for (let q = 0; q < k; q++) {
        a.push(order[q]);
      }
      a.push(i);
      for (let q = k; q < order.length; q++) {
        a.push(order[q]);
      }
      const v = finish(job, a);
      if (v < low) {
        low = v;
        best = a;
      }
    }
    order = best;
  }
  return order;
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

int finish(const std::vector<std::vector<int>>& job, const std::vector<int>& order) {
    int m = (int)job[0].size();
    std::vector<int> end(m, 0);
    for (int i : order) {
        end[0] += job[i][0];
        for (int k = 1; k < m; k++) {
            end[k] = std::max(end[k], end[k - 1]) + job[i][k];
        }
    }
    return end[m - 1];
}

std::vector<int> neh(const std::vector<std::vector<int>>& job) {
    int n = (int)job.size();
    std::vector<int> rank = range(n);
    std::stable_sort(rank.begin(), rank.end(), [&](const auto& x, const auto& y) { return -std::accumulate(job[x].begin(), job[x].end(), 0) < -std::accumulate(job[y].begin(), job[y].end(), 0); });
    std::vector<int> order;
    for (int i : rank) {
        std::vector<int> best;
        int low = 1000000000;
        for (int k = 0; k <= (int)order.size(); k++) {
            std::vector<int> a;
            for (int q = 0; q < k; q++) {
                a.push_back(order[q]);
            }
            a.push_back(i);
            for (int q = k; q < (int)order.size(); q++) {
                a.push_back(order[q]);
            }
            int v = finish(job, a);
            if (v < low) {
                low = v;
                best = a;
            }
        }
        order = best;
    }
    return order;
}
```

```rust
fn finish(job: &[Vec<i32>], order: &[i32]) -> i32 {
    let m = job[0].len() as i32;
    let mut end = vec![0; m as usize];
    for &i in order {
        end[0] += job[i as usize][0];
        for k in 1..m {
            end[k as usize] = end[k as usize].max(end[(k - 1) as usize]) + job[i as usize][k as usize];
        }
    }
    end[(m - 1) as usize]
}

fn neh(job: &[Vec<i32>]) -> Vec<i32> {
    let n = job.len() as i32;
    let mut rank = (0..n).collect::<Vec<i32>>();
    rank.sort_by_key(|&i| -job[i as usize].iter().sum::<i32>());
    let mut order: Vec<i32> = vec![];
    for &i in &rank {
        let mut best: Vec<i32> = vec![];
        let mut low = 1_000_000_000;
        for k in 0..=order.len() as i32 {
            let mut a: Vec<i32> = vec![];
            for q in 0..k {
                a.push(order[q as usize]);
            }
            a.push(i);
            for q in k..order.len() as i32 {
                a.push(order[q as usize]);
            }
            let v = finish(job, &a);
            if v < low {
                low = v;
                best = a.clone();
            }
        }
        order = best.clone();
    }
    order
}
```

```csharp
static int Finish(List<List<int>> job, List<int> order)
{
    int m = job[0].Count;
    List<int> end = Enumerable.Repeat(0, m).ToList();
    foreach (int i in order)
    {
        end[0] += job[i][0];
        for (int k = 1; k < m; k++)
        {
            end[k] = Math.Max(end[k], end[k - 1]) + job[i][k];
        }
    }
    return end[m - 1];
}

static List<int> Neh(List<List<int>> job)
{
    int n = job.Count;
    List<int> rank = Enumerable.Range(0, n).ToList();
    rank = rank.OrderBy(i => -job[i].Sum()).ToList();
    var order = new List<int>();
    foreach (int i in rank)
    {
        var best = new List<int>();
        int low = 1_000_000_000;
        for (int k = 0; k <= order.Count; k++)
        {
            var a = new List<int>();
            for (int q = 0; q < k; q++)
            {
                a.Add(order[q]);
            }
            a.Add(i);
            for (int q = k; q < order.Count; q++)
            {
                a.Add(order[q]);
            }
            int v = Finish(job, a);
            if (v < low)
            {
                low = v;
                best = a;
            }
        }
        order = best;
    }
    return order;
}
```
