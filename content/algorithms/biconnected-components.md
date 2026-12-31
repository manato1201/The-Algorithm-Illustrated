---
name: "2 重連結成分"
category: グラフ
subcategory: 連結性・順序
complexity: O(点 + 辺)
summary: どの 1 点が止まっても切れない、辺のまとまりに分ける。深さ優先探索で通った辺を積み、関節の所で取り出す。
---

## 概要

通信の網で「1 台が止まってもつながっている」部分はどこか。1973 年、ホップクロフトとタージャンは、深さ優先探索を 1 回するだけで、関節の点と、その間のまとまりを全部取り出せることを示した。まとまりを点とみなすと、全体は木の形になる。

## 仕組み

1. 深さ優先探索で、着いた順の番号を付ける
2. 通った辺を、順に積んでおく
3. low = 下からさかのぼれる、いちばん若い番号
4. 子の low が自分の番号以上なら、そこまでの辺を 1 つのまとまりとして取り出す

## 特性・トレードオフ

- **関節点**: 2 つ以上のまとまりに入る点
- **橋**: 辺 1 本だけのまとまり

## 実装例

`biconnected(7,[[0,1],[1,2],[2,0],[2,3],[3,4],[4,5],[5,3],[4,6]])` の結果は `[[7],[6,5,4],[3],[2,1,0]]`(図と同じ入力)。

```python
def visit(v: int, from_: int, near: list[list[int]], id_: list[int], low: list[int], stack: list[int], count: list[int], out: list[list[int]], edges: list[list[int]]) -> None:
    id_[v] = count[0]
    low[v] = count[0]
    count[0] += 1
    for e in near[v]:
        if e == from_:
            continue
        w = edges[e][1] if edges[e][0] == v else edges[e][0]
        if id_[w] < 0:
            stack.append(e)
            visit(w, e, near, id_, low, stack, count, out, edges)
            low[v] = min(low[v], low[w])
            if low[w] >= id_[v]:
                part: list[int] = []
                while True:
                    x = stack.pop()
                    part.append(x)
                    if x == e:
                        break
                out.append(part)
        elif id_[w] < id_[v]:
            stack.append(e)
            low[v] = min(low[v], id_[w])


def biconnected(n: int, edges: list[list[int]]) -> list[list[int]]:
    near = [[] for _ in range(n)]
    id_ = [-1] * n
    low = [0] * n
    count = [0]
    stack: list[int] = []
    out: list[list[int]] = []
    for e in range(len(edges)):
        near[edges[e][0]].append(e)
        near[edges[e][1]].append(e)
    visit(0, -1, near, id_, low, stack, count, out, edges)
    return out
```

```typescript
function visit(v: number, from: number, near: number[][], id: number[], low: number[], stack: number[], count: number[], out: number[][], edges: number[][]): void {
  id[v] = count[0];
  low[v] = count[0];
  count[0]++;
  for (const e of near[v]) {
    if (e === from) {
      continue;
    }
    const w = edges[e][0] === v ? edges[e][1] : edges[e][0];
    if (id[w] < 0) {
      stack.push(e);
      visit(w, e, near, id, low, stack, count, out, edges);
      low[v] = Math.min(low[v], low[w]);
      if (low[w] >= id[v]) {
        const part: number[] = [];
        while (true) {
          const x = stack.pop()!;
          part.push(x);
          if (x === e) {
            break;
          }
        }
        out.push(part);
      }
    } else if (id[w] < id[v]) {
      stack.push(e);
      low[v] = Math.min(low[v], id[w]);
    }
  }
}

function biconnected(n: number, edges: number[][]): number[][] {
  const near = Array.from({ length: n }, (): number[] => []);
  const id = Array<number>(n).fill(-1);
  const low = Array<number>(n).fill(0);
  const count = [0];
  const stack: number[] = [];
  const out: number[][] = [];
  for (let e = 0; e < edges.length; e++) {
    near[edges[e][0]].push(e);
    near[edges[e][1]].push(e);
  }
  visit(0, -1, near, id, low, stack, count, out, edges);
  return out;
}
```

