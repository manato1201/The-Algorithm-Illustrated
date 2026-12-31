---
name: 有向グラフの閉路検出(3 色)
category: グラフ
subcategory: 連結性・順序
complexity: O(V + E)
summary: 点を「未訪問・探索中・済み」の 3 色に塗り、探索中の点に戻ったら輪とみなす。
---

## 概要

「A の前に B、B の前に C、C の前に A」という依頼は終わらない。ビルドの依存や表計算の循環参照を見つける基本の方法。訪問したかどうかの 2 色では、別の道から合流しただけの場合と区別できないので、「いま通っている道の上」という 3 色目が要る。

## 仕組み

1. 点を探索中にして、出ていく辺をたどる
2. 行き先が探索中なら、輪が見つかった
3. 行き先をすべて見終えたら、済みにする

## 特性・トレードオフ

- **計算量**: O(V + E)
- **無向グラフとの差**: 無向では、来た辺を除いて訪問ずみに当たれば輪
- **輪の中身**: 探索中の点の列を、行き先からたどればよい

## 実装例

`findCycle(7,[[0,1],[1,2],[0,3],[3,2],[3,4],[4,5],[5,3],[5,6]])` の結果は `[3,4,5]`(図と同じ入力)。

```python
def visit(v: int, edges: list[list[int]], state: list[int], path: list[int]) -> list[int]:
    state[v] = 1
    path.append(v)
    for a, b in edges:
        if a != v:
            continue
        if state[b] == 1:
            loop = path[path.index(b):]
            return loop
        if state[b] == 0:
            hit = visit(b, edges, state, path)
            if len(hit) > 0:
                return hit
    state[v] = 2
    path.pop()
    return []


def find_cycle(n: int, edges: list[list[int]]) -> list[int]:
    state = [0] * n
    for v in range(n):
        if state[v] != 0:
            continue
        path: list[int] = []
        hit = visit(v, edges, state, path)
        if len(hit) > 0:
            return hit
    return []
```

```typescript
function visit(v: number, edges: number[][], state: number[], path: number[]): number[] {
  state[v] = 1;
  path.push(v);
  for (const [a, b] of edges) {
    if (a !== v) {
      continue;
    }
    if (state[b] === 1) {
      const loop = path.slice(path.indexOf(b));
      return loop;
    }
    if (state[b] === 0) {
      const hit = visit(b, edges, state, path);
      if (hit.length > 0) {
        return hit;
      }
    }
  }
  state[v] = 2;
  path.pop()!;
  return [];
}

function findCycle(n: number, edges: number[][]): number[] {
  const state = Array<number>(n).fill(0);
  for (let v = 0; v < n; v++) {
    if (state[v] !== 0) {
      continue;
    }
    const path: number[] = [];
    const hit = visit(v, edges, state, path);
    if (hit.length > 0) {
      return hit;
    }
  }
  return [];
}
```

```cpp
#include <algorithm>
#include <vector>

std::vector<int> visit(int v, const std::vector<std::vector<int>>& edges, std::vector<int>& state, std::vector<int>& path) {
    state[v] = 1;
    path.push_back(v);
    for (const auto& item : edges) {
        int a = item[0], b = item[1];
        if (a != v) {
            continue;
        }
        if (state[b] == 1) {
            std::vector<int> loop = std::vector<int>(path.begin() + (int)(std::find(path.begin(), path.end(), b) - path.begin()), path.end());
            return loop;
        }
        if (state[b] == 0) {
            std::vector<int> hit = visit(b, edges, state, path);
            if ((int)hit.size() > 0) {
                return hit;
            }
        }
    }
    state[v] = 2;
    path.pop_back();
    return std::vector<int>{};
}

std::vector<int> findCycle(int n, const std::vector<std::vector<int>>& edges) {
    std::vector<int> state(n, 0);
    for (int v = 0; v < n; v++) {
        if (state[v] != 0) {
            continue;
        }
        std::vector<int> path;
        std::vector<int> hit = visit(v, edges, state, path);
        if ((int)hit.size() > 0) {
            return hit;
        }
    }
    return std::vector<int>{};
}
```

```rust
fn visit(v: i32, edges: &[Vec<i32>], state: &mut Vec<i32>, path: &mut Vec<i32>) -> Vec<i32> {
    state[v as usize] = 1;
    path.push(v);
    for item in edges {
        let (a, b) = (item[0], item[1]);
        if a != v {
            continue;
        }
        if state[b as usize] == 1 {
            let loop_ = path[(path.iter().position(|v| *v == b).unwrap() as i32) as usize..].to_vec();
            return loop_;
        }
        if state[b as usize] == 0 {
            let hit = visit(b, edges, state, path);
            if hit.len() as i32 > 0 {
                return hit;
            }
        }
    }
    state[v as usize] = 2;
    path.pop().unwrap();
    vec![]
}

fn find_cycle(n: i32, edges: &[Vec<i32>]) -> Vec<i32> {
    let mut state = vec![0; n as usize];
    for v in 0..n {
        if state[v as usize] != 0 {
            continue;
        }
        let mut path: Vec<i32> = vec![];
        let hit = visit(v, edges, &mut state, &mut path);
        if hit.len() as i32 > 0 {
            return hit;
        }
    }
    vec![]
}
```

```csharp
static List<int> Visit(int v, List<List<int>> edges, List<int> state, List<int> path)
{
    state[v] = 1;
    path.Add(v);
    foreach (var item in edges)
    {
        int a = item[0], b = item[1];
        if (a != v)
        {
            continue;
        }
        if (state[b] == 1)
        {
            List<int> loop = path.GetRange(path.IndexOf(b), path.Count - path.IndexOf(b));
            return loop;
        }
        if (state[b] == 0)
        {
            List<int> hit = Visit(b, edges, state, path);
            if (hit.Count > 0)
            {
                return hit;
            }
        }
    }
    state[v] = 2;
    path.RemoveAt(path.Count - 1);
    return new List<int>();
}

static List<int> FindCycle(int n, List<List<int>> edges)
{
    List<int> state = Enumerable.Repeat(0, n).ToList();
    for (int v = 0; v < n; v++)
    {
        if (state[v] != 0)
        {
            continue;
        }
        var path = new List<int>();
        List<int> hit = Visit(v, edges, state, path);
        if (hit.Count > 0)
        {
            return hit;
        }
    }
    return new List<int>();
}
```
