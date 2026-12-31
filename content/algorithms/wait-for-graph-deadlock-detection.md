---
name: 待ちグラフでデッドロックを見つける
category: 分散システム
subcategory: 障害検出・選出
complexity: O(仕事 + 待ち)
summary: 「だれがだれを待っているか」を矢印でつなぎ、輪ができていたら、その中の 1 つをやめさせる。
---

## 概要

鍵を取り合う仕事が輪になって待つと、永遠に動かない。台が 1 つずつ自分の中だけを見ていても、輪が何台にもまたがっていれば気付けない。そこで、それぞれの待ちの矢印を 1 か所に集め、輪を探す方法が使われる。見つけたら、手間の少ない仕事を 1 つ取り消す。

## 仕組み

1. それぞれの台が、待ちの矢印を送る
2. まとめた図で、深さ優先探索をする
3. たどっている途中の仕事に戻ったら、輪がある
4. 輪の中でいちばん新しい仕事を取り消す

## 特性・トレードオフ

- **注意**: 集めている間に状況が変わり、もうない輪を見つけることがある
- **別の方法**: 待つ順番を決めて、そもそも輪を作らせない

## 実装例

`deadlock(7,[[[0,1],[2,3]],[[1,2],[4,5]],[[3,1],[5,6]]])` の結果は `[1,2,3]`(図と同じ入力)。

```python
def visit(v: int, to: list[list[int]], state: list[int], path: list[int]) -> list[int]:
    state[v] = 1
    path.append(v)
    for w in to[v]:
        if state[w] == 1:
            from_ = path.index(w)
            loop: list[int] = []
            for i in range(from_, len(path)):
                loop.append(path[i])
            return loop
        if state[w] == 0:
            found = visit(w, to, state, path)
            if len(found) > 0:
                return found
    state[v] = 2
    path.pop()
    return []


def deadlock(n: int, sites: list[list[list[int]]]) -> list[int]:
    to = [[] for _ in range(n)]
    state = [0] * n
    path: list[int] = []
    for part in sites:
        for a, b in part:
            to[a].append(b)
    out: list[int] = []
    for v in [4, 0, 1, 2, 3, 5, 6]:
        if state[v] == 0 and len(out) == 0:
            out = visit(v, to, state, path)
    return out
```

```typescript
function visit(v: number, to: number[][], state: number[], path: number[]): number[] {
  state[v] = 1;
  path.push(v);
  for (const w of to[v]) {
    if (state[w] === 1) {
      const from = path.indexOf(w);
      const loop: number[] = [];
      for (let i = from; i < path.length; i++) {
        loop.push(path[i]);
      }
      return loop;
    }
    if (state[w] === 0) {
      const found = visit(w, to, state, path);
      if (found.length > 0) {
        return found;
      }
    }
  }
  state[v] = 2;
  path.pop()!;
  return [];
}

function deadlock(n: number, sites: number[][][]): number[] {
  const to = Array.from({ length: n }, (): number[] => []);
  const state = Array<number>(n).fill(0);
  const path: number[] = [];
  for (const part of sites) {
    for (const [a, b] of part) {
      to[a].push(b);
    }
  }
  let out: number[] = [];
  for (const v of [4, 0, 1, 2, 3, 5, 6]) {
    if (state[v] === 0 && out.length === 0) {
      out = visit(v, to, state, path);
    }
  }
  return out;
}
```

```cpp
#include <algorithm>
#include <vector>

std::vector<int> visit(int v, const std::vector<std::vector<int>>& to, std::vector<int>& state, std::vector<int>& path) {
    state[v] = 1;
    path.push_back(v);
    for (int w : to[v]) {
        if (state[w] == 1) {
            int from = (int)(std::find(path.begin(), path.end(), w) - path.begin());
            std::vector<int> loop;
            for (int i = from; i < (int)path.size(); i++) {
                loop.push_back(path[i]);
            }
            return loop;
        }
        if (state[w] == 0) {
            std::vector<int> found = visit(w, to, state, path);
            if ((int)found.size() > 0) {
                return found;
            }
        }
    }
    state[v] = 2;
    path.pop_back();
    return std::vector<int>{};
}

std::vector<int> deadlock(int n, const std::vector<std::vector<std::vector<int>>>& sites) {
    std::vector<std::vector<int>> to(n);
    std::vector<int> state(n, 0);
    std::vector<int> path;
    for (const std::vector<std::vector<int>>& part : sites) {
        for (const auto& item : part) {
            int a = item[0], b = item[1];
            to[a].push_back(b);
        }
    }
    std::vector<int> out;
    for (int v : std::vector<int>{4, 0, 1, 2, 3, 5, 6}) {
        if (state[v] == 0 && (int)out.size() == 0) {
            out = visit(v, to, state, path);
        }
    }
    return out;
}
```

```rust
fn visit(v: i32, to: &[Vec<i32>], state: &mut Vec<i32>, path: &mut Vec<i32>) -> Vec<i32> {
    state[v as usize] = 1;
    path.push(v);
    for &w in &to[v as usize] {
        if state[w as usize] == 1 {
            let from = path.iter().position(|v| *v == w).unwrap() as i32;
            let mut loop_: Vec<i32> = vec![];
            for i in from..path.len() as i32 {
                loop_.push(path[i as usize]);
            }
            return loop_;
        }
        if state[w as usize] == 0 {
            let found = visit(w, to, state, path);
            if found.len() as i32 > 0 {
                return found;
            }
        }
    }
    state[v as usize] = 2;
    path.pop().unwrap();
    vec![]
}

fn deadlock(n: i32, sites: &[Vec<Vec<i32>>]) -> Vec<i32> {
    let mut to: Vec<Vec<i32>> = vec![Vec::new(); n as usize];
    let mut state = vec![0; n as usize];
    let mut path: Vec<i32> = vec![];
    for part in sites {
        for item in part {
            let (a, b) = (item[0], item[1]);
            to[a as usize].push(b);
        }
    }
    let mut out: Vec<i32> = vec![];
    for v in vec![4, 0, 1, 2, 3, 5, 6] {
        if state[v as usize] == 0 && out.len() as i32 == 0 {
            out = visit(v, &to, &mut state, &mut path);
        }
    }
    out
}
```

```csharp
static List<int> Visit(int v, List<List<int>> to, List<int> state, List<int> path)
{
    state[v] = 1;
    path.Add(v);
    foreach (int w in to[v])
    {
        if (state[w] == 1)
        {
            int from = path.IndexOf(w);
            var loop = new List<int>();
            for (int i = from; i < path.Count; i++)
            {
                loop.Add(path[i]);
            }
            return loop;
        }
        if (state[w] == 0)
        {
            List<int> found = Visit(w, to, state, path);
            if (found.Count > 0)
            {
                return found;
            }
        }
    }
    state[v] = 2;
    path.RemoveAt(path.Count - 1);
    return new List<int>();
}

static List<int> Deadlock(int n, List<List<List<int>>> sites)
{
    List<List<int>> to = Enumerable.Range(0, n).Select(_ => new List<int>()).ToList();
    List<int> state = Enumerable.Repeat(0, n).ToList();
    var path = new List<int>();
    foreach (List<List<int>> part in sites)
    {
        foreach (var item in part)
        {
            int a = item[0], b = item[1];
            to[a].Add(b);
        }
    }
    var @out = new List<int>();
    foreach (int v in new List<int> { 4, 0, 1, 2, 3, 5, 6 }) {
        if (state[v] == 0 && @out.Count == 0)
        {
            @out = Visit(v, to, state, path);
        }
    }
    return @out;
}
```
