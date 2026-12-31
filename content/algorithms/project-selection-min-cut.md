---
name: プロジェクト選択(最小カット)
category: グラフ
subcategory: 最大流・マッチング
complexity: 最大流と同じ
summary: もうかる仕事と、そのために要る道具の費用。利益が最大になる選び方を最小カットで求める。
---

## 概要

「この仕事をするなら、あの設備が必要」という条件つきの選択は、組み合わせが指数的に増える。もうかる仕事を始点側、費用を終点側につなぎ、必要の関係を切れない辺にすると、最小カットが「あきらめる利益 + 払う費用」の最小になる。

## 仕組み

1. 始点 → 仕事(容量は利益)、道具 → 終点(容量は費用)
2. 仕事 → 必要な道具(容量は無限大)
3. 最大流を流す
4. 残りをたどって始点から行ける所を選ぶ。利益 = 利益の合計 − 最大流

## 特性・トレードオフ

- **なぜ正しいか**: 無限大の辺は切れないので、必要な道具を忘れることがない
- **別名**: 閉包問題、「燃やす埋める」
- **応用**: 露天掘りでどこまで掘るか、画像の前景と背景の分け方

## 実装例

`selectProjects(6,[[0,1,7],[0,2,5],[1,3,99],[1,4,99],[2,4,99],[3,5,4],[4,5,6]])` の結果は `2`(図と同じ入力)。

```python
def select_projects(n: int, edges: list[list[int]]) -> int:
    m = len(edges)
    left = [0] * (2 * m)
    t = n - 1
    profit = 0
    for i in range(m):
        left[i] = edges[i][2]
        if edges[i][0] == 0:
            profit += edges[i][2]
    while True:
        via = [-1] * n
        stack = [0]
        seen = [0] * n
        seen[0] = 1
        while len(stack) > 0:
            v = stack.pop()
            for i in range(2 * m):
                a = edges[i][0] if i < m else edges[i - m][1]
                b = edges[i][1] if i < m else edges[i - m][0]
                if a == v and seen[b] == 0 and left[i] > 0:
                    seen[b] = 1
                    via[b] = i
                    stack.append(b)
        if seen[t] == 0:
            return profit
        room = 10**9
        at = t
        path: list[int] = []
        while at != 0:
            e = via[at]
            room = min(room, left[e])
            path.append(e)
            at = edges[e][0] if e < m else edges[e - m][1]
        for e in path:
            left[e] -= room
            left[e + m if e < m else e - m] += room
        profit -= room
    return profit
```

```typescript
function selectProjects(n: number, edges: number[][]): number {
  const m = edges.length;
  const left = Array<number>(2 * m).fill(0);
  const t = n - 1;
  let profit = 0;
  for (let i = 0; i < m; i++) {
    left[i] = edges[i][2];
    if (edges[i][0] === 0) {
      profit += edges[i][2];
    }
  }
  while (true) {
    const via = Array<number>(n).fill(-1);
    const stack: number[] = [0];
    const seen = Array<number>(n).fill(0);
    seen[0] = 1;
    while (stack.length > 0) {
      const v = stack.pop()!;
      for (let i = 0; i < 2 * m; i++) {
        const a = i < m ? edges[i][0] : edges[i - m][1];
        const b = i < m ? edges[i][1] : edges[i - m][0];
        if (a === v && seen[b] === 0 && left[i] > 0) {
          seen[b] = 1;
          via[b] = i;
          stack.push(b);
        }
      }
    }
    if (seen[t] === 0) {
      return profit;
    }
    let room = 1e9;
    let at = t;
    const path: number[] = [];
    while (at !== 0) {
      const e = via[at];
      room = Math.min(room, left[e]);
      path.push(e);
      at = e < m ? edges[e][0] : edges[e - m][1];
    }
    for (const e of path) {
      left[e] -= room;
      left[e < m ? e + m : e - m] += room;
    }
    profit -= room;
  }
  return profit;
}
```

