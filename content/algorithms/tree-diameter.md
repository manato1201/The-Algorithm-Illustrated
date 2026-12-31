---
name: 木の直径
category: グラフ
subcategory: 連結性・順序
complexity: O(V)
summary: どこからでもよいので最も遠い点を探し、そこからもう一度最も遠い点を探す。
---

## 概要

木の中でいちばん離れた 2 点の距離。全部の点から測ると V² かかるが、木には「どの点から見ても、最も遠い点は直径の端」という性質がある。だから 2 回測るだけで済む。

## 仕組み

1. 適当な点から、最も遠い点 a を探す
2. a から、最も遠い点 b を探す
3. a と b の間が直径

## 特性・トレードオフ

- **計算量**: 探索 2 回の O(V)
- **条件**: 重みが負でない木だけ。輪のあるグラフでは使えない
- **関係**: 直径の真ん中が、木の中心(最も遠い点までが最短になる点)

## 実装例

`diameter(8,[[0,1],[1,2],[1,3],[3,4],[4,5],[2,6],[6,7]])` の結果は `6`(図と同じ入力)。

```python
def measure(n: int, edges: list[list[int]], start: int) -> list[int]:
    dist = [-1] * n
    queue = [start]
    dist[start] = 0
    while len(queue) > 0:
        v = queue.pop(0)
        for a, b in edges:
            to = b if a == v else a if b == v else -1
            if to >= 0 and dist[to] < 0:
                dist[to] = dist[v] + 1
                queue.append(to)
    return dist


def diameter(n: int, edges: list[list[int]]) -> int:
    first = measure(n, edges, 0)
    a = first.index(max(first))
    second = measure(n, edges, a)
    far = max(second)
    return far
```

```typescript
function measure(n: number, edges: number[][], start: number): number[] {
  const dist = Array<number>(n).fill(-1);
  const queue: number[] = [start];
  dist[start] = 0;
  while (queue.length > 0) {
    const v = queue.shift()!;
    for (const [a, b] of edges) {
      const to = a === v ? b : b === v ? a : -1;
      if (to >= 0 && dist[to] < 0) {
        dist[to] = dist[v] + 1;
        queue.push(to);
      }
    }
  }
  return dist;
}

function diameter(n: number, edges: number[][]): number {
  const first = measure(n, edges, 0);
  const a = first.indexOf(Math.max(...first));
  const second = measure(n, edges, a);
  const far = Math.max(...second);
  return far;
}
```

```cpp
#include <algorithm>
#include <vector>

std::vector<int> measure(int n, const std::vector<std::vector<int>>& edges, int start) {
    std::vector<int> dist(n, -1);
    std::vector<int> queue = {start};
    dist[start] = 0;
    while ((int)queue.size() > 0) {
        int v = queue.front();
        queue.erase(queue.begin());
        for (const auto& item : edges) {
            int a = item[0], b = item[1];
            int to = a == v ? b : b == v ? a : -1;
            if (to >= 0 && dist[to] < 0) {
                dist[to] = dist[v] + 1;
                queue.push_back(to);
            }
        }
    }
    return dist;
}

int diameter(int n, const std::vector<std::vector<int>>& edges) {
    std::vector<int> first = measure(n, edges, 0);
    int a = (int)(std::find(first.begin(), first.end(), *std::max_element(first.begin(), first.end())) - first.begin());
    std::vector<int> second = measure(n, edges, a);
    int far_ = *std::max_element(second.begin(), second.end());
    return far_;
}
```

```rust
fn measure(n: i32, edges: &[Vec<i32>], start: i32) -> Vec<i32> {
    let mut dist = vec![-1; n as usize];
    let mut queue = vec![start];
    dist[start as usize] = 0;
    while queue.len() as i32 > 0 {
        let v = queue.remove(0);
        for item in edges {
            let (a, b) = (item[0], item[1]);
            let to = if a == v { b } else { if b == v { a } else { -1 } };
            if to >= 0 && dist[to as usize] < 0 {
                dist[to as usize] = dist[v as usize] + 1;
                queue.push(to);
            }
        }
    }
    dist
}

fn diameter(n: i32, edges: &[Vec<i32>]) -> i32 {
    let first = measure(n, edges, 0);
    let a = first.iter().position(|v| *v == *first.iter().max().unwrap()).unwrap() as i32;
    let second = measure(n, edges, a);
    let far = *second.iter().max().unwrap();
    far
}
```

```csharp
static List<int> Measure(int n, List<List<int>> edges, int start)
{
    List<int> dist = Enumerable.Repeat(-1, n).ToList();
    var queue = new List<int> { start };
    dist[start] = 0;
    while (queue.Count > 0)
    {
        int v = queue[0];
        queue.RemoveAt(0);
        foreach (var item in edges)
        {
            int a = item[0], b = item[1];
            int to = a == v ? b : b == v ? a : -1;
            if (to >= 0 && dist[to] < 0)
            {
                dist[to] = dist[v] + 1;
                queue.Add(to);
            }
        }
    }
    return dist;
}

static int Diameter(int n, List<List<int>> edges)
{
    List<int> first = Measure(n, edges, 0);
    int a = first.IndexOf(first.Max());
    List<int> second = Measure(n, edges, a);
    int far = second.Max();
    return far;
}
```
