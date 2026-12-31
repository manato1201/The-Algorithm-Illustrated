---
name: ガボウの強連結成分分解
category: グラフ
subcategory: 連結性・順序
complexity: O(点 + 矢印)
summary: 深さ優先探索に 2 本の積み重ねを使い、輪が見つかるたびに境目の印を捨てていくだけで、互いに行き来できるまとまりを取り出す。
---

## 概要

タージャンの方法は「戻れるいちばん若い番号」を点ごとに持つ。1999 年にガボウがまとめ直した方法(1970 年代のパードムやマンロー、のちのチェリヤンたちに始まる)は、その数の代わりに「境目の候補」の積み重ねを使う。同じ速さで、比べる計算が番号の大小だけになる。

## 仕組み

1. 着いた点を、両方の積み重ねに入れる
2. もう着いた点へ戻る矢印があれば、境目の積み重ねを、その点まで捨てる
3. 調べ終わった点が境目のいちばん上なら、そこまでを 1 つのまとまりとして取り出す

## 特性・トレードオフ

- **比べると**: 逆向きの図を作らず、探索は 1 回
- **できる順番**: 矢印の先のまとまりから順に取り出される

## 実装例

`gabow(7,[[0,1],[1,2],[2,0],[2,3],[3,4],[4,5],[5,3],[1,6]])` の結果は `[[5,4,3],[6],[2,1,0]]`(図と同じ入力)。

```python
def walk(v: int, to: list[list[int]], id_: list[int], count: list[int], open: list[int], edge: list[int], done: list[int], out: list[list[int]]) -> None:
    id_[v] = count[0]
    count[0] += 1
    open.append(v)
    edge.append(v)
    for w in to[v]:
        if id_[w] < 0:
            walk(w, to, id_, count, open, edge, done, out)
        elif done[w] == 0:
            while id_[edge[len(edge) - 1]] > id_[w]:
                edge.pop()
    if edge[len(edge) - 1] == v:
        edge.pop()
        part: list[int] = []
        while True:
            x = open.pop()
            part.append(x)
            done[x] = 1
            if x == v:
                break
        out.append(part)


def gabow(n: int, edges: list[list[int]]) -> list[list[int]]:
    to = [[] for _ in range(n)]
    id_ = [-1] * n
    done = [0] * n
    count = [0]
    open: list[int] = []
    edge: list[int] = []
    out: list[list[int]] = []
    for a, b in edges:
        to[a].append(b)
    for v in range(n):
        if id_[v] < 0:
            walk(v, to, id_, count, open, edge, done, out)
    return out
```

```typescript
function walk(v: number, to: number[][], id: number[], count: number[], open: number[], edge: number[], done: number[], out: number[][]): void {
  id[v] = count[0];
  count[0]++;
  open.push(v);
  edge.push(v);
  for (const w of to[v]) {
    if (id[w] < 0) {
      walk(w, to, id, count, open, edge, done, out);
    } else if (done[w] === 0) {
      while (id[edge[edge.length - 1]] > id[w]) {
        edge.pop()!;
      }
    }
  }
  if (edge[edge.length - 1] === v) {
    edge.pop()!;
    const part: number[] = [];
    while (true) {
      const x = open.pop()!;
      part.push(x);
      done[x] = 1;
      if (x === v) {
        break;
      }
    }
    out.push(part);
  }
}

function gabow(n: number, edges: number[][]): number[][] {
  const to = Array.from({ length: n }, (): number[] => []);
  const id = Array<number>(n).fill(-1);
  const done = Array<number>(n).fill(0);
  const count = [0];
  const open: number[] = [];
  const edge: number[] = [];
  const out: number[][] = [];
  for (const [a, b] of edges) {
    to[a].push(b);
  }
  for (let v = 0; v < n; v++) {
    if (id[v] < 0) {
      walk(v, to, id, count, open, edge, done, out);
    }
  }
  return out;
}
```