```cpp
#include <algorithm>
#include <vector>

void visit(int v, int from, const std::vector<std::vector<int>>& near_, std::vector<int>& id, std::vector<int>& low, std::vector<int>& stack, std::vector<int>& count, std::vector<std::vector<int>>& out, const std::vector<std::vector<int>>& edges) {
    id[v] = count[0];
    low[v] = count[0];
    count[0]++;
    for (int e : near_[v]) {
        if (e == from) {
            continue;
        }
        int w = edges[e][0] == v ? edges[e][1] : edges[e][0];
        if (id[w] < 0) {
            stack.push_back(e);
            visit(w, e, near_, id, low, stack, count, out, edges);
            low[v] = std::min(low[v], low[w]);
            if (low[w] >= id[v]) {
                std::vector<int> part;
                while (true) {
                    int x = stack.back();
                    stack.pop_back();
                    part.push_back(x);
                    if (x == e) {
                        break;
                    }
                }
                out.push_back(part);
            }
        } else if (id[w] < id[v]) {
            stack.push_back(e);
            low[v] = std::min(low[v], id[w]);
        }
    }
}

std::vector<std::vector<int>> biconnected(int n, const std::vector<std::vector<int>>& edges) {
    std::vector<std::vector<int>> near_(n);
    std::vector<int> id(n, -1);
    std::vector<int> low(n, 0);
    std::vector<int> count = {0};
    std::vector<int> stack;
    std::vector<std::vector<int>> out;
    for (int e = 0; e < (int)edges.size(); e++) {
        near_[edges[e][0]].push_back(e);
        near_[edges[e][1]].push_back(e);
    }
    visit(0, -1, near_, id, low, stack, count, out, edges);
    return out;
}
```

```rust
fn visit(v: i32, from: i32, near: &[Vec<i32>], id: &mut Vec<i32>, low: &mut Vec<i32>, stack: &mut Vec<i32>, count: &mut Vec<i32>, out: &mut Vec<Vec<i32>>, edges: &[Vec<i32>]) {
    id[v as usize] = count[0];
    low[v as usize] = count[0];
    count[0] += 1;
    for &e in &near[v as usize] {
        if e == from {
            continue;
        }
        let w = if edges[e as usize][0] == v { edges[e as usize][1] } else { edges[e as usize][0] };
        if id[w as usize] < 0 {
            stack.push(e);
            visit(w, e, near, id, low, stack, count, out, edges);
            low[v as usize] = low[v as usize].min(low[w as usize]);
            if low[w as usize] >= id[v as usize] {
                let mut part: Vec<i32> = vec![];
                loop {
                    let x = stack.pop().unwrap();
                    part.push(x);
                    if x == e {
                        break;
                    }
                }
                out.push(part.clone());
            }
        } else if id[w as usize] < id[v as usize] {
            stack.push(e);
            low[v as usize] = low[v as usize].min(id[w as usize]);
        }
    }
}

fn biconnected(n: i32, edges: &[Vec<i32>]) -> Vec<Vec<i32>> {
    let mut near: Vec<Vec<i32>> = vec![Vec::new(); n as usize];
    let mut id = vec![-1; n as usize];
    let mut low = vec![0; n as usize];
    let mut count = vec![0];
    let mut stack: Vec<i32> = vec![];
    let mut out: Vec<Vec<i32>> = vec![];
    for e in 0..edges.len() as i32 {
        near[edges[e as usize][0] as usize].push(e);
        near[edges[e as usize][1] as usize].push(e);
    }
    visit(0, -1, &near, &mut id, &mut low, &mut stack, &mut count, &mut out, edges);
    out
}
```

```csharp
static void Visit(int v, int from, List<List<int>> near, List<int> id, List<int> low, List<int> stack, List<int> count, List<List<int>> @out, List<List<int>> edges)
{
    id[v] = count[0];
    low[v] = count[0];
    count[0]++;
    foreach (int e in near[v])
    {
        if (e == from)
        {
            continue;
        }
        int w = edges[e][0] == v ? edges[e][1] : edges[e][0];
        if (id[w] < 0)
        {
            stack.Add(e);
            Visit(w, e, near, id, low, stack, count, @out, edges);
            low[v] = Math.Min(low[v], low[w]);
            if (low[w] >= id[v])
            {
                var part = new List<int>();
                while (true)
                {
                    int x = stack[^1];
                    stack.RemoveAt(stack.Count - 1);
                    part.Add(x);
                    if (x == e)
                    {
                        break;
                    }
                }
                @out.Add(part);
            }
        }
        else if (id[w] < id[v])
        {
            stack.Add(e);
            low[v] = Math.Min(low[v], id[w]);
        }
    }
}

static List<List<int>> Biconnected(int n, List<List<int>> edges)
{
    List<List<int>> near = Enumerable.Range(0, n).Select(_ => new List<int>()).ToList();
    List<int> id = Enumerable.Repeat(-1, n).ToList();
    List<int> low = Enumerable.Repeat(0, n).ToList();
    var count = new List<int> { 0 };
    var stack = new List<int>();
    var @out = new List<List<int>>();
    for (int e = 0; e < edges.Count; e++)
    {
        near[edges[e][0]].Add(e);
        near[edges[e][1]].Add(e);
    }
    Visit(0, -1, near, id, low, stack, count, @out, edges);
    return @out;
}
```
