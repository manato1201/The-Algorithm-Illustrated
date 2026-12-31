---
name: "0-1 BFS"
category: 探索
subcategory: グラフ・経路探索
complexity: O(V + E)
summary: 辺の重みが 0 か 1 だけのとき、両端から入れるキューで最短路を求める。
---

## 概要

重みつきの最短路にはダイクストラ法と優先度つきキューが要る。重みが 0 と 1 だけなら、キューの中の距離は必ず「いまの距離」か「それ+1」しかない。0 の辺は前へ、1 の辺は後ろへ入れるだけで順番が保たれる。

## 仕組み

1. 始点の距離を 0 にして、キューに入れる
2. 前から取り出し、つながる先の距離が短くなるかを見る
3. 重み 0 の辺なら前へ、重み 1 の辺なら後ろへ入れる

## 特性・トレードオフ

- **計算量**: O(V + E)。ヒープの log が消える
- **例**: 壁を 1 枚壊すごとに 1 かかる迷路、向きを変えると 1 かかる移動
- **一般化**: 重みが 0〜k なら、ダイヤルのバケツ法になる

## 実装例

`zeroOneBfs(6,[[0,1,0],[0,2,1],[1,2,0],[1,3,1],[2,4,1],[3,4,0],[3,5,1],[4,5,0]])` の結果は `[0,0,0,1,1,1]`(図と同じ入力)。

```python
def zero_one_bfs(n: int, edges: list[list[int]]) -> list[int]:
    next_ = [[] for _ in range(n)]
    for i in range(len(edges)):
        next_[edges[i][0]].append(i)
        next_[edges[i][1]].append(i)
    dist = [10**9] * n
    done = [0] * n
    dist[0] = 0
    # 前に入れるための山と、後ろに入れるための列
    front = [0]
    back: list[int] = []
    level = 0
    while len(front) + len(back) > 0:
        if len(front) == 0:
            front = back
            back = []
            level += 1
        v = front.pop()
        if done[v] == 1:
            continue
        done[v] = 1
        for i in next_[v]:
            to = edges[i][1] if edges[i][0] == v else edges[i][0]
            w = edges[i][2]
            if dist[v] + w < dist[to]:
                dist[to] = dist[v] + w
                if w == 0:
                    front.append(to)
                else:
                    back.append(to)
    return dist
```

```typescript
function zeroOneBfs(n: number, edges: number[][]): number[] {
  const next = Array.from({ length: n }, (): number[] => []);
  for (let i = 0; i < edges.length; i++) {
    next[edges[i][0]].push(i);
    next[edges[i][1]].push(i);
  }
  const dist = Array<number>(n).fill(1e9);
  const done = Array<number>(n).fill(0);
  dist[0] = 0;
  // 前に入れるための山と、後ろに入れるための列
  let front: number[] = [0];
  let back: number[] = [];
  let level = 0;
  while (front.length + back.length > 0) {
    if (front.length === 0) {
      front = back;
      back = [];
      level++;
    }
    const v = front.pop()!;
    if (done[v] === 1) {
      continue;
    }
    done[v] = 1;
    for (const i of next[v]) {
      const to = edges[i][0] === v ? edges[i][1] : edges[i][0];
      const w = edges[i][2];
      if (dist[v] + w < dist[to]) {
        dist[to] = dist[v] + w;
        if (w === 0) {
          front.push(to);
        } else {
          back.push(to);
        }
      }
    }
  }
  return dist;
}
```

```cpp
#include <vector>

std::vector<int> zeroOneBfs(int n, const std::vector<std::vector<int>>& edges) {
    std::vector<std::vector<int>> next(n);
    for (int i = 0; i < (int)edges.size(); i++) {
        next[edges[i][0]].push_back(i);
        next[edges[i][1]].push_back(i);
    }
    std::vector<int> dist(n, 1000000000);
    std::vector<int> done(n, 0);
    dist[0] = 0;
    // 前に入れるための山と、後ろに入れるための列
    std::vector<int> front = {0};
    std::vector<int> back;
    int level = 0;
    while ((int)front.size() + (int)back.size() > 0) {
        if ((int)front.size() == 0) {
            front = back;
            back = std::vector<int>{};
            level++;
        }
        int v = front.back();
        front.pop_back();
        if (done[v] == 1) {
            continue;
        }
        done[v] = 1;
        for (int i : next[v]) {
            int to = edges[i][0] == v ? edges[i][1] : edges[i][0];
            int w = edges[i][2];
            if (dist[v] + w < dist[to]) {
                dist[to] = dist[v] + w;
                if (w == 0) {
                    front.push_back(to);
                } else {
                    back.push_back(to);
                }
            }
        }
    }
    return dist;
}
```

```rust
fn zero_one_bfs(n: i32, edges: &[Vec<i32>]) -> Vec<i32> {
    let mut next: Vec<Vec<i32>> = vec![Vec::new(); n as usize];
    for i in 0..edges.len() as i32 {
        next[edges[i as usize][0] as usize].push(i);
        next[edges[i as usize][1] as usize].push(i);
    }
    let mut dist = vec![1_000_000_000; n as usize];
    let mut done = vec![0; n as usize];
    dist[0] = 0;
    // 前に入れるための山と、後ろに入れるための列
    let mut front = vec![0];
    let mut back: Vec<i32> = vec![];
    let mut level: i32 = 0;
    while front.len() as i32 + back.len() as i32 > 0 {
        if front.len() as i32 == 0 {
            front = back.clone();
            back = vec![];
            level += 1;
        }
        let v = front.pop().unwrap();
        if done[v as usize] == 1 {
            continue;
        }
        done[v as usize] = 1;
        for &i in &next[v as usize] {
            let to = if edges[i as usize][0] == v { edges[i as usize][1] } else { edges[i as usize][0] };
            let w = edges[i as usize][2];
            if dist[v as usize] + w < dist[to as usize] {
                dist[to as usize] = dist[v as usize] + w;
                if w == 0 {
                    front.push(to);
                } else {
                    back.push(to);
                }
            }
        }
    }
    dist
}
```

```csharp
static List<int> ZeroOneBfs(int n, List<List<int>> edges)
{
    List<List<int>> next = Enumerable.Range(0, n).Select(_ => new List<int>()).ToList();
    for (int i = 0; i < edges.Count; i++)
    {
        next[edges[i][0]].Add(i);
        next[edges[i][1]].Add(i);
    }
    List<int> dist = Enumerable.Repeat(1_000_000_000, n).ToList();
    List<int> done = Enumerable.Repeat(0, n).ToList();
    dist[0] = 0;
    // 前に入れるための山と、後ろに入れるための列
    var front = new List<int> { 0 };
    var back = new List<int>();
    int level = 0;
    while (front.Count + back.Count > 0)
    {
        if (front.Count == 0)
        {
            front = back;
            back = new List<int>();
            level++;
        }
        int v = front[^1];
        front.RemoveAt(front.Count - 1);
        if (done[v] == 1)
        {
            continue;
        }
        done[v] = 1;
        foreach (int i in next[v])
        {
            int to = edges[i][0] == v ? edges[i][1] : edges[i][0];
            int w = edges[i][2];
            if (dist[v] + w < dist[to])
            {
                dist[to] = dist[v] + w;
                if (w == 0)
                {
                    front.Add(to);
                }
                else
                {
                    back.Add(to);
                }
            }
        }
    }
    return dist;
}
```