```cpp
#include <vector>

void walk(int v, const std::vector<std::vector<int>>& to, std::vector<int>& id, std::vector<int>& count, std::vector<int>& open, std::vector<int>& edge, std::vector<int>& done, std::vector<std::vector<int>>& out) {
    id[v] = count[0];
    count[0]++;
    open.push_back(v);
    edge.push_back(v);
    for (int w : to[v]) {
        if (id[w] < 0) {
            walk(w, to, id, count, open, edge, done, out);
        } else if (done[w] == 0) {
            while (id[edge[(int)edge.size() - 1]] > id[w]) {
                edge.pop_back();
            }
        }
    }
    if (edge[(int)edge.size() - 1] == v) {
        edge.pop_back();
        std::vector<int> part;
        while (true) {
            int x = open.back();
            open.pop_back();
            part.push_back(x);
            done[x] = 1;
            if (x == v) {
                break;
            }
        }
        out.push_back(part);
    }
}

std::vector<std::vector<int>> gabow(int n, const std::vector<std::vector<int>>& edges) {
    std::vector<std::vector<int>> to(n);
    std::vector<int> id(n, -1);
    std::vector<int> done(n, 0);
    std::vector<int> count = {0};
    std::vector<int> open;
    std::vector<int> edge;
    std::vector<std::vector<int>> out;
    for (const auto& item : edges) {
        int a = item[0], b = item[1];
        to[a].push_back(b);
    }
    for (int v = 0; v < n; v++) {
        if (id[v] < 0) {
            walk(v, to, id, count, open, edge, done, out);
        }
    }
    return out;
}
```

```rust
fn walk(v: i32, to: &[Vec<i32>], id: &mut Vec<i32>, count: &mut Vec<i32>, open: &mut Vec<i32>, edge: &mut Vec<i32>, done: &mut Vec<i32>, out: &mut Vec<Vec<i32>>) {
    id[v as usize] = count[0];
    count[0] += 1;
    open.push(v);
    edge.push(v);
    for &w in &to[v as usize] {
        if id[w as usize] < 0 {
            walk(w, to, id, count, open, edge, done, out);
        } else if done[w as usize] == 0 {
            while id[edge[(edge.len() as i32 - 1) as usize] as usize] > id[w as usize] {
                edge.pop().unwrap();
            }
        }
    }
    if edge[(edge.len() as i32 - 1) as usize] == v {
        edge.pop().unwrap();
        let mut part: Vec<i32> = vec![];
        loop {
            let x = open.pop().unwrap();
            part.push(x);
            done[x as usize] = 1;
            if x == v {
                break;
            }
        }
        out.push(part.clone());
    }
}

fn gabow(n: i32, edges: &[Vec<i32>]) -> Vec<Vec<i32>> {
    let mut to: Vec<Vec<i32>> = vec![Vec::new(); n as usize];
    let mut id = vec![-1; n as usize];
    let mut done = vec![0; n as usize];
    let mut count = vec![0];
    let mut open: Vec<i32> = vec![];
    let mut edge: Vec<i32> = vec![];
    let mut out: Vec<Vec<i32>> = vec![];
    for item in edges {
        let (a, b) = (item[0], item[1]);
        to[a as usize].push(b);
    }
    for v in 0..n {
        if id[v as usize] < 0 {
            walk(v, &to, &mut id, &mut count, &mut open, &mut edge, &mut done, &mut out);
        }
    }
    out
}
```

```csharp
static void Walk(int v, List<List<int>> to, List<int> id, List<int> count, List<int> open, List<int> edge, List<int> done, List<List<int>> @out)
{
    id[v] = count[0];
    count[0]++;
    open.Add(v);
    edge.Add(v);
    foreach (int w in to[v])
    {
        if (id[w] < 0)
        {
            Walk(w, to, id, count, open, edge, done, @out);
        }
        else if (done[w] == 0)
        {
            while (id[edge[edge.Count - 1]] > id[w])
            {
                edge.RemoveAt(edge.Count - 1);
            }
        }
    }
    if (edge[edge.Count - 1] == v)
    {
        edge.RemoveAt(edge.Count - 1);
        var part = new List<int>();
        while (true)
        {
            int x = open[^1];
            open.RemoveAt(open.Count - 1);
            part.Add(x);
            done[x] = 1;
            if (x == v)
            {
                break;
            }
        }
        @out.Add(part);
    }
}

static List<List<int>> Gabow(int n, List<List<int>> edges)
{
    List<List<int>> to = Enumerable.Range(0, n).Select(_ => new List<int>()).ToList();
    List<int> id = Enumerable.Repeat(-1, n).ToList();
    List<int> done = Enumerable.Repeat(0, n).ToList();
    var count = new List<int> { 0 };
    var open = new List<int>();
    var edge = new List<int>();
    var @out = new List<List<int>>();
    foreach (var item in edges)
    {
        int a = item[0], b = item[1];
        to[a].Add(b);
    }
    for (int v = 0; v < n; v++)
    {
        if (id[v] < 0)
        {
            Walk(v, to, id, count, open, edge, done, @out);
        }
    }
    return @out;
}
```