```cpp
#include <algorithm>
#include <vector>

int selectProjects(int n, const std::vector<std::vector<int>>& edges) {
    int m = (int)edges.size();
    std::vector<int> left(2 * m, 0);
    int t = n - 1;
    int profit = 0;
    for (int i = 0; i < m; i++) {
        left[i] = edges[i][2];
        if (edges[i][0] == 0) {
            profit += edges[i][2];
        }
    }
    while (true) {
        std::vector<int> via(n, -1);
        std::vector<int> stack = {0};
        std::vector<int> seen(n, 0);
        seen[0] = 1;
        while ((int)stack.size() > 0) {
            int v = stack.back();
            stack.pop_back();
            for (int i = 0; i < 2 * m; i++) {
                int a = i < m ? edges[i][0] : edges[i - m][1];
                int b = i < m ? edges[i][1] : edges[i - m][0];
                if (a == v && seen[b] == 0 && left[i] > 0) {
                    seen[b] = 1;
                    via[b] = i;
                    stack.push_back(b);
                }
            }
        }
        if (seen[t] == 0) {
            return profit;
        }
        int room = 1000000000;
        int at = t;
        std::vector<int> path;
        while (at != 0) {
            int e = via[at];
            room = std::min(room, left[e]);
            path.push_back(e);
            at = e < m ? edges[e][0] : edges[e - m][1];
        }
        for (int e : path) {
            left[e] -= room;
            left[e < m ? e + m : e - m] += room;
        }
        profit -= room;
    }
    return profit;
}
```

```rust
fn select_projects(n: i32, edges: &[Vec<i32>]) -> i32 {
    let m = edges.len() as i32;
    let mut left = vec![0; (2 * m) as usize];
    let t = n - 1;
    let mut profit: i32 = 0;
    for i in 0..m {
        left[i as usize] = edges[i as usize][2];
        if edges[i as usize][0] == 0 {
            profit += edges[i as usize][2];
        }
    }
    loop {
        let mut via = vec![-1; n as usize];
        let mut stack = vec![0];
        let mut seen = vec![0; n as usize];
        seen[0] = 1;
        while stack.len() as i32 > 0 {
            let v = stack.pop().unwrap();
            for i in 0..2 * m {
                let a = if i < m { edges[i as usize][0] } else { edges[(i - m) as usize][1] };
                let b = if i < m { edges[i as usize][1] } else { edges[(i - m) as usize][0] };
                if a == v && seen[b as usize] == 0 && left[i as usize] > 0 {
                    seen[b as usize] = 1;
                    via[b as usize] = i;
                    stack.push(b);
                }
            }
        }
        if seen[t as usize] == 0 {
            return profit;
        }
        let mut room = 1_000_000_000;
        let mut at = t;
        let mut path: Vec<i32> = vec![];
        while at != 0 {
            let e = via[at as usize];
            room = room.min(left[e as usize]);
            path.push(e);
            at = if e < m { edges[e as usize][0] } else { edges[(e - m) as usize][1] };
        }
        for &e in &path {
            left[e as usize] -= room;
            left[(if e < m { e + m } else { e - m }) as usize] += room;
        }
        profit -= room;
    }
    profit
}
```

```csharp
static int SelectProjects(int n, List<List<int>> edges)
{
    int m = edges.Count;
    List<int> left = Enumerable.Repeat(0, 2 * m).ToList();
    int t = n - 1;
    int profit = 0;
    for (int i = 0; i < m; i++)
    {
        left[i] = edges[i][2];
        if (edges[i][0] == 0)
        {
            profit += edges[i][2];
        }
    }
    while (true)
    {
        List<int> via = Enumerable.Repeat(-1, n).ToList();
        var stack = new List<int> { 0 };
        List<int> seen = Enumerable.Repeat(0, n).ToList();
        seen[0] = 1;
        while (stack.Count > 0)
        {
            int v = stack[^1];
            stack.RemoveAt(stack.Count - 1);
            for (int i = 0; i < 2 * m; i++)
            {
                int a = i < m ? edges[i][0] : edges[i - m][1];
                int b = i < m ? edges[i][1] : edges[i - m][0];
                if (a == v && seen[b] == 0 && left[i] > 0)
                {
                    seen[b] = 1;
                    via[b] = i;
                    stack.Add(b);
                }
            }
        }
        if (seen[t] == 0)
        {
            return profit;
        }
        int room = 1_000_000_000;
        int at = t;
        var path = new List<int>();
        while (at != 0)
        {
            int e = via[at];
            room = Math.Min(room, left[e]);
            path.Add(e);
            at = e < m ? edges[e][0] : edges[e - m][1];
        }
        foreach (int e in path)
        {
            left[e] -= room;
            left[e < m ? e + m : e - m] += room;
        }
        profit -= room;
    }
    return profit;
}
```
