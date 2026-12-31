---
name: 下限つきの流れ
category: グラフ
subcategory: 最大流・マッチング
complexity: 最大流を 1 回
summary: 「少なくともこれだけは流す」という約束のある網を、余りと足りない分を埋める普通の最大流に直して、できるかを調べる。
---

## 概要

「どの係も最低 2 人は置く」のように、上限だけでなく下限もある割り当ては多い。下限の分は先に流したことにしてしまい、点ごとの入りと出の食い違いを、新しい入り口と出口で埋める。全部埋まれば約束を守る流れがあり、埋まらなければ無いと分かる。

## 仕組み

1. それぞれの辺に、下限の分を先に流しておく
2. 点ごとに、入りすぎた分・足りない分を計算する
3. 余った点へは新しい入り口から、足りない点からは新しい出口へつなぐ
4. 残りの太さで最大流を流し、全部埋まれば成功

## 特性・トレードオフ

- **答え**: 下限 + 後から流した分
- **もとの入り口と出口があるとき**: 出口から入り口へ、無限の太さの辺を足す

## 実装例

`lowerBoundFlow(5,[[0,1,3,5],[0,2,1,4],[1,2,0,3],[1,3,1,4],[2,4,4,7],[3,4,0,5],[4,0,2,12],[3,2,0,2]])` の結果は `[3,1,2,1,4,0,4,1]`(図と同じ入力)。

```python
def lower_bound_flow(n: int, edges: list[list[int]]) -> list[int]:
    s = n
    t = n + 1
    cap = [[0] * (n + 2) for _ in range(n + 2)]
    extra = [0] * n
    out: list[int] = []
    for a, b, lo, hi in edges:
        cap[a][b] += hi - lo
        extra[b] += lo
        extra[a] -= lo
    first = [row[:] for row in cap]
    need = 0
    for v in range(n):
        if extra[v] > 0:
            cap[s][v] = extra[v]
            need += extra[v]
        else:
            cap[v][t] = -extra[v]
    while True:
        from_ = [-1] * (n + 2)
        queue = [s]
        from_[s] = s
        while len(queue) > 0:
            v = queue.pop(0)
            for w in range(n + 2):
                if from_[w] < 0 and cap[v][w] > 0:
                    from_[w] = v
                    queue.append(w)
        if from_[t] < 0:
            break
        push = 10**9
        v = t
        while v != s:
            push = min(push, cap[from_[v]][v])
            v = from_[v]
        v = t
        while v != s:
            cap[from_[v]][v] -= push
            cap[v][from_[v]] += push
            v = from_[v]
        need -= push
    if need > 0:
        return out
    for e in edges:
        out.append(e[2] + max(0, first[e[0]][e[1]] - cap[e[0]][e[1]]))
    return out
```

```typescript
function lowerBoundFlow(n: number, edges: number[][]): number[] {
  const s = n;
  const t = n + 1;
  const cap = Array.from({ length: n + 2 }, () => Array<number>(n + 2).fill(0));
  const extra = Array<number>(n).fill(0);
  const out: number[] = [];
  for (const [a, b, lo, hi] of edges) {
    cap[a][b] += hi - lo;
    extra[b] += lo;
    extra[a] -= lo;
  }
  const first = cap.map((row) => [...row]);
  let need = 0;
  for (let v = 0; v < n; v++) {
    if (extra[v] > 0) {
      cap[s][v] = extra[v];
      need += extra[v];
    } else {
      cap[v][t] = -extra[v];
    }
  }
  while (true) {
    const from = Array<number>(n + 2).fill(-1);
    const queue = [s];
    from[s] = s;
    while (queue.length > 0) {
      const v = queue.shift()!;
      for (let w = 0; w < n + 2; w++) {
        if (from[w] < 0 && cap[v][w] > 0) {
          from[w] = v;
          queue.push(w);
        }
      }
    }
    if (from[t] < 0) {
      break;
    }
    let push = 1e9;
    let v = t;
    while (v !== s) {
      push = Math.min(push, cap[from[v]][v]);
      v = from[v];
    }
    v = t;
    while (v !== s) {
      cap[from[v]][v] -= push;
      cap[v][from[v]] += push;
      v = from[v];
    }
    need -= push;
  }
  if (need > 0) {
    return out;
  }
  for (const e of edges) {
    out.push(e[2] + Math.max(0, first[e[0]][e[1]] - cap[e[0]][e[1]]));
  }
  return out;
}
```

