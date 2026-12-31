---
name: エコーアルゴリズム(波と反響)
category: 分散システム
subcategory: 障害検出・選出
complexity: 知らせは辺の数の 2 倍
summary: 知らせを波のように全員へ広げ、反響のように集めて戻し、同時に連絡用の木を作る。
---

## 概要

だれがつながっているか分からない網の目で、全員に知らせて全員の答えを集めたい。1982 年、チャンが示した波の方法は、となりへ流し、全部のとなりから届いたら親へ返す、というだけで、行きと帰りの両方が済む。台数を数える、最大を求める、といった仕事に広く使える。

## 仕組み

1. 初めて届いた相手を親とし、残りのとなりへ流す
2. 全部のとなりから届いたら、親へ反響を返す
3. 反響に、部分木の合計を乗せる
4. 始めた台に全部そろえば終わり

## 特性・トレードオフ

- **知らせの数**: どの辺も、ちょうど 2 回使う
- **できる物**: 全員をつなぐ木

## 実装例

`echo(7,[[0,1],[0,2],[1,2],[1,3],[2,4],[3,4],[3,5],[4,6]])` の結果は `[7,16]`(図と同じ入力)。

```python
def echo(n: int, edges: list[list[int]]) -> list[int]:
    near = [[] for _ in range(n)]
    parent = [-1] * n
    got = [0] * n
    size = [1] * n
    for a, b in edges:
        near[a].append(b)
        near[b].append(a)
    queue: list[list[int]] = []
    sent = 0
    parent[0] = 0
    for w in near[0]:
        queue.append([0, w])
        sent += 1
    while len(queue) > 0:
        a, b = queue.pop(0)
        got[b] += 1
        first = parent[b] < 0
        if first:
            parent[b] = a
            for w in near[b]:
                if w == a:
                    continue
                queue.append([b, w])
                sent += 1
        elif parent[a] == b:
            size[b] += size[a]
        if got[b] == len(near[b]) and b != 0:
            queue.append([b, parent[b]])
            sent += 1
    return [size[0], sent]
```

```typescript
function echo(n: number, edges: number[][]): number[] {
  const near = Array.from({ length: n }, (): number[] => []);
  const parent = Array<number>(n).fill(-1);
  const got = Array<number>(n).fill(0);
  const size = Array<number>(n).fill(1);
  for (const [a, b] of edges) {
    near[a].push(b);
    near[b].push(a);
  }
  const queue: number[][] = [];
  let sent = 0;
  parent[0] = 0;
  for (const w of near[0]) {
    queue.push([0, w]);
    sent++;
  }
  while (queue.length > 0) {
    const [a, b] = queue.shift()!;
    got[b]++;
    const first = parent[b] < 0;
    if (first) {
      parent[b] = a;
      for (const w of near[b]) {
        if (w === a) {
          continue;
        }
        queue.push([b, w]);
        sent++;
      }
    } else if (parent[a] === b) {
      size[b] += size[a];
    }
    if (got[b] === near[b].length && b !== 0) {
      queue.push([b, parent[b]]);
      sent++;
    }
  }
  return [size[0], sent];
}
```

```cpp
#include <vector>

std::vector<int> echo(int n, const std::vector<std::vector<int>>& edges) {
    std::vector<std::vector<int>> near_(n);
    std::vector<int> parent(n, -1);
    std::vector<int> got(n, 0);
    std::vector<int> size(n, 1);
    for (const auto& item : edges) {
        int a = item[0], b = item[1];
        near_[a].push_back(b);
        near_[b].push_back(a);
    }
    std::vector<std::vector<int>> queue;
    int sent = 0;
    parent[0] = 0;
    for (int w : near_[0]) {
        queue.push_back(std::vector<int>{0, w});
        sent++;
    }
    while ((int)queue.size() > 0) {
        std::vector<int> item2 = queue.front();
        queue.erase(queue.begin());
        int a = item2[0], b = item2[1];
        got[b]++;
        bool first = parent[b] < 0;
        if (first) {
            parent[b] = a;
            for (int w : near_[b]) {
                if (w == a) {
                    continue;
                }
                queue.push_back(std::vector<int>{b, w});
                sent++;
            }
        } else if (parent[a] == b) {
            size[b] += size[a];
        }
        if (got[b] == (int)near_[b].size() && b != 0) {
            queue.push_back(std::vector<int>{b, parent[b]});
            sent++;
        }
    }
    return std::vector<int>{size[0], sent};
}
```

```rust
fn echo(n: i32, edges: &[Vec<i32>]) -> Vec<i32> {
    let mut near: Vec<Vec<i32>> = vec![Vec::new(); n as usize];
    let mut parent = vec![-1; n as usize];
    let mut got = vec![0; n as usize];
    let mut size = vec![1; n as usize];
    for item in edges {
        let (a, b) = (item[0], item[1]);
        near[a as usize].push(b);
        near[b as usize].push(a);
    }
    let mut queue: Vec<Vec<i32>> = vec![];
    let mut sent: i32 = 0;
    parent[0] = 0;
    for &w in &near[0] {
        queue.push(vec![0, w]);
        sent += 1;
    }
    while queue.len() as i32 > 0 {
        let item = queue.remove(0);
        let (a, b) = (item[0], item[1]);
        got[b as usize] += 1;
        let first = parent[b as usize] < 0;
        if first {
            parent[b as usize] = a;
            for &w in &near[b as usize] {
                if w == a {
                    continue;
                }
                queue.push(vec![b, w]);
                sent += 1;
            }
        } else if parent[a as usize] == b {
            size[b as usize] += size[a as usize];
        }
        if got[b as usize] == near[b as usize].len() as i32 && b != 0 {
            queue.push(vec![b, parent[b as usize]]);
            sent += 1;
        }
    }
    vec![size[0], sent]
}
```

```csharp
static List<int> Echo(int n, List<List<int>> edges)
{
    List<List<int>> near = Enumerable.Range(0, n).Select(_ => new List<int>()).ToList();
    List<int> parent = Enumerable.Repeat(-1, n).ToList();
    List<int> got = Enumerable.Repeat(0, n).ToList();
    List<int> size = Enumerable.Repeat(1, n).ToList();
    foreach (var item in edges)
    {
        int a = item[0], b = item[1];
        near[a].Add(b);
        near[b].Add(a);
    }
    var queue = new List<List<int>>();
    int sent = 0;
    parent[0] = 0;
    foreach (int w in near[0])
    {
        queue.Add(new List<int> { 0, w });
        sent++;
    }
    while (queue.Count > 0)
    {
        var item2 = queue[0];
        queue.RemoveAt(0);
        int a = item2[0], b = item2[1];
        got[b]++;
        bool first = parent[b] < 0;
        if (first)
        {
            parent[b] = a;
            foreach (int w in near[b])
            {
                if (w == a)
                {
                    continue;
                }
                queue.Add(new List<int> { b, w });
                sent++;
            }
        }
        else if (parent[a] == b)
        {
            size[b] += size[a];
        }
        if (got[b] == near[b].Count && b != 0)
        {
            queue.Add(new List<int> { b, parent[b] });
            sent++;
        }
    }
    return new List<int> { size[0], sent };
}
```