```cpp
#include <algorithm>
#include <vector>

std::vector<int> lowerBoundFlow(int n, const std::vector<std::vector<int>>& edges) {
    int s = n;
    int t = n + 1;
    std::vector<std::vector<int>> cap(n + 2, std::vector<int>(n + 2, 0));
    std::vector<int> extra(n, 0);
    std::vector<int> out;
    for (const auto& item : edges) {
        int a = item[0], b = item[1], lo = item[2], hi = item[3];
        cap[a][b] += hi - lo;
        extra[b] += lo;
        extra[a] -= lo;
    }
    std::vector<std::vector<int>> first = cap;
    int need = 0;
    for (int v = 0; v < n; v++) {
        if (extra[v] > 0) {
            cap[s][v] = extra[v];
            need += extra[v];
        } else {
            cap[v][t] = -extra[v];
        }
    }
    while (true) {
        std::vector<int> from(n + 2, -1);
        std::vector<int> queue = {s};
        from[s] = s;
        while ((int)queue.size() > 0) {
            int v = queue.front();
            queue.erase(queue.begin());
            for (int w = 0; w < n + 2; w++) {
                if (from[w] < 0 && cap[v][w] > 0) {
                    from[w] = v;
                    queue.push_back(w);
                }
            }
        }
        if (from[t] < 0) {
            break;
        }
        int push = 1000000000;
        int v = t;
        while (v != s) {
            push = std::min(push, cap[from[v]][v]);
            v = from[v];
        }
        v = t;
        while (v != s) {
            cap[from[v]][v] -= push;
            cap[v][from[v]] += push;
            v = from[v];
        }
        need -= push;
    }
    if (need > 0) {
        return out;
    }
    for (const std::vector<int>& e : edges) {
        out.push_back(e[2] + std::max(0, first[e[0]][e[1]] - cap[e[0]][e[1]]));
    }
    return out;
}
```

```rust
fn lower_bound_flow(n: i32, edges: &[Vec<i32>]) -> Vec<i32> {
    let s = n;
    let t = n + 1;
    let mut cap = vec![vec![0; (n + 2) as usize]; (n + 2) as usize];
    let mut extra = vec![0; n as usize];
    let mut out: Vec<i32> = vec![];
    for item in edges {
        let (a, b, lo, hi) = (item[0], item[1], item[2], item[3]);
        cap[a as usize][b as usize] += hi - lo;
        extra[b as usize] += lo;
        extra[a as usize] -= lo;
    }
    let first = cap.clone();
    let mut need: i32 = 0;
    for v in 0..n {
        if extra[v as usize] > 0 {
            cap[s as usize][v as usize] = extra[v as usize];
            need += extra[v as usize];
        } else {
            cap[v as usize][t as usize] = -extra[v as usize];
        }
    }
    loop {
        let mut from = vec![-1; (n + 2) as usize];
        let mut queue = vec![s];
        from[s as usize] = s;
        while queue.len() as i32 > 0 {
            let mut v = queue.remove(0);
            for w in 0..n + 2 {
                if from[w as usize] < 0 && cap[v as usize][w as usize] > 0 {
                    from[w as usize] = v;
                    queue.push(w);
                }
            }
        }
        if from[t as usize] < 0 {
            break;
        }
        let mut push = 1_000_000_000;
        let mut v = t;
        while v != s {
            push = push.min(cap[from[v as usize] as usize][v as usize]);
            v = from[v as usize];
        }
        v = t;
        while v != s {
            cap[from[v as usize] as usize][v as usize] -= push;
            cap[v as usize][from[v as usize] as usize] += push;
            v = from[v as usize];
        }
        need -= push;
    }
    if need > 0 {
        return out;
    }
    for e in edges {
        out.push(e[2] + 0_i32.max(first[e[0] as usize][e[1] as usize] - cap[e[0] as usize][e[1] as usize]));
    }
    out
}
```

```csharp
static List<int> LowerBoundFlow(int n, List<List<int>> edges)
{
    int s = n;
    int t = n + 1;
    List<List<int>> cap = Enumerable.Range(0, n + 2).Select(_ => Enumerable.Repeat(0, n + 2).ToList()).ToList();
    List<int> extra = Enumerable.Repeat(0, n).ToList();
    var @out = new List<int>();
    foreach (var item in edges)
    {
        int a = item[0], b = item[1], lo = item[2], hi = item[3];
        cap[a][b] += hi - lo;
        extra[b] += lo;
        extra[a] -= lo;
    }
    List<List<int>> first = cap.Select(row => new List<int>(row)).ToList();
    int need = 0;
    for (int v = 0; v < n; v++)
    {
        if (extra[v] > 0)
        {
            cap[s][v] = extra[v];
            need += extra[v];
        }
        else
        {
            cap[v][t] = -extra[v];
        }
    }
    while (true)
    {
        List<int> from = Enumerable.Repeat(-1, n + 2).ToList();
        var queue = new List<int> { s };
        from[s] = s;
        while (queue.Count > 0)
        {
            int v2 = queue[0];
            queue.RemoveAt(0);
            for (int w = 0; w < n + 2; w++)
            {
                if (from[w] < 0 && cap[v2][w] > 0)
                {
                    from[w] = v2;
                    queue.Add(w);
                }
            }
        }
        if (from[t] < 0)
        {
            break;
        }
        int push = 1_000_000_000;
        int v = t;
        while (v != s)
        {
            push = Math.Min(push, cap[from[v]][v]);
            v = from[v];
        }
        v = t;
        while (v != s)
        {
            cap[from[v]][v] -= push;
            cap[v][from[v]] += push;
            v = from[v];
        }
        need -= push;
    }
    if (need > 0)
    {
        return @out;
    }
    foreach (List<int> e in edges)
    {
        @out.Add(e[2] + Math.Max(0, first[e[0]][e[1]] - cap[e[0]][e[1]]));
    }
    return @out;
}
```
